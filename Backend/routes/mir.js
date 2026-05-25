import express from 'express';
import MIR from '../models/MIR.js';
import MaterialReceipt from '../models/MaterialReceipt.js';
import QRTrace from '../models/QRTrace.js'; // Import QR Trace Model
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. CREATE/RAISE AN MIR
router.post('/', protect, authorizeRoles('Admin', 'Project Manager', 'QA/QC Engineer'), async (req, res) => {
  try {
    const { project, materialReceipt, mirNumber, batchNumber, checklist, mtcLink } = req.body;

    const mirExists = await MIR.findOne({ mirNumber });
    if (mirExists) {
      return res.status(400).json({ message: 'An MIR with this inspection number already exists' });
    }

    const mir = await MIR.create({
      project,
      materialReceipt,
      mirNumber,
      batchNumber,
      checklist,
      mtcLink,
      qaqcEngineer: req.user._id
    });

    res.status(201).json(mir);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. GET ALL MIRS FOR A SPECIFIC PROJECT
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const { projectId } = req.params;

    const mirs = await MIR.find({ project: projectId })
      .populate({
        path: 'materialReceipt',
        populate: {
          path: 'materialSubmittal',
          select: 'submittalNumber materialName manufacturer specification'
        }
      })
      .populate('qaqcEngineer', 'name')
      .populate('reviewedBy', 'name');

    res.json(mirs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. CONSULTANT REVIEW: APPROVE/REJECT AN MIR & AUTO-GENERATE QR TRACE
router.put('/:mirId/review', protect, authorizeRoles('Admin', 'Consultant'), async (req, res) => {
  try {
    const { status, consultantRemarks, consultantSignature } = req.body;
    const { mirId } = req.params;

    const mir = await MIR.findById(mirId);
    if (!mir) {
      return res.status(404).json({ message: 'Material Inspection Request (MIR) not found' });
    }

    mir.status = status;
    mir.consultantRemarks = consultantRemarks;
    mir.consultantSignature = consultantSignature;
    mir.reviewedBy = req.user._id;
    mir.reviewedAt = Date.now();

    await mir.save();

    // Sync Status with Delivery Note Receipt
    const targetReceipt = await MaterialReceipt.findById(mir.materialReceipt);
    if (targetReceipt) {
      if (status === 'Approved' || status === 'Conditionally Approved') {
        targetReceipt.status = 'Inspected';

        // AUTOMATION: Create a unique QR Code Trace record in our database if it doesn't exist
        const uniqueQrId = `SITETRACE-QR-${mir._id}`;
        const traceExists = await QRTrace.findOne({ qrCodeId: uniqueQrId });
        
        if (!traceExists) {
          await QRTrace.create({
            project: mir.project,
            mir: mir._id,
            qrCodeId: uniqueQrId,
            status: 'In Stock'
          });
        }
      } else if (status === 'Rejected') {
        targetReceipt.status = 'Rejected';
      }
      await targetReceipt.save();
    }

    res.json(mir);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;