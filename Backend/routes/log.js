import express from 'express';
import AuditLog from '../models/AuditLog.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. GET ALL SYSTEM-WIDE LOGS (GET: /api/logs)
// Only Admins, Project Managers, and Consultants can see the full log trail
router.get('/', protect, authorizeRoles('Admin', 'Project Manager', 'Consultant'), async (req, res) => {
  try {
    const logs = await AuditLog.find({})
      .sort({ createdAt: -1 }) // Show latest actions first
      .populate('user', 'name role')
      .populate('project', 'name code');
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. GET LOGS FOR A SPECIFIC PROJECT (GET: /api/logs/project/:projectId)
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const { projectId } = req.params;
    const logs = await AuditLog.find({ project: projectId })
      .sort({ createdAt: -1 })
      .populate('user', 'name role');
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;