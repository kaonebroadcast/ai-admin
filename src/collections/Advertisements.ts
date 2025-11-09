import { CollectionConfig } from 'payload/types';

const Advertisements: CollectionConfig = {
  slug: 'advertisements',
  admin: {
    useAsTitle: 'name',
    group: 'Marketing',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Banner', value: 'banner' },
        { label: 'Sidebar', value: 'sidebar' },
        { label: 'In-Article', value: 'in-article' },
        { label: 'Popup', value: 'popup' },
      ],
      required: true,
    },
    {
      name: 'position',
      type: 'text',
      required: true,
      admin: {
        description: 'e.g., header, sidebar-top, article-mid, etc.',
      },
    },
    {
      name: 'adCode',
      type: 'code',
      admin: {
        language: 'html',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'url',
      type: 'text',
      required: true,
    },
    {
      name: 'startDate',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'endDate',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'maxImpressions',
      type: 'number',
      min: 0,
      admin: {
        description: 'Leave empty for unlimited impressions',
      },
    },
    {
      name: 'impressionCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'clickCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
      },
    },
  ],
  timestamps: true,
};

export default Advertisements;
