import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { payloadCloudPlugin } from '@payloadcms/payload-cloud'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

// Import collections
import Users from './collections/Users'
import Media from './collections/Media'
import News from './collections/News'
import Categories from './collections/Categories'
import Tags from './collections/Tags'
import Authors from './collections/Authors'
import Pages from './collections/Pages'
import Advertisements from './collections/Advertisements'
import Newsletters from './collections/Newsletters'
import Subscribers from './collections/Subscribers'
import Polls from './collections/Polls'
import Videos from './collections/Videos'
import Galleries from './collections/Galleries'
import Menus from './collections/Menus'
import SocialMedia from './collections/SocialMedia'
import Settings from './collections/Settings'
import WebsiteUsers from './collections/WebsiteUsers'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3001',
  cors: [
    'http://localhost:3000',
    process.env.PAYLOAD_PUBLIC_SITE_URL,
  ].filter(Boolean),
  csrf: [
    'http://localhost:3000',
    process.env.PAYLOAD_PUBLIC_SITE_URL,
  ].filter(Boolean),
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    // Enable the following if you want to use a custom admin route
    // basePath: '/admin',
  },
  collections: [
    // Core
    Users,
    Media,
    WebsiteUsers,
    
    // Content
    News,
    Pages,
    Categories,
    Tags,
    Authors,
    Videos,
    Galleries,
    
    // Engagement
    Polls,
    
    // Marketing
    Advertisements,
    Newsletters,
    Subscribers,
    
    // Site
    Menus,
    SocialMedia,
    Settings,
  ],
  editor: lexicalEditor({}),
  secret: process.env.PAYLOAD_SECRET || '',
  email: nodemailerAdapter({
    defaultFromAddress: process.env.EMAIL_FROM || 'no-reply@example.com',
    defaultFromName: 'Pradesh News',
    transportOptions: {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
      secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
      auth: (process.env.SMTP_USER && process.env.SMTP_PASS)
        ? { user: process.env.SMTP_USER as string, pass: process.env.SMTP_PASS as string }
        : undefined,
    },
  }),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || 'mongodb://localhost/pradesh-news24',
  }),
  plugins: [
    payloadCloudPlugin(),
    // Add any additional plugins here
  ],
  localization: {
    locales: [
      {
        label: 'English',
        code: 'en',
        rtl: false,
      },
      // Add more languages as needed
      // {
      //   label: 'हिंदी',
      //   code: 'hi',
      //   rtl: false,
      // },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  cors: ['http://localhost:3000', 'http://localhost:3001', process.env.PAYLOAD_PUBLIC_SITE_URL], // Add your frontend URL
  csrf: [
    'http://localhost:3000',
    'http://localhost:3001',
    process.env.PAYLOAD_PUBLIC_SITE_URL
  ],
  // Enable GraphQL API if needed
  // graphQL: {
  //   schemaOutputFile: path.resolve(dirname, 'generated-schema.graphql'),
  // },
})
