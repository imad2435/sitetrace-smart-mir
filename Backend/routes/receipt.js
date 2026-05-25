import express from 'express';
import MaterialReceipt from '../models/MaterialReceipt.js';
import Project from '../models/Project.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. LOG AN INCOMING DELIVERY RECEIPT (POST: /api/receipts)
// Restrict to Admin, Project Managers, and Storekeepers
router.post('/', protect, authorizeRoles('Admin', 'Project Manager', 'Storekeeper'), async (req, res) => {
  try {
    const { project, materialSubmittal, deliveryNoteNumber, quantityReceived, unit, storageLocation } = req.body;

    // Build the receipt and link the storekeeper user (req.user._id)
    const receipt = await MaterialReceipt.create({
      project,
      materialSubmittal,
      deliveryNoteNumber,
      quantityReceived,
      unit,
      storageLocation,
      receivedBy: req.user._id
    });

    res.status(201).json(receipt);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. GET ALL RECEIPTS FOR A PROJECT (GET: /api/receipts/project/:projectId)
// Any authorized project user can view receipts
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const { projectId } = req.params;
    
    // Fetch receipts, and populate the details of the MAS and the Storekeeper who received it
    const receipts = await MaterialReceipt.find({ project: projectId })
      .populate('materialSubmittal', 'submittalNumber materialName manufacturer')
      .populate('receivedBy', 'name');

    res.json(receipts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;