import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1/your-database-name';

async function seedDatabase() {
  console.log('🚀 Connecting to MongoDB...');
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db();
    
    // Create a sample news article
    const now = new Date();
    const newsArticle = {
      title: 'Sample News Article',
      slug: `sample-news-${Date.now()}`,
      excerpt: 'This is a sample news article created by the seed script.',
      content: [
        {
          children: [
            {
              text: 'This is a sample news article content.'
            }
          ]
        }
      ],
      status: 'published',
      publishedDate: now,
      createdAt: now,
      updatedAt: now
    };

    console.log('📝 Inserting news article...');
    const result = await db.collection('news').insertOne(newsArticle);
    
    if (result.acknowledged) {
      console.log('✅ Successfully inserted news article with ID:', result.insertedId);
      console.log(`📰 Article URL: http://localhost:3001/admin/collections/news/${result.insertedId}`);
    } else {
      console.error('❌ Failed to insert news article');
    }
  } catch (error) {
    console.error('❌ Error during seeding:', error);
  } finally {
    await client.close();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the seed function
seedDatabase().catch(console.error);
