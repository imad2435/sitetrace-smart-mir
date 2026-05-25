import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/project.js';
import receiptRoutes from './routes/receipt.js';
import mirRoutes from './routes/mir.js';
import traceRoutes from './routes/trace.js';
import logRoutes from './routes/log.js'; // Import Audit Log routes

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); 
app.use(express.json()); 

// Connect Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/receipts', receiptRoutes);
app.use('/api/mirs', mirRoutes);
app.use('/api/trace', traceRoutes);
app.use('/api/logs', logRoutes); // Register Audit Log routes to /api/logs

// Simple test route
app.get('/api', (req, res) => {
  res.json({ message: "Welcome to SiteTrace Smart MIR API!" });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB database successfully.");
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
  });