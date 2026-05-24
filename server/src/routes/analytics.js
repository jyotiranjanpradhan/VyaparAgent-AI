import express from 'express';
import prisma from '../config/prisma.js';

const router = express.Router();

// Get analytics dashboard data
router.get('/dashboard', async (req, res) => {
  // Total orders
  const totalOrders = await prisma.order.count();

  // Revenue (sum of all orders)
  const orders = await prisma.order.findMany();
  const revenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  // Low stock alerts
  const lowStockAlerts = await prisma.lowStockAlert.count({
    where: { status: 'Active' }
  });

  // AI actions executed
  const aiActionsExecuted = await prisma.agentLog.count();

  // Inventory health
  const totalInventoryValue = await prisma.inventory.findMany();
  const inventoryHealthValue = totalInventoryValue.reduce(
    (sum, item) => sum + (item.stockQuantity * item.price),
    0
  );

  // Order status breakdown
  const orderByStatus = await prisma.order.groupBy({
    by: ['status'],
    _count: { id: true }
  });

  res.json({
    totalOrders,
    revenue,
    lowStockAlerts,
    aiActionsExecuted,
    inventoryHealthValue,
    orderByStatus: Object.fromEntries(
      orderByStatus.map(item => [item.status, item._count.id])
    )
  });
});

// Get revenue trend
router.get('/revenue-trend', async (req, res) => {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'asc' }
  });

  // Group by date
  const trendData = {};
  orders.forEach(order => {
    const date = new Date(order.createdAt).toLocaleDateString();
    trendData[date] = (trendData[date] || 0) + order.totalAmount;
  });

  res.json(trendData);
});

export default router;
