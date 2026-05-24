import express from 'express';
import prisma from '../config/prisma.js';

const router = express.Router();

// Get all invoices
router.get('/', async (req, res) => {
  const invoices = await prisma.invoice.findMany({
    orderBy: { createdAt: 'desc' },
    include: { order: true }
  });
  res.json(invoices);
});

// Get single invoice
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const invoice = await prisma.invoice.findUnique({
    where: { id: parseInt(id) },
    include: { order: true }
  });
  
  if (!invoice) {
    return res.status(404).json({ error: 'Invoice not found' });
  }
  
  res.json(invoice);
});

export default router;
