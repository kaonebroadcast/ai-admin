import { CollectionConfig } from 'payload/types';
import { autoCompressVideo, COMPRESSION_SETTINGS } from '../middleware/video-compression';

interface MediaData {
  type: 'image' | 'video' | 'gallery';
  alt?: string;
  caption?: string;
  copyright?: string;
  credit?: string;
  duration?: number;
  videoDescription?: string;
  videoCredit?: string;
  imageDescription?: string;
  imageCredit?: string;
  galleryImages?: any[];
  galleryDescription?: string;
}

const Media: CollectionConfig = {
  slug: 'media',
  upload: {
    staticURL: '/media',
    staticDir: 'media',
    maxSize: 50 * 1024 * 1024, // 50MB max for videos
    mimeTypes: [
      // Images
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
      'image/bmp',
      'image/tiff',
      // Videos
      'video/mp4',
      'video/webm',
      'video/ogg'
    ],
    adminThumbnail: 'thumbnail',
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 400,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: 432,
        position: 'centre',
      },
      {
        name: 'feature',
        width: 1024,
        height: 576,
        position: 'centre',
      }
    ],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Image', value: 'image' },
        { label: 'Video', value: 'video' },
        { label: 'Gallery', value: 'gallery' },
      ],
      admin: {
        description: 'Select the type of media',
      },
    },
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: {
        description: 'Alternative text for accessibility (required)',
      },
    },
    {
      name: 'caption',
      type: 'text',
      admin: {
        description: 'Optional caption for the media',
      },
    },
    {
      name: 'copyright',
      type: 'text',
      admin: {
        description: 'Copyright information',
        position: 'sidebar',
      },
    },
    // Image specific fields
    {
      name: 'imageDescription',
      type: 'textarea',
      admin: {
        condition: (data: MediaData) => data?.type === 'image',
        description: 'Detailed description of the image content',
      },
    },
    {
      name: 'imageCredit',
      type: 'text',
      admin: {
        condition: (data: MediaData) => data?.type === 'image',
        description: 'Image credits (photographer, artist, etc.)',
      },
    },
    // Video specific fields
    {
      name: 'duration',
      type: 'number',
      admin: {
        condition: (data: MediaData) => data?.type === 'video',
        description: 'Video duration in seconds',
      },
    },
    {
      name: 'videoDescription',
      type: 'textarea',
      admin: {
        condition: (data: MediaData) => data?.type === 'video',
        description: 'Description for the video content',
      },
    },
    {
      name: 'videoCredit',
      type: 'text',
      admin: {
        condition: (data: MediaData) => data?.type === 'video',
        description: 'Video credits (director, producer, etc.)',
      },
    },
    // Compression info for videos
    {
      name: 'compressionInfo',
      type: 'group',
      admin: {
        condition: (data: MediaData) => data?.type === 'video',
        position: 'sidebar',
        description: 'Video compression information',
      },
      fields: [
        {
          name: 'status',
          type: 'select',
          defaultValue: 'pending',
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Processing', value: 'processing' },
            { label: 'Completed', value: 'completed' },
            { label: 'Failed', value: 'failed' },
          ],
          admin: {
            readOnly: true,
            description: 'Compression status',
          },
        },
        {
          name: 'originalSize',
          type: 'number',
          admin: {
            readOnly: true,
            description: 'Original file size in bytes',
          },
        },
        {
          name: 'compressedSize',
          type: 'number',
          admin: {
            readOnly: true,
            description: 'Compressed file size in bytes',
          },
        },
        {
          name: 'compressionRatio',
          type: 'number',
          admin: {
            readOnly: true,
            description: 'Compression ratio (0-100)',
          },
        },
      ],
    },
  ],
  hooks: {
    beforeValidate: [
      (args) => {
        const { data, req } = args;
        if (!data || !req?.files?.file) return args.data;

        const file = req.files.file;
        const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
        
        // Define allowed MIME types
        const allowedImageTypes = [
          'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 
          'image/webp', 'image/svg+xml', 'image/bmp', 'image/tiff'
        ];
        
        const allowedVideoTypes = [
          'video/mp4', 'video/webm', 'video/ogg'
        ];

        const isImage = allowedImageTypes.includes(file.mimetype);
        const isVideo = allowedVideoTypes.includes(file.mimetype);

        // If type is not set, set it based on the file type
        if (!data.type) {
          if (isImage) data.type = 'image';
          else if (isVideo) data.type = 'video';
          else {
            throw new Error(
              `File type "${file.mimetype}" is not supported. ` +
              `Please upload an image (JPEG, PNG, GIF, etc.) or video (MP4, WebM, OGG) file.`
            );
          }
        }
        
        // Enforce strict type checking
        if (data.type === 'image' && !isImage) {
          throw new Error(
            `You selected "Image" but uploaded a video file (${file.mimetype}). ` +
            `Please upload an image file or change the type to "Video".`
          );
        }
        
        if (data.type === 'video' && !isVideo) {
          throw new Error(
            `You selected "Video" but uploaded an unsupported file (${file.mimetype}). ` +
            `Please upload a video file (MP4, WebM, or OGG) or change the type to "Image".`
          );
        }

        // Enforce file size limits
        if (isImage && file.size > 10 * 1024 * 1024) { // 10MB for images
          throw new Error(`Image file size (${fileSizeMB} MB) exceeds the 10MB limit.`);
        }
        
        if (isVideo && file.size > 50 * 1024 * 1024) { // 50MB for videos
          throw new Error(`Video file size (${fileSizeMB} MB) exceeds the 50MB limit.`);
        }

        // Initialize compression info for videos
        if (isVideo) {
          data.compressionInfo = data.compressionInfo || {};
          data.compressionInfo.status = 'pending';
          data.compressionInfo.originalSize = file.size;
        }

        return args.data;
      },
    ],
    afterChange: [
      async ({ doc, req }) => {
        // Handle video compression
        if (doc.type === 'video' && doc.filename) {
          try {
            await autoCompressVideo({ doc, req });
          } catch (error) {
            console.error('Error compressing video:', error);
          }
        }
        return doc;
      },
    ],
  },
  admin: {
    group: 'Media',
    useAsTitle: 'alt',
    defaultColumns: ['type', 'alt', 'fileSize', 'createdAt'],
  },
  timestamps: true,
};

export default Media;
