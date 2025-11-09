import { CollectionConfig } from 'payload/types';

// Simple slugify function
const slugify = (text: string): string => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-')   // Replace multiple - with single -
    .replace(/^-+/, '')        // Trim - from start of text
    .replace(/-+$/, '');       // Trim - from end of text
};

const Categories: CollectionConfig = {
  slug: 'categories',
  access: {
    delete: () => false, // Allow deletion of categories
  },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
  },
  hooks: {
    beforeChange: [
      async (args: { data: any; req: any; operation: string; id?: string | number }) => {
        const { data, operation, id } = args;
        if (!data) return data;
        
        const newData = { ...data };
        
        // For new categories, generate a code if not provided
        if (operation === 'create' && !newData.categoryCode) {
          // Generate a code from the name (first 3 characters, uppercase)
          const code = data.name 
            ? data.name.slice(0, 3).toUpperCase()
            : 'CAT';
          newData.categoryCode = code;
        }
        
        // Handle category code for updates
        if (id && operation === 'update' && 'categoryCode' in data) {
          const existingDoc = await args.req.payload.findByID({
            collection: 'categories',
            id: id.toString(),
          });
          
          // Allow setting categoryCode if it's not set yet, but prevent modifying it if it's already set
          if (existingDoc?.categoryCode && existingDoc.categoryCode !== data.categoryCode) {
            throw new Error('Category code cannot be modified after it has been set. Please remove the categoryCode field from your update or set it to the original value.');
          }
        }
        
        // Only update slug if name has changed and slug is not manually modified
        if (operation === 'create' || (operation === 'update' && data.name && !data.slug)) {
          newData.slug = slugify(data.name);
        }
        
        return newData;
      },
    ],
  },
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'general',
      options: [
        { label: 'General', value: 'general' },
        { label: 'Shorts', value: 'shorts' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'categoryCode',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'A unique code for the category (e.g., GEN for General, SPT for Sports). This cannot be changed once set.',
        condition: (data, siblingData) => {
          // Show field if creating new or if updating and categoryCode is not set yet
          return !data?.id || !siblingData?.categoryCode;
        }
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'A URL-friendly version of the category name',
      },
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      admin: {
        position: 'sidebar',
        description: 'Optional parent category',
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
        {
          name: 'ogTitle',
          type: 'text',
        },
        {
          name: 'ogDescription',
          type: 'textarea',
        },
        {
          name: 'ogImage',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
  ],
  timestamps: true,
};

export default Categories;
