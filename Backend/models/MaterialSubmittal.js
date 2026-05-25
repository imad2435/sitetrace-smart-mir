import mongoose from 'mongoose';

const materialSubmittalSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project', // Links this submittal directly to a Project in our database
    required: [true, 'A submittal must belong to a project'],
  },
  submittalNumber: {
    type: String,
    required: [true, 'Please provide a submittal number (e.g., MAS-MEP-001)'],
    trim: true,
    uppercase: true,
  },
  materialName: {
    type: String,
    required: [true, 'Please provide the material name (e.g., 4-Core XLPE Cable)'],
    trim: true,
  },
  specification: {
    type: String,
    required: [true, 'Please provide the technical specification or standard'],
    trim: true,
  },
  manufacturer: {
    type: String,
    required: [true, 'Please provide the approved manufacturer'],
    trim: true,
  },
  vendor: {
    type: String,
    required: [true, 'Please provide the approved vendor/supplier'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['Approved', 'Approved with Comments', 'Under Review', 'Rejected'],
    default: 'Approved',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

const MaterialSubmittal = mongoose.model('MaterialSubmittal', materialSubmittalSchema);
export default MaterialSubmittal;