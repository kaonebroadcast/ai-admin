import fetch from 'node-fetch';
import 'dotenv/config';

interface NewsArticle {
  title: string;
  slug: string;
  excerpt: string;
  content: any[];
  status: 'draft' | 'published';
  publishedDate: string;
}

interface User {
  email: string;
  password: string;
  name: string;
  roles: string[];
}

const PAYLOAD_URL = process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3001';
const API_KEY = process.env.PAYLOAD_SECRET;

// Admin user details
const adminUser: User = {
  email: 'newadmin@example.com',
  password: 'password',
  name: 'New Admin',
  roles: ['admin']
};

if (!API_KEY) {
  console.error('Error: PAYLOAD_SECRET environment variable is not set');
  process.exit(1);
}

let authToken = '';

// Function to authenticate and get JWT token
async function authenticate() {
  try {
    console.log(`Attempting to authenticate as ${adminUser.email}...`);
    const response = await fetch(`${PAYLOAD_URL}/api/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: adminUser.email,
        password: adminUser.password,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Authentication response:', errorText);
      throw new Error(`Authentication failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    authToken = data.token || data.user?.token;
    
    if (!authToken) {
      console.error('No token in response:', data);
      throw new Error('No authentication token received');
    }
    
    console.log('✅ Successfully authenticated');
    return authToken;
  } catch (error) {
    console.error('❌ Authentication error:', error);
    throw error;
  }
}

// Get headers with authentication
function getAuthHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `JWT ${authToken}`,
  };
}

async function createNewsArticle(data: NewsArticle) {
  try {
    if (!authToken) {
      await authenticate();
    }

    const response = await fetch(`${PAYLOAD_URL}/api/news`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      // If unauthorized, try to re-authenticate once
      if (response.status === 401) {
        await authenticate();
        return createNewsArticle(data); // Retry with new token
      }
      const error = await response.json();
      throw new Error(`Failed to create news: ${JSON.stringify(error)}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error creating news article:', error);
    throw error;
  }
}

async function createFirstUser() {
  try {
    console.log('Attempting to create first admin user...');
    
    // First, create the user
    const createResponse = await fetch(`${PAYLOAD_URL}/api/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `users API-Key ${API_KEY}`,
      },
      body: JSON.stringify({
        email: adminUser.email,
        password: adminUser.password,
        name: adminUser.name,
        roles: adminUser.roles,
      }),
    });

    if (!createResponse.ok) {
      const error = await createResponse.text();
      throw new Error(`Failed to create first user: ${error}`);
    }

    const user = await createResponse.json();
    console.log('✅ First admin user created successfully!');
    console.log(`Email: ${adminUser.email}`);
    console.log(`Password: ${adminUser.password}`);
    return user;
  } catch (error) {
    console.error('Error creating first user:', error);
    throw error;
  }
}

async function seed() {
  console.log('Starting seed process...');
  
  try {
    // Try to authenticate first
    console.log('Attempting to authenticate...');
    try {
      await authenticate();
      console.log('✅ Successfully authenticated with existing credentials');
    } catch (authError) {
      console.log('Authentication failed, attempting to create first admin user...');
      await createFirstUser();
      
      // Small delay to ensure the user is created
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Now try to authenticate with the new user
      console.log('Attempting to authenticate with new admin user...');
      await authenticate();
    }

    // Create a news article
    console.log('\nCreating news article...');
    const article = await createNewsArticle({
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
    });

    console.log('✅ News article created successfully!');
    console.log('Article ID:', article.doc?.id || 'Unknown');
    console.log('\nSeed process completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seed process:');
    console.error(error);
    process.exit(1);
  }
}

// Run the seed function
seed();
