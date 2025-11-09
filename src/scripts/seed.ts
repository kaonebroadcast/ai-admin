import { PayloadRequest } from 'payload';
import { Client } from 'payload/dist/express/types';
import { seed } from '../seed';
import { buildConfig } from 'payload';

async function runSeed() {
  const payload = buildConfig({
    serverURL: process.env.PAYLOAD_SERVER_URL || 'http://localhost:3002',
    secret: process.env.PAYLOAD_SECRET || 'your-secret-key',
  });

  try {
    await seed(payload);
    console.log('Seed completed successfully!');
  } catch (error) {
    console.error('Error seeding:', error);
  }
}

runSeed();
