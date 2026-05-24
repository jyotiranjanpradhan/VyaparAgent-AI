import express from 'express';
import { processBusinessRequest } from '../agents/businessAgent.js';
import prisma from '../config/prisma.js';

const router = express.Router();

// Process business request through AI agent
router.post('/process', async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const result = await processBusinessRequest(prompt);
  res.json(result);
});

// Get agent logs
router.get('/logs', async (req, res) => {
  const logs = await prisma.agentLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      order: {
        select: {
          id: true,
          customerName: true,
          status: true
        }
      }
    }
  });
  res.json(logs);
});

// Get logs for specific order
router.get('/logs/:orderId', async (req, res) => {
  const { orderId } = req.params;
  const logs = await prisma.agentLog.findMany({
    where: { orderId: parseInt(orderId) },
    orderBy: { createdAt: 'asc' }
  });
  res.json(logs);
});

export default router;
