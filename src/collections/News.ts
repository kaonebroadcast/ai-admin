import { CollectionConfig } from 'payload/types';

interface MediaFile {
  filename: string;
  width?: number;
  height?: number;
}

export const News: CollectionConfig = {
  slug: 'news',
  access: {
    read: () => true, // Allow public read access
    create: ({ req: { user } }) => !!user, // Only authenticated users can create
    update: ({ req: { user } }) => !!user, // Only authenticated users can update
    delete: ({ req: { user } }) => !!user, // Only authenticated users can delete
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'publishedDate', 'category'],
    group: 'Content',
  },
  versions: {
    drafts: {
      autosave: true,
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      maxLength: 100,
      admin: {
        description: 'Keep the title concise and engaging',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'A URL-friendly version of the title',
      },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
      maxLength: 200,
      admin: {
        description: 'Brief summary of the news article',
      },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: {
        description: 'Main image for the article (16:9 ratio recommended)',
      },
      validate: (value: MediaFile) => {
        if (!value?.filename) return;
        const width = value.width || 0;
        const height = value.height || 0;
        const aspectRatio = width / height;
        if (aspectRatio < 1.77 || aspectRatio > 1.78) {
          return 'Featured image should have a 16:9 aspect ratio';
        }
      },
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: {
        description: 'Thumbnail image for lists and cards (1:1 ratio recommended)',
      },
      validate: (value: MediaFile) => {
        if (!value?.filename) return;
        const width = value.width || 0;
        const height = value.height || 0;
        if (width !== height) {
          return 'Thumbnail should be a square image';
        }
      },
    },
    {
      name: 'video',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Main video for the article (9:16 ratio recommended)',
      },
      validate: (value: MediaFile) => {
        if (!value?.filename) return;
        const width = value.width || 0;
        const height = value.height || 0;
        const aspectRatio = width / height;
        if (aspectRatio < 0.55 || aspectRatio > 0.56) {
          return 'Video should have a 9:16 aspect ratio';
        }
      },
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      admin: {
        elements: [
          'h2',
          'h3',
          'h4',
          'h5',
          'h6',
          'blockquote',
          'link',
          'ol',
          'ul',
          'indent',
          'upload',
          'relationship',
        ],
        leaves: [
          'bold',
          'italic',
          'underline',
          'strikethrough',
          'code',
        ],
      },
    },
    {
      name: 'gallery',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          type: 'text',
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
        { label: 'Archived', value: 'archived' },
      ],
      defaultValue: 'draft',
      required: true,
      admin: {
        position: 'sidebar',
        description: 'Set to "Published" to make this news visible to the public',
      },
    },
    {
      name: 'publishedDate',
      type: 'date',
      required: true,
      defaultValue: () => new Date(),
      admin: {
        position: 'sidebar',
        description: 'Date when this news will be published',
      },
    },
    {
      name: 'updatedDate',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      required: true,
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
      required: true,
    },
    {
      name: 'isBreakingNews',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'city',
      type: 'select',
      options: [
        { label: 'અમદાવાદ', value: 'અમદાવાદ' },
        { label: 'સુરત', value: 'સુરત' },
        { label: 'વડોદરા', value: 'વડોદરા' },
        { label: 'રાજકોટ', value: 'રાજકોટ' },
        { label: 'ભાવનગર', value: 'ભાવનગર' },
        { label: 'જામનગર', value: 'જામનગર' },
        { label: 'ગાંધીનગર', value: 'ગાંધીનગર' },
        { label: 'ગાંધીધામ', value: 'ગાંધીધામ' },
        { label: 'આણંદ', value: 'આણંદ' },
        { label: 'ભરૂચ', value: 'ભરૂચ' },
      ],
      admin: {
        position: 'sidebar',
        description: 'શહેર પસંદ કરો (optional)'
      },
    },
    {
      name: 'metaTitle',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'SEO meta title',
      },
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'SEO meta description',
      },
    },
    {
      name: 'ogTitle',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'Open Graph title',
      },
    },
    {
      name: 'ogDescription',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Open Graph description',
      },
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      admin: {
        position: 'sidebar',
        description: 'Open Graph image',
      },
    },
    {
      name: 'relatedPosts',
      type: 'relationship',
      relationTo: 'news',
      hasMany: true,
      admin: {
        position: 'sidebar',
        description: 'Manually select related posts',
      },
    },
  ],
  timestamps: true,
};

export default News;
