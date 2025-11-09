import configPromise from '@payload-config'
import { getPayloadClient } from '../../../../lib/payloadClient'
import crypto from 'crypto'
import { NextResponse } from 'next/server'

const COOKIE_NAME = 'site_session'
const SESSION_TTL_DAYS = 30
const MAX_ATTEMPTS = 5
const BLOCK_MINUTES = 15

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
    const body = await req.json() as { email?: string; otp?: string }
    const email = (body.email || '').trim().toLowerCase()
    const otp = (body.otp || '').trim()

    if (!email || !otp) {
      return NextResponse.json(
      { error: 'Email and OTP are required' }, 
      { 
        status: 400,
        headers: {
          'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' 
            ? process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3000' 
            : 'http://localhost:3000',
          'Access-Control-Allow-Credentials': 'true',
        },
      }
    )
    }

    // Do not allow admin emails to login via website OTP
    const adminExists = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })
    if (adminExists.totalDocs > 0) {
      return NextResponse.json(
        { error: 'This email is reserved for admin access.' }, 
        { 
          status: 403,
          headers: {
            'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' 
              ? process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3000' 
              : 'http://localhost:3000',
            'Access-Control-Allow-Credentials': 'true',
          },
        }
      )
    }

    const result = await payload.find({
      collection: 'website-users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })

    const user = result.docs[0]
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' }, 
        { 
          status: 404,
          headers: {
            'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' 
              ? process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3000' 
              : 'http://localhost:3000',
            'Access-Control-Allow-Credentials': 'true',
          },
        }
      )
    }

    const now = new Date()
    if (user.blockedUntil && new Date(user.blockedUntil) > now) {
      const mins = Math.ceil((new Date(user.blockedUntil).getTime() - now.getTime()) / 60000)
      return NextResponse.json(
        { error: `Too many attempts. Try again in ${mins} minutes.` }, 
        { 
          status: 429,
          headers: {
            'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' 
              ? process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3000' 
              : 'http://localhost:3000',
            'Access-Control-Allow-Credentials': 'true',
          },
        }
      )
    }

    const expectedHash = hashOtp(otp, email)
    const isExpired = !user.otpExpires || new Date(user.otpExpires) < now

    if (isExpired || user.otpHash !== expectedHash) {
      const attempts = (user.otpAttempts || 0) + 1
      const updates: any = { otpAttempts: attempts }
      if (attempts >= MAX_ATTEMPTS) {
        updates.blockedUntil = new Date(now.getTime() + BLOCK_MINUTES * 60000).toISOString()
        updates.otpAttempts = 0
      }
      await payload.update({
        collection: 'website-users',
        id: user.id,
        data: updates,
        overrideAccess: true,
      })
      return NextResponse.json(
        { error: 'Invalid or expired OTP' }, 
        { 
          status: 401,
          headers: {
            'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' 
              ? process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3000' 
              : 'http://localhost:3000',
            'Access-Control-Allow-Credentials': 'true',
          },
        }
      )
    }

    // OTP valid — create session token
    const sessionToken = crypto.randomBytes(32).toString('hex')
    const sessionExpires = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString()

    const updated = await payload.update({
      collection: 'website-users',
      id: user.id,
      data: {
        sessionToken,
        sessionExpires,
        lastLogin: now.toISOString(),
        otpHash: null,
        otpExpires: null,
        otpAttempts: 0,
      },
      overrideAccess: true,
    })

    const res = NextResponse.json(
      {
        success: true,
        user: { id: updated.id, email: updated.email, name: updated.name, lastLogin: updated.lastLogin },
      },
      {
        headers: {
          'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' 
            ? process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3000' 
            : 'http://localhost:3000',
          'Access-Control-Allow-Credentials': 'true',
        },
      }
    )

    const secure = process.env.NODE_ENV === 'production'
    res.cookies.set({
      name: COOKIE_NAME,
      value: sessionToken,
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/',
      expires: new Date(sessionExpires),
    })

    // Ensure CORS headers are set for the response
    res.headers.set('Access-Control-Allow-Origin', 
      process.env.NODE_ENV === 'production' 
        ? process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3000' 
        : 'http://localhost:3000'
    )
    res.headers.set('Access-Control-Allow-Credentials', 'true')
    return res
  } catch (err) {
    console.error('verify-otp error', err)
    return NextResponse.json(
      { error: 'Internal Server Error' }, 
      { 
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' 
            ? process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3000' 
            : 'http://localhost:3000',
          'Access-Control-Allow-Credentials': 'true',
        },
      }
    )
  }
}
