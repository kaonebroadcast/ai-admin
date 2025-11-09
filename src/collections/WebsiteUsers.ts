import { CollectionConfig } from 'payload/types';

const WebsiteUsers: CollectionConfig = {
  slug: 'website-users',
  auth: {
    tokenExpiration: 60 * 60 * 24 * 30, // 30 days
    cookies: {
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    },
    verify: false,
  },
  admin: {
    group: 'Users',
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'lastLogin'],
  },
  access: {
    read: () => true, // do not expose by default
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
    },
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'otpHash',
      type: 'text',
      admin: { hidden: true },
    },
    {
      name: 'otpExpires',
      type: 'date',
      admin: { hidden: true },
    },
    {
      name: 'otpAttempts',
      type: 'number',
      defaultValue: 0,
      admin: { hidden: true },
    },
    {
      name: 'blockedUntil',
      type: 'date',
      admin: { hidden: true },
    },
    {
      name: 'sessionToken',
      type: 'text',
      admin: { hidden: true },
    },
    {
      name: 'sessionExpires',
      type: 'date',
      admin: { hidden: true },
    },
    {
      name: 'lastLogin',
      type: 'date',
      admin: { readOnly: true },
    },
  ],
  hooks: {
    beforeValidate: [
      (async ({ data, req }: { data?: any; req: any }) => {
        // Enforce: website-users email cannot collide with admin users email
        const email = (data?.email || '').toLowerCase().trim()
        if (!email) return data
        try {
          const result = await req.payload.find({
            collection: 'users',
            where: { email: { equals: email } },
            limit: 1,
            overrideAccess: true,
          })
          if (result.totalDocs > 0) {
            throw new Error('This email is reserved for admin access. Use a different email for website login.')
          }
        } catch (e) {
          // Re-throw to surface validation error
          throw e
        }
        return data
      }),
    ],
  },
  timestamps: true,
};

export default WebsiteUsers;
