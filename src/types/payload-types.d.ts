// Type definitions for Payload CMS

declare module 'payload/types' {
  export interface CollectionAccess {
    create?: (args: { req: PayloadRequest }) => boolean | Promise<boolean>;
    read?: (args: { req: PayloadRequest }) => boolean | Promise<boolean>;
    update?: (args: { req: PayloadRequest; id?: string | number }) => boolean | Promise<boolean>;
    delete?: (args: { req: PayloadRequest; id?: string | number }) => boolean | Promise<boolean>;
  }

  export interface CollectionAdminConfig {
    useAsTitle?: string;
    defaultColumns?: string[];
    group?: string;
    hideAPIURL?: boolean;
    preview?: (doc: any, { locale }: { locale?: string }) => string | Promise<string>;
    // Add other admin-specific properties as needed
  }

  export interface CollectionTimestampsConfig {
    createdAt?: string;
    updatedAt?: string;
  }

  export interface CollectionConfig {
    slug: string;
    fields: Field[];
    timestamps?: boolean | CollectionTimestampsConfig;
    access?: CollectionAccess | {
      create?: (args: { req: PayloadRequest }) => boolean | Promise<boolean>;
      read?: (args: { req: PayloadRequest; id?: string | number }) => boolean | Promise<boolean>;
      update?: (args: { req: PayloadRequest; id?: string | number }) => boolean | Promise<boolean>;
      delete?: (args: { req: PayloadRequest; id?: string | number }) => boolean | Promise<boolean>;
    };
    admin?: CollectionAdminConfig;
    hooks?: {
      beforeChange?: Array<Function>;
      beforeValidate?: Array<Function>;
      afterChange?: Array<Function>;
      afterRead?: Array<Function>;
    };
    upload?: {
      staticURL: string;
      staticDir: string;
      maxSize: number;
      mimeTypes: string[];
      imageSizes: Array<{
        name: string;
        width: number;
        height: number;
        position: string;
      }>;
      adminThumbnail: string | ((doc: any) => string);
      disableLocalStorage?: boolean;
    };
    // Add other collection config properties as needed
  }

  export type ValidationFunction<T = any> = (
    value: T, 
    options: {
      data: Record<string, any>;
      siblingData: Record<string, any>;
      user?: any;
      id?: string | number;
      req?: PayloadRequest;
      payload?: any;
    }
  ) => string | boolean | Promise<string | boolean> | undefined;

  export interface Field {
    name: string;
    type: string;
    label?: string;
    required?: boolean;
    defaultValue?: any;
    unique?: boolean;
    maxLength?: number;
    minLength?: number;
    max?: number;
    min?: number;
    options?: Array<{ label: string; value: string | number }> | ((data: any, siblingData: any) => Array<{ label: string; value: string | number }>);
    relationTo?: string | string[];
    hasMany?: boolean;
    admin?: {
      description?: string;
      placeholder?: string;
      condition?: (data: any, siblingData: any) => boolean;
      width?: string;
      style?: Record<string, string>;
      className?: string;
      readOnly?: boolean;
      position?: 'sidebar';
      hidden?: boolean;
      // Add other admin-specific properties as needed
    };
    fields?: Field[];
    validate?: ValidationFunction;
    // Add other field properties as needed
  }

  export interface PayloadRequest {
    files?: {
      file: {
        name: string;
        data: Buffer;
        size: number;
        mimetype: string;
        mv: Function;
      };
    };
    user?: any;
    payload?: any;
  }

  export function buildConfig(config: Config): any;
}

declare module 'payload' {
  export * from 'payload/types';
  export * from 'payload/config';
  export * from 'payload/database';
  export * from 'payload/auth';
  export * from 'payload/globals/config/types';
  export * from 'payload/fields';
  export * from 'payload/utilities';
  export * from 'payload/collections/config/types';
  export * from 'payload/payload';
  export { buildConfig } from 'payload/config';
}

declare module 'payload/config' {
  import { Config as GeneratedTypes } from 'payload/generated-types';
  
  export interface Config extends Omit<GeneratedTypes, 'collections' | 'globals'> {
    // Extend the config interface as needed
  }

  export function buildConfig(config: Config): any;
}

declare module 'payload/dist/admin/components/forms/field-types/Relationship/AddNew/useDrawer' {
  export const useDrawer: () => {
    isOpen: boolean;
    toggle: () => void;
    close: () => void;
  };
}

// Add global type declarations
declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: 'development' | 'production' | 'test';
    PAYLOAD_SECRET: string;
    MONGODB_URI: string;
    PAYLOAD_PUBLIC_SITE_URL?: string;
    // Add other environment variables as needed
  }
}

// Add global type for video data
interface VideoData {
  videoType?: 'short' | 'regular';
  duration?: number;
  aspectRatio?: number;
  type?: string;
  width?: number;
  height?: number;
  mimeType?: string;
  // Add other video properties as needed
}

// Type for video validation options
type VideoValidationOptions = {
  data: VideoData & Record<string, any>;
  siblingData: Record<string, any>;
  user?: any;
  id?: string | number;
  req?: PayloadRequest;
  payload?: any;
};

// Type for validation function options
type ValidationOptions = {
  data: Record<string, any>;
  siblingData: Record<string, any>;
  user?: any;
  id?: string | number;
  req?: PayloadRequest;
  payload?: any;
};

// Extend the Window interface if needed
declare global {
  interface Window {
    // Add any global window properties here
  }
}
