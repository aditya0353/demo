const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => {
  console.error('❌ MongoDB Connection Error:', err);
  process.exit(1);
});

// Admin Schema (without pre-save hook to avoid double hashing)
const adminSchema = new mongoose.Schema({
  name: String,
  username: String,
  password: String,
  email: String,
  phone: String,
  role: String,
  isActive: Boolean,
  createdBy: mongoose.Schema.Types.ObjectId
}, {
  timestamps: true
});

const Admin = mongoose.model('Admin', adminSchema);

async function updateAdminPassword() {
  try {
    console.log('🔍 Finding admin with username: 7905255929');
    
    // Find the admin
    const admin = await Admin.findOne({ username: '7905255929' });
    
    if (!admin) {
      console.log('❌ Admin not found!');
      process.exit(1);
    }
    
    console.log('✅ Admin found:', admin.name);
    console.log('📝 Hashing password: Virat1818');
    
    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Virat1818', salt);
    
    console.log('🔐 Password hashed successfully');
    
    // Update the admin password directly
    await Admin.updateOne(
      { username: '7905255929' },
      { password: hashedPassword }
    );
    
    console.log('✅ Admin password updated successfully!');
    console.log('');
    console.log('🎉 You can now login with:');
    console.log('   Username: 7905255929');
    console.log('   Password: Virat1818');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error updating password:', error);
    process.exit(1);
  }
}

// Run the update
updateAdminPassword();