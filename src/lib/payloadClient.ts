import configPromise from '@payload-config'
import { getPayloadHMR } from '@payloadcms/next/utilities'

declare global {
  // eslint-disable-next-line no-var
  var __payloadClientPromise: Promise<any> | undefined
}

export async function getPayloadClient(): Promise<any> {
  if (!globalThis.__payloadClientPromise) {
    const config = await configPromise
    globalThis.__payloadClientPromise = getPayloadHMR({
      config,
      importMap: config.admin.importMap,
    })
  }
  return globalThis.__payloadClientPromise
}
