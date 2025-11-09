import configPromise from '@payload-config'
import { getPayloadHMR } from '@payloadcms/next/utilities'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const COOKIE_NAME = 'site_session'

export const runtime = 'nodejs'

export async function GET() {
  const config = await configPromise
  const payload = await getPayloadHMR({ config, importMap: config.admin.importMap })

  try {
    const jar = await cookies()
    const token = jar.get(COOKIE_NAME)?.value
    if (!token) {
      return NextResponse.json({ authenticated: false, user: null })
    }

    const now = new Date().toISOString()

    const result = await payload.find({
      collection: 'website-users',
      where: {
        and: [
          { sessionToken: { equals: token } },
          { sessionExpires: { greater_than: now } },
        ],
      },
      limit: 1,
      overrideAccess: true,
    })

    const user = result.docs[0]
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null })
    }

    return NextResponse.json({
      authenticated: true,
      user: { id: user.id, email: user.email, name: user.name, lastLogin: user.lastLogin },
    })
  } catch (err) {
    console.error('me error', err)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
