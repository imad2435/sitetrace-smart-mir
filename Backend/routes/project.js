import express from 'express';
import Project from '../models/Project.js';
import MaterialSubmittal from '../models/MaterialSubmittal.js';
import AuditLog from '../models/AuditLog.js'; // Import AuditLog Model
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. CREATE A NEW PROJECT (With Automated Audit Log)
router.post('/', protect, authorizeRoles('Admin', 'Project Manager'), async (req, res) => {
  try {
    const { name, code, location, client, contractor } = req.body;

    const projectExists = await Project.findOne({ code });
    if (projectExists) {
      return res.status(400).json({ message: 'A project with this code already exists' });
    }

    const project = await Project.create({ name, code, location, client, contractor });

    // AUTOMATED AUDIT LOG RECORD
    await AuditLog.create({
      action: 'PROJECT_CREATED',
      details: `Project "${project.name}" (${project.code}) was created.`,
      user: req.user._id,
      project: project._id
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. GET ALL PROJECTS
router.get('/', protect, async (req, res) => {
  try {
    const projects = await Project.find({});
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. CREATE A MATERIAL SUBMITTAL FOR A PROJECT (With Automated Audit Log)
router.post('/:projectId/submittals', protect, authorizeRoles('Admin', 'Project Manager', 'QA/QC Engineer'), async (req, res) => {
  try {
    const { submittalNumber, materialName, specification, manufacturer, vendor, status } = req.body;
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const submittal = await MaterialSubmittal.create({
      project: projectId,
      submittalNumber,
      materialName,
      specification,
      manufacturer,
      vendor,
      status
    });

    // AUTOMATED AUDIT LOG RECORD
    await AuditLog.create({
      action: 'MATERIAL_MAS_REGISTERED',
      details: `Approved Material Submittal (MAS) ${submittal.submittalNumber} (${submittal.materialName}) was registered.`,
      user: req.user._id,
      project: projectId
    });

    res.status(201).json(submittal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. GET ALL MATERIAL SUBMITTALS FOR A SPECIFIC PROJECT
router.get('/:projectId/submittals', protect, async (req, res) => {
  try {
    const { projectId } = req.params;
    const submittals = await MaterialSubmittal.find({ project: projectId });
    res.json(submittals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 5. GET A SINGLE PROJECT BY ID
router.get('/:projectId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;