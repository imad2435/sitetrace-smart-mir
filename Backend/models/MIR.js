import mongoose from 'mongoose';

const mirSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Inspection must belong to a project'],
  },
  materialReceipt: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MaterialReceipt',
    required: [true, 'Inspection must link to a specific site Material Receipt'],
  },
  mirNumber: {
    type: String,
    required: [true, 'Please generate a unique MIR number (e.g., MIR-PRJ-01-001)'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  batchNumber: {
    type: String,
    required: [true, 'Please provide the factory heat or batch number'],
    trim: true,
  },
  mtcLink: {
    type: String, // Path or link to the Material Test Certificate (MTC)
    default: '',
  },
  // Technical Inspection Checklist
  checklist: {
    visualCheck: {
      type: Boolean,
      default: false, // true = Pass, false = Fail
    },
    quantityCheck: {
      type: Boolean,
      default: false,
    },
    documentationCheck: {
      type: Boolean,
      default: false,
    },
    dimensionCheck: {
      type: Boolean,
      default: false,
    }
  },
  inspectionDate: {
    type: Date,
    default: Date.now,
  },
  qaqcEngineer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Links to the QA/QC Engineer who raised the MIR
    required: true,
  },
  // Consultant Approval Section
  status: {
    type: String,
    enum: ['Pending Consultant Review', 'Approved', 'Conditionally Approved', 'Rejected'],
    default: 'Pending Consultant Review',
  },
  consultantRemarks: {
    type: String,
    default: '',
  },
  consultantSignature: {
    type: String, // String representation of signature or approval mark
    default: '',
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Links to the Consultant who reviewed the MIR
  },
  reviewedAt: {
    type: Date,
  }
});

const MIR = mongoose.model('MIR', mirSchema);
export default MIR;