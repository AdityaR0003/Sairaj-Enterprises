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

    // Auto-seed default Shop Owner account if none exists
    const ShopOwner = require('../models/ShopOwner');
    const shopCount = await ShopOwner.countDocuments();
    if (shopCount === 0) {
      const hashedPassword = bcrypt.hashSync('shop123', 10);
      await ShopOwner.create({
        shop_name: 'Demo Shop',
        owner_name: 'Demo Owner',
        shop_location: 'Mumbai',
        phone: '9876543210',
        email: 'shop@sairaj.com',
        password: hashedPassword,
        is_active: true
      });
      console.log('🏪 Initialized Default Shop Owner Account (Demo Shop / shop123) in MongoDB');
    }

    // Auto-seed Brands & Initial Wall Clock Stock items if none exists
    const Brand = require('../models/Brand');
    const Stock = require('../models/Stock');
    const brandCount = await Brand.countDocuments();
    if (brandCount === 0) {
      const defaultBrands = ['Solar', 'Solace', 'Sage', 'Sage Plastic', 'Jupiter', 'Wellgain'];
      for (const name of defaultBrands) {
        const brand = await Brand.create({ name });
        await Stock.create({
          brand_id: brand._id,
          brand_name: name,
          model_name: `${name} Executive Wall Clock 101`,
          mrp: 1250,
          distributor_price: 850,
          quantity: 50,
          low_stock_threshold: 10,
          description: `Premium high-durability ${name} designer wall clock`,
          colours: 'White, Black, Gold',
          is_active: true
        });
      }
      console.log('🏷️ Initialized Default Brands & Wall Clock Stock Items in MongoDB');
    }
  } catch (err) {
    console.error('⚠️  MongoDB Connection Error:', err.message);
    console.log('💡 Tip: Paste your live MongoDB Atlas connection string into backend/.env (MONGODB_URI=mongodb+srv://...)');
  }
};

module.exports = { connectDB };
