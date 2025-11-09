import { getPayload } from 'payload';
import { CollectionConfig } from 'payload/types';
import config from '../src/payload.config.js';

async function createAdminUser() {
  try {
    console.log('Connecting to database...');
    
    // Initialize Payload
    const payload = await getPayload({ 
      config,
      onInit: async (payloadInstance) => {
        console.log('Payload initialized');
        
        try {
          // Check if admin user already exists
          const { totalDocs } = await payloadInstance.find({
            collection: 'users',
            limit: 1,
          });
          
          if (totalDocs > 0) {
            console.log('Admin user already exists');
            process.exit(0);
          }
          
          // Create admin user
          console.log('Creating admin user...');
          await payloadInstance.create({
            collection: 'users',
            data: {
              email: 'admin@example.com',
              password: 'password',
              role: 'admin',
            },
          });
          
          console.log('✅ Admin user created successfully!');
          console.log('Email: admin@example.com');
          console.log('Password: password');
          
        } catch (error) {
          console.error('Error creating admin user:', error);
          process.exit(1);
        } finally {
          process.exit(0);
        }
      },
    });
    
  } catch (error) {
    console.error('Error initializing Payload:', error);
    process.exit(1);
  }
}

// Run the function
createAdminUser();
