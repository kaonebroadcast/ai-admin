import configPromise from '@payload-config'
import { getPayloadHMR } from '@payloadcms/next/utilities'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const COOKIE_NAME = 'site_session'

export const runtime = 'nodejs'

export async function POST() {
  const config = await configPromise
  const payload = await getPayloadHMR({ config, importMap: config.admin.importMap })

  try {
    const jar = await cookies()
    const token = jar.get(COOKIE_NAME)?.value

    if (token) {
      // Best-effort invalidate session in DB
      const result = await payload.find({
        collection: 'website-users',
        where: { sessionToken: { equals: token } },
        limit: 1,
        overrideAccess: true,
      })
      const user = result.docs[0]
      if (user) {
        await payload.update({
          collection: 'website-users',
          id: user.id,
          data: { sessionToken: null, sessionExpires: null },
          overrideAccess: true,
        })
      }
    }

    const res = NextResponse.json({ success: true })
    res.cookies.set({ name: COOKIE_NAME, value: '', httpOnly: true, path: '/', maxAge: 0 })
    return res
  } catch (err) {
    console.error('logout error', err)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
