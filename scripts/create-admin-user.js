import { MongoClient, ObjectId } from 'mongodb';
import bcrypt from 'bcryptjs';

// MongoDB connection URI - update this with your actual database URI
const uri = 'mongodb://127.0.0.1/your-database-name';

// Admin user details
const adminUser = {
  email: 'admin@example.com',
  password: 'password',
  resetPasswordToken: null,
  resetPasswordExpiration: null,
  loginAttempts: 0,
  lockUntil: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  // Add any other required fields based on your user schema
};

async function createAdmin() {
  const client = new MongoClient(uri);
  
  try {
    // Connect to the MongoDB client
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db();
    const usersCollection = db.collection('users');
    
    // Check if admin user already exists
    const existingUser = await usersCollection.findOne({ email: adminUser.email });
    if (existingUser) {
      console.log('Admin user already exists');
      return;
    }
    
    // Hash the password
    const salt = await bcrypt.genSalt(10);
    adminUser.password = await bcrypt.hash(adminUser.password, salt);
    adminUser.salt = salt;
    
    // Insert the admin user
    const result = await usersCollection.insertOne({
      ...adminUser,
      _id: new ObjectId(),
    });
    
    console.log('✅ Admin user created successfully!');
    console.log('Email:', adminUser.email);
    console.log('Password: password');
    
  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    // Close the connection
    await client.close();
  }
}

// Run the function
createAdmin();
