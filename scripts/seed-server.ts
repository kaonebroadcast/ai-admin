import express from 'express';
import puppeteer from 'puppeteer';
import 'dotenv/config';

const app = express();
const PORT = 3005;

const PAYLOAD_URL = process.env.PAYLOAD_PUBLIC_SITE_URL || 'http://localhost:3001';
const ADMIN_EMAIL = 'newadmin@example.com';
const ADMIN_PASSWORD = 'password';

async function seedData() {
  console.log('🚀 Starting browser...');
  const browser = await puppeteer.launch({
    headless: false, // Set to true in production
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--single-process',
      '--disable-gpu'
    ],
    defaultViewport: null,
    ignoreHTTPSErrors: true,
    dumpio: false
  });

  try {
    const page = await browser.newPage();
    
    // Go to login page
    console.log(`🌐 Navigating to login page: ${PAYLOAD_URL}/admin/login`);
    await page.goto(`${PAYLOAD_URL}/admin/login`, { waitUntil: 'networkidle2' });
    
    // Take a screenshot for debugging
    await page.screenshot({ path: 'login-page.png' });
    console.log('📸 Took screenshot: login-page.png');
    
    // Log the page content for debugging
    const pageContent = await page.content();
    console.log('📄 Page content length:', pageContent.length);
    
    // Wait for the login form to be interactive
    console.log('🔍 Waiting for login form...');
    await page.waitForSelector('input[name="email"]', { timeout: 10000 });
    
    console.log('🔑 Filling login form...');
    await page.type('input[name="email"]', ADMIN_EMAIL);
    await page.type('input[name="password"]', ADMIN_PASSWORD);
    
    // Click login button
    console.log('🖱️ Submitting login form...');
    await Promise.all([
      page.waitForNavigation(),
      page.click('button[type="submit"]')
    ]);
    
    // Wait for dashboard to load
    console.log('⏳ Waiting for dashboard...');
    await page.waitForSelector('.dashboard');
    
    // Get authentication cookies
    const cookies = await page.cookies();
    const authCookie = cookies.find(cookie => cookie.name === 'payload-token');
    
    if (!authCookie) {
      throw new Error('Authentication failed: No auth cookie found');
    }
    
    console.log('✅ Successfully authenticated!');
    
    // Create a news article
    console.log('📝 Creating news article...');
    await page.goto(`${PAYLOAD_URL}/admin/collections/news/create`);
    
    // Fill in news article form
    await page.waitForSelector('#field-title');
    
    // Fill in required fields
    await page.type('#field-title', 'Sample News Article');
    
    // Generate a unique slug
    const slug = `sample-news-article-${Date.now()}`;
    await page.type('#field-slug', slug);
    
    await page.type('#field-excerpt', 'This is a sample news article created by the seed script.');
    
    // Set status to published
    await page.select('#field-status', 'published');
    
    // Publish the article
    console.log('📤 Publishing article...');
    await Promise.all([
      page.waitForNavigation(),
      page.click('#action-save')
    ]);
    
    console.log('✅ Successfully created and published a news article!');
    
  } catch (error) {
    console.error('❌ Error during seeding:', error);
  } finally {
    await browser.close();
    process.exit(0);
  }
}

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('🚀 Starting seed process...');
  seedData();
});
