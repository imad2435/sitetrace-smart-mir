import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String, // E.g., "PROJECT_CREATED", "MATERIAL_RECEIVED", "MIR_RAISED", "MIR_APPROVED", "MATERIAL_INSTALLED"
    required: true,
  },
  details: {
    type: String, // E.g., "Storekeeper John logged delivery note DN-9988"
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // The user who performed the action
    required: true,
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project', // Optional: Links to a specific project workspace
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;