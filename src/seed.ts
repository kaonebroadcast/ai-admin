import { getPayload } from 'payload';
import config from './payload.config.js';

async function seed() {
  console.log('Starting seed process...');
  
  try {
    // Initialize Payload
    console.log('Initializing Payload...');
    const payload = await getPayload({ config });
    console.log('Payload initialized');

    // Create a simple news article
    console.log('Creating news article...');
    await payload.create({
      collection: 'news',
      data: {
        title: 'Welcome to Pradesh News 24',
        slug: 'welcome-to-pradesh-news-24',
        excerpt: 'Welcome to our news platform',
        content: [
          {
            children: [
              { text: 'Welcome to Pradesh News 24' }
            ]
          }
        ],
        status: 'draft',
        publishedDate: new Date().toISOString(),
      },
    });

    console.log('✅ Seed process completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seed process:');
    console.error(error);
    process.exit(1);
  }
}

// Run the seed function
seed().catch((error) => {
  console.error('❌ Unhandled error in seed process:');
  console.error(error);
  process.exit(1);
});
