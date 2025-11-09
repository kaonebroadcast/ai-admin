import { CollectionConfig } from 'payload/types';

const SocialMedia: CollectionConfig = {
  slug: 'social-media',
  admin: {
    useAsTitle: 'platform',
    group: 'Site',
  },
  fields: [
    {
      name: 'platform',
      type: 'select',
      options: [
        { label: 'Facebook', value: 'facebook' },
        { label: 'Twitter', value: 'twitter' },
        { label: 'Instagram', value: 'instagram' },
        { label: 'LinkedIn', value: 'linkedin' },
        { label: 'YouTube', value: 'youtube' },
        { label: 'Pinterest', value: 'pinterest' },
        { label: 'TikTok', value: 'tiktok' },
        { label: 'Snapchat', value: 'snapchat' },
        { label: 'Reddit', value: 'reddit' },
        { label: 'WhatsApp', value: 'whatsapp' },
        { label: 'Telegram', value: 'telegram' },
        { label: 'Other', value: 'other' },
      ],
      required: true,
    },
    {
      name: 'url',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'https://example.com/username',
      },
    },
    {
      name: 'icon',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Upload a custom icon (optional)',
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'displayInHeader',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'displayInFooter',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Order in which this social link appears',
      },
    },
  ],
  timestamps: true,
};

export default SocialMedia;
