import { CollectionConfig } from 'payload/types';

const Newsletters: CollectionConfig = {
  slug: 'newsletters',
  admin: {
    useAsTitle: 'subject',
    group: 'Marketing',
  },
  fields: [
    {
      name: 'subject',
      type: 'text',
      required: true,
    },
    {
      name: 'preheader',
      type: 'text',
      required: true,
      admin: {
        description: 'A short preview text that appears in email clients',
      },
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      admin: {
        description: 'The main content of the newsletter',
      },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Scheduled', value: 'scheduled' },
        { label: 'Sent', value: 'sent' },
        { label: 'Archived', value: 'archived' },
      ],
      defaultValue: 'draft',
      required: true,
    },
    {
      name: 'scheduledFor',
      type: 'date',
      admin: {
        condition: (data) => data.status === 'scheduled',
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'sentAt',
      type: 'date',
      admin: {
        readOnly: true,
        condition: (data) => data.status === 'sent',
      },
    },
    {
      name: 'recipientCount',
      type: 'number',
      admin: {
        readOnly: true,
        condition: (data) => data.status === 'sent',
      },
    },
    {
      name: 'openRate',
      type: 'number',
      admin: {
        readOnly: true,
        condition: (data) => data.status === 'sent',
      },
    },
    {
      name: 'clickRate',
      type: 'number',
      admin: {
        readOnly: true,
        condition: (data) => data.status === 'sent',
      },
    },
  ],
  timestamps: true,
};

export default Newsletters;
