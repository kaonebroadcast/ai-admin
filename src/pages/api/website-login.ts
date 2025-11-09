import { NextApiRequest, NextApiResponse } from 'next';
import { getPayloadHMR } from '@payloadcms/next/utilities';
import configPromise from '@payload-config';

const allowedOrigins = [
  'http://localhost:3000',
  'https://ai-news-kappa-seven.vercel.app',
  'https://pradesh-admin.vercel.app',
  'https://ai-admin-roan.vercel.app',
  process.env.PAYLOAD_PUBLIC_SITE_URL,
].filter(Boolean) as string[];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Set CORS headers
  const origin = req.headers.origin || '';
  
  if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const payload = await getPayloadHMR({
      config: configPromise,
      importMap: { config: 'default' },
    });

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await payload.login({
      collection: 'website-users',
      data: { email, password },
    });

    return res.status(200).json({
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
      },
      token: result.token,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(error.status || 401).json({
      error: error.message || 'Login failed',
    });
  }
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb',
    },
  },
};