import { CollectionConfig } from 'payload/types';

const Settings: CollectionConfig = {
  slug: 'settings',
  label: 'Settings',
  admin: {
    group: 'Site',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'site',
      type: 'group',
      label: 'Site Information',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'tagline',
          type: 'text',
        },
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'favicon',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'contactEmail',
          type: 'email',
        },
        {
          name: 'contactPhone',
          type: 'text',
        },
        {
          name: 'address',
          type: 'textarea',
        },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO',
      fields: [
        {
          name: 'metaTitle',
          type: 'text',
        },
        {
          name: 'metaDescription',
          type: 'textarea',
        },
        {
          name: 'ogImage',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'googleAnalyticsId',
          type: 'text',
          label: 'Google Analytics ID',
        },
        {
          name: 'googleSiteVerification',
          type: 'text',
          label: 'Google Site Verification',
        },
      ],
    },
    {
      name: 'social',
      type: 'group',
      label: 'Social Media',
      fields: [
        {
          name: 'facebookAppId',
          type: 'text',
        },
        {
          name: 'twitterHandle',
          type: 'text',
          label: 'Twitter Username (without @)',
        },
      ],
    },
    {
      name: 'newsletter',
      type: 'group',
      label: 'Newsletter',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'provider',
          type: 'select',
          options: [
            { label: 'Mailchimp', value: 'mailchimp' },
            { label: 'ConvertKit', value: 'convertkit' },
            { label: 'Custom', value: 'custom' },
          ],
        },
        {
          name: 'apiKey',
          type: 'text',
        },
        {
          name: 'listId',
          type: 'text',
        },
      ],
    },
    {
      name: 'comments',
      type: 'group',
      label: 'Comments',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'provider',
          type: 'select',
          options: [
            { label: 'Disqus', value: 'disqus' },
            { label: 'Facebook Comments', value: 'facebook' },
            { label: 'Custom', value: 'custom' },
          ],
        },
        {
          name: 'disqusShortname',
          type: 'text',
          label: 'Disqus Shortname',
        },
      ],
    },
  ],
};

export default Settings;
