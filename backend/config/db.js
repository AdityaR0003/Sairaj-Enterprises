const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sairaj_enterprises';
    
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000
    });

    console.log('🍃 MongoDB Database Connected Successfully');

    // Auto-seed default Admin account if none exists
    const Admin = require('../models/Admin');
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const hashedPassword = bcrypt.hashSync('sage@1105', 10);
      await Admin.create({
        username: 'sairaj',
        password: hashedPassword,
        email: 'sairaj@sairajenterprises.com'
      });
      console.log('🔑 Initialized Default Admin Account (sairaj / sage@1105) in MongoDB');
    }
  } catch (err) {
    console.error('⚠️  MongoDB Connection Error:', err.message);
    console.log('💡 Tip: Paste your live MongoDB Atlas connection string into backend/.env (MONGODB_URI=mongodb+srv://...)');
  }
};

module.exports = { connectDB };
