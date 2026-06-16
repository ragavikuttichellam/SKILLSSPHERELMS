import mongoose from 'mongoose';
import { User } from './server/src/models/User.js';

await mongoose.connect('mongodb://localhost:27017/skillsphere');

const admin = new User({
  name: 'Admin',
  email: 'admin@skillsphere.com',
  role: 'admin'
});

await admin.setPassword('Admin@123');
await admin.save();

console.log('Admin created successfully');
process.exit(0);

