import { MongoClient } from 'mongodb';
import 'dotenv/config';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1/your-database-name';

interface NewsArticle {
  title: string;
  slug: string;
  excerpt: string;
  content: any;
  status: 'draft' | 'published';
  publishedDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

async function seedDirectly() {
  console.log('🚀 Connecting to MongoDB...');
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db();
    const newsCollection = db.collection<NewsArticle>('news');

    // Create a sample news article
    const now = new Date();
    const newsArticle: NewsArticle = {
      title: 'Sample News Article',
      slug: `sample-news-${Date.now()}`,
      excerpt: 'This is a sample news article created by the direct seed script.',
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
    const result = await newsCollection.insertOne(newsArticle);
    
    if (result.acknowledged) {
      console.log('✅ Successfully inserted news article with ID:', result.insertedId);
      console.log(`📰 Article URL: http://localhost:3001/admin/collections/news/${result.insertedId}`);
    } else {
      console.error('❌ Failed to insert news article');
    }
  } catch (error) {
    console.error('❌ Error during direct seeding:', error);
  } finally {
    await client.close();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the seed function
seedDirectly().catch(console.error);
