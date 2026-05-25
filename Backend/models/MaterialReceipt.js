import mongoose from 'mongoose';

const materialReceiptSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Receipt must belong to a project'],
  },
  materialSubmittal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MaterialSubmittal',
    required: [true, 'Receipt must link to an approved Material Submittal (MAS)'],
  },
  deliveryNoteNumber: {
    type: String,
    required: [true, 'Please provide the Delivery Note (DN) number'],
    trim: true,
  },
  quantityReceived: {
    type: Number,
    required: [true, 'Please provide the received quantity'],
    min: [0, 'Quantity received cannot be negative'],
  },
  unit: {
    type: String,
    required: [true, 'Please provide the unit of measurement (e.g., Meters, Drums, Tons)'],
    trim: true,
  },
  storageLocation: {
    type: String,
    required: [true, 'Please specify the storage location on-site (e.g., Yard A, Storehouse 2)'],
    trim: true,
  },
  receivedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending Inspection', 'Inspected', 'Rejected'],
    default: 'Pending Inspection', // Defaults to pending until the QA/QC engineer does the final check
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

const MaterialReceipt = mongoose.model('MaterialReceipt', materialReceiptSchema);
export default MaterialReceipt;