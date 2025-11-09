import configPromise from '@payload-config'
import { getPayloadClient } from '../../../../lib/payloadClient'
import crypto from 'crypto'

const OTP_LENGTH = 6
const OTP_TTL_MINUTES = 10
const MAX_ATTEMPTS = 5
const BLOCK_MINUTES = 15

function generateOtp(): string {
  return Array.from({ length: OTP_LENGTH }, () => Math.floor(Math.random() * 10)).join('')
}

function hashOtp(otp: string, email: string): string {
  const secret = process.env.PAYLOAD_SECRET || ''
  return crypto.createHash('sha256').update(`${otp}:${email}:${secret}`).digest('hex')
}

export const runtime = 'nodejs'

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' 
        ? process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3000' 
        : 'http://localhost:3000',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true',
    },
  })
}

export async function POST(req: Request) {
  const payload = await getPayloadClient()

  try {
    const body = await req.json() as { email?: string; name?: string }
    const email = (body.email || '').trim().toLowerCase()
    const name = body.name?.trim()

    if (!email) {
      return Response.json({ error: 'Email is required' }, { status: 400 })
    }

    // Do not allow admin emails to be used for website user login
    const adminExists = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })
    if (adminExists.totalDocs > 0) {
      return Response.json({ error: 'This email is reserved for admin access. Use a different email for website login.' }, { status: 403 })
    }

    // Find or create user in website-users
    const existing = await payload.find({
      collection: 'website-users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })

    const now = new Date()

    let user = existing.docs[0]

    if (user?.blockedUntil && new Date(user.blockedUntil) > now) {
      const mins = Math.ceil((new Date(user.blockedUntil).getTime() - now.getTime()) / 60000)
      return Response.json({ error: `Too many attempts. Try again in ${mins} minutes.` }, { status: 429 })
    }

    const otp = generateOtp()
    const otpHash = hashOtp(otp, email)
    const otpExpires = new Date(now.getTime() + OTP_TTL_MINUTES * 60000).toISOString()

    if (!user) {
      return Response.json({ error: 'User not found. Please contact support or register via the website admin.' }, { status: 404 })
    } else {
      user = await payload.update({
        collection: 'website-users',
        id: user.id,
        data: {
          ...(name ? { name } : {}),
          otpHash,
          otpExpires,
          otpAttempts: 0,
          blockedUntil: null,
        },
        overrideAccess: true,
      })
    }

    // Send email with OTP via SMTP configured in payload.config.ts
    await payload.sendEmail({
      to: email,
      subject: 'Your OTP Code',
      html: `<p>Your OTP code is <strong>${otp}</strong>. It expires in ${OTP_TTL_MINUTES} minutes.</p>`,
    })
    return Response.json({ success: true }, {
      headers: {
        'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' 
          ? process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3000' 
          : 'http://localhost:3000',
        'Access-Control-Allow-Credentials': 'true',
      },
    })
  } catch (err: any) {
    console.error('request-otp error', err)
    return Response.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
