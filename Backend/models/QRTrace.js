import mongoose from 'mongoose';

const qrTraceSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  mir: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MIR', // Links to the approved inspection request
    required: true,
  },
  qrCodeId: {
    type: String, // A unique ID generated for this specific batch
    required: true,
    unique: true,
  },
  status: {
    type: String,
    enum: ['In Stock', 'Installed', 'Damaged / Discarded'],
    default: 'In Stock',
  },
  installedLocation: {
    type: String, // E.g., "Level 5, Apartment 501, Kitchen area"
    default: '',
  },
  installedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // The engineer who logged the installation on-site
  },
  installedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

const QRTrace = mongoose.model('QRTrace', qrTraceSchema);
export default QRTrace;