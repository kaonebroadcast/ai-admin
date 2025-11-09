import { CollectionConfig } from 'payload/types';

interface VideoData {
  videoUrl?: string;
  video?: any;
  thumbnail?: any;
  aspectRatio: '9:16' | '16:9' | '1:1';
  type: 'short' | 'regular';
}

const Videos: CollectionConfig = {
  slug: 'videos',
  admin: {
    useAsTitle: 'title',
    group: 'Media',
    defaultColumns: ['title', 'status', 'publishedDate', 'duration', 'aspectRatio'],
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
      name: 'description',
      type: 'textarea',
      maxLength: 500,
      admin: {
        description: 'Brief description of the video content',
      },
    },
    {
      name: 'video',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: {
        condition: (data: VideoData) => !data?.videoUrl,
        description: 'Upload video file (9:16 ratio recommended)',
      },
      validate: (value: any) => {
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
      name: 'videoUrl',
      type: 'text',
      admin: {
        condition: (data: VideoData) => !data?.video,
        description: 'YouTube, Vimeo, or direct video URL',
      },
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: {
        description: 'Thumbnail image for the video (9:16 ratio recommended)',
      },
      validate: (value: any) => {
        if (!value?.filename) return;
        const width = value.width || 0;
        const height = value.height || 0;
        const aspectRatio = width / height;
        if (aspectRatio < 0.55 || aspectRatio > 0.56) {
          return 'Thumbnail should have a 9:16 aspect ratio';
        }
      },
    },

    {
      name: 'type',
      type: 'select',
      defaultValue: 'regular',
      options: [
        { label: 'Short', value: 'short' },
        { label: 'Regular Video', value: 'regular' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'aspectRatio',
      type: 'select',
      defaultValue: '9:16',
      options: [
        { label: '9:16 (Vertical)', value: '9:16' },
        { label: '16:9 (Horizontal)', value: '16:9' },
        { label: '1:1 (Square)', value: '1:1' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'duration',
      type: 'number',
      required: true,
      admin: {
        description: 'Duration in seconds',
      },
      validate: (value: number, data: VideoData) => {
        if (data?.type === 'short' && value > 60) {
          return 'Short videos should be 60 seconds or less';
        }
        if (data?.type === 'regular' && value < 60) {
          return 'Regular videos should be at least 60 seconds long';
        }
      },
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: {
        description: 'Select relevant categories for this video',
      },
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
    },
    {
      name: 'publishedDate',
      type: 'date',
      defaultValue: () => new Date(),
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
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'viewCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'seo',
      type: 'group',
      fields: [
        {
          name: 'metaTitle',
          type: 'text',
        },
        {
          name: 'metaDescription',
          type: 'textarea',
        },
      ],
    },
  ],
  timestamps: true,
};

export default Videos;
