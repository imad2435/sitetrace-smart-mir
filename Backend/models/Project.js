import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a project name'],
    trim: true,
  },
  code: {
    type: String,
    required: [true, 'Please provide a unique project code (e.g., PRJ-001)'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  location: {
    type: String,
    required: [true, 'Please provide the construction site location'],
    trim: true,
  },
  client: {
    type: String,
    trim: true,
  },
  contractor: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

const Project = mongoose.model('Project', projectSchema);
export default Project;