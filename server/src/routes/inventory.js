import express from 'express';
import prisma from '../config/prisma.js';

const router = express.Router();

// Get all inventory
router.get('/', async (req, res) => {
  const inventory = await prisma.inventory.findMany({
    orderBy: { createdAt: 'desc' }
  });
  res.json(inventory);
});

// Get single product
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const product = await prisma.inventory.findUnique({
    where: { id: parseInt(id) }
  });
  
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  res.json(product);
});

// Create new product
router.post('/', async (req, res) => {
  const { productName, stockQuantity, lowStockThreshold, price, description } = req.body;

  const product = await prisma.inventory.create({
    data: {
      productName,
      stockQuantity,
      lowStockThreshold: lowStockThreshold || 10,
      price,
      description
    }
  });

  res.status(201).json(product);
});

// Update product
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { productName, stockQuantity, lowStockThreshold, price, description } = req.body;

  const product = await prisma.inventory.update({
    where: { id: parseInt(id) },
    data: {
      productName,
      stockQuantity,
      lowStockThreshold,
      price,
      description
    }
  });

  res.json(product);
});

// Get low stock items
router.get('/status/low-stock', async (req, res) => {
  const lowStockItems = await prisma.inventory.findMany({
    where: {
      stockQuantity: {
        lte: prisma.inventory.fields.lowStockThreshold
      }
    }
  });
  res.json(lowStockItems);
});

export default router;
