import 'payload';

declare module 'payload' {
  interface PayloadRequest {
    files?: {
      file: {
        name: string;
        data: Buffer;
        size: number;
        mimetype: string;
        mv: (path: string) => Promise<void>;
        width?: number;
        height?: number;
        duration?: number;
      };
    };
    method?: string;
  }
}

// This will merge with the existing Payload types
declare module 'payload' {
  interface ValidationOptions {
    data: Record<string, any>;
    req?: PayloadRequest;
    operation?: 'create' | 'read' | 'update' | 'delete';
    payload?: any;
    [key: string]: any;
  }

  type ValidationFunction = (value: any, options: ValidationOptions) => string | boolean | Promise<string | boolean>;
}
