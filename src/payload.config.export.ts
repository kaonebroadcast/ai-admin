// This file is a workaround for the @payload-config import issue
// It re-exports the default config from payload.config.ts
import payloadConfig from './payload.config';

// Export the config as default
export default payloadConfig;

// Also export a named config for better compatibility
export const config = payloadConfig;
