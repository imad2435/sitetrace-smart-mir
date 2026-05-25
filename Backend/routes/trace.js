import express from 'express';
import QRTrace from '../models/QRTrace.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. SCAN AND GET MATERIAL LIFECYCLE (GET: /api/trace/:qrCodeId)
router.get('/:qrCodeId', protect, async (req, res) => {
  try {
    const { qrCodeId } = req.params;

    const trace = await QRTrace.findOne({ qrCodeId })
      .populate({
        path: 'mir',
        populate: {
          path: 'materialReceipt',
          populate: {
            path: 'materialSubmittal',
            select: 'submittalNumber materialName specification manufacturer vendor'
          }
        }
      })
      .populate('installedBy', 'name');

    if (!trace) {
      return res.status(404).json({ message: 'Traceability record not found for this QR Code' });
    }

    res.json(trace);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. LOG MATERIAL INSTALLATION LOCATION (POST: /api/trace/install)
router.post('/install', protect, authorizeRoles('Admin', 'Project Manager', 'QA/QC Engineer'), async (req, res) => {
  try {
    const { qrCodeId, installedLocation } = req.body;

    const trace = await QRTrace.findOne({ qrCodeId });
    if (!trace) {
      return res.status(404).json({ message: 'Traceability record not found' });
    }

    trace.status = 'Installed';
    trace.installedLocation = installedLocation;
    trace.installedBy = req.user._id;
    trace.installedAt = Date.now();

    await trace.save();
    res.json(trace);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;