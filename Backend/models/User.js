import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Define what information we store for each user
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide an email address'],
    unique: true, // No two users can register with the same email
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
  },
  role: {
    type: String,
    enum: ['Admin', 'Storekeeper', 'QA/QC Engineer', 'Consultant', 'Project Manager'],
    default: 'QA/QC Engineer', // Fallback role if none is specified
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

// Security: Automatically encrypt/scramble passwords before saving them to the database
userSchema.pre('save', async function (next) {
  // Only encrypt if the password is new or changed
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Helper function: Compare typed passwords with our encrypted password during log-in
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create and export the User model
const User = mongoose.model('User', userSchema);
export default User;