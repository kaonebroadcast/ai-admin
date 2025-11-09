import { CollectionConfig } from 'payload/types';

const Menus: CollectionConfig = {
  slug: 'menus',
  admin: {
    useAsTitle: 'name',
    group: 'Site',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        description: 'A name to identify this menu in the admin panel',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'A unique identifier for this menu (e.g., header-menu, footer-menu)',
      },
    },
    {
      name: 'location',
      type: 'select',
      options: [
        { label: 'Header', value: 'header' },
        { label: 'Footer', value: 'footer' },
        { label: 'Sidebar', value: 'sidebar' },
        { label: 'Mobile', value: 'mobile' },
        { label: 'Custom', value: 'custom' },
      ],
      required: true,
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'linkType',
          type: 'select',
          options: [
            { label: 'Internal Link', value: 'internal' },
            { label: 'External URL', value: 'external' },
            { label: 'Category', value: 'category' },
            { label: 'Page', value: 'page' },
          ],
          required: true,
          defaultValue: 'internal',
        },
        {
          name: 'page',
          type: 'relationship',
          relationTo: 'pages',
          admin: {
            condition: (data, siblingData) => siblingData?.linkType === 'page',
          },
        },
        {
          name: 'category',
          type: 'relationship',
          relationTo: 'categories',
          admin: {
            condition: (data, siblingData) => siblingData?.linkType === 'category',
          },
        },
        {
          name: 'url',
          type: 'text',
          admin: {
            condition: (data, siblingData) => siblingData?.linkType === 'external',
            placeholder: 'https://example.com',
          },
        },
        {
          name: 'internalUrl',
          type: 'text',
          admin: {
            condition: (data, siblingData) => siblingData?.linkType === 'internal',
            placeholder: '/about-us',
          },
        },
        {
          name: 'newTab',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Open link in a new tab',
          },
        },
        {
          name: 'children',
          type: 'array',
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
            },
            {
              name: 'linkType',
              type: 'select',
              options: [
                { label: 'Internal Link', value: 'internal' },
                { label: 'External URL', value: 'external' },
                { label: 'Category', value: 'category' },
                { label: 'Page', value: 'page' },
              ],
              required: true,
              defaultValue: 'internal',
            },
            {
              name: 'page',
              type: 'relationship',
              relationTo: 'pages',
              admin: {
                condition: (data, siblingData) => siblingData?.linkType === 'page',
              },
            },
            {
              name: 'category',
              type: 'relationship',
              relationTo: 'categories',
              admin: {
                condition: (data, siblingData) => siblingData?.linkType === 'category',
              },
            },
            {
              name: 'url',
              type: 'text',
              admin: {
                condition: (data, siblingData) => siblingData?.linkType === 'external',
                placeholder: 'https://example.com',
              },
            },
            {
              name: 'internalUrl',
              type: 'text',
              admin: {
                condition: (data, siblingData) => siblingData?.linkType === 'internal',
                placeholder: '/about-us',
              },
            },
            {
              name: 'newTab',
              type: 'checkbox',
              defaultValue: false,
            },
          ],
        },
      ],
    },
  ],
  timestamps: true,
};

export default Menus;
