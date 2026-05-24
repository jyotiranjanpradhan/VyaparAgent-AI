import express from 'express';
import prisma from '../config/prisma.js';

const router = express.Router();

// Get all orders
router.get('/', async (req, res) => {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      product: true,
      invoice: true,
      agentLogs: true
    }
  });
  res.json(orders);
});

// Get single order
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const order = await prisma.order.findUnique({
    where: { id: parseInt(id) },
    include: {
      product: true,
      invoice: true,
      agentLogs: true
    }
  });
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  res.json(order);
});

// Create order
router.post('/', async (req, res) => {
  const { customerName, productId, quantity } = req.body;
  const requestedQty = parseInt(quantity || 0);

  const product = await prisma.inventory.findUnique({ where: { id: productId } });

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const available = product.stockQuantity;
  const price = product.price;

  const defaultUser = await prisma.user.upsert({
    where: { email: process.env.DEFAULT_BUSINESS_USER_EMAIL || 'owner@vyaparagent.com' },
    update: {},
    create: {
      email: process.env.DEFAULT_BUSINESS_USER_EMAIL || 'owner@vyaparagent.com',
      name: process.env.DEFAULT_BUSINESS_USER_NAME || 'Business Owner'
    }
  });

  // Helper to create an order and optional invoice
  const createOrderWithInvoice = async ({ qty, statusLabel }) => {
    const totalAmount = qty * price;
    const order = await prisma.order.create({
      data: {
        userId: defaultUser.id,
        customerId: null,
        customerName,
        productId,
        quantity: qty,
        totalAmount,
        status: statusLabel
      }
    });

    let invoice = null;
    if (qty > 0 && statusLabel !== 'Backorder') {
      invoice = await prisma.invoice.create({
        data: {
          orderId: order.id,
          invoiceNumber: `INV-${Date.now()}-${order.id}`,
          amount: totalAmount
        }
      });
    }

    return { order, invoice };
  };

  // Agent log helper
  const log = async (orderId, actionType, message, status = 'Success', toolUsed = 'system') => {
    return prisma.agentLog.create({
      data: {
        orderId: orderId || null,
        actionType,
        message,
        status,
        toolUsed
      }
    });
  };

  // Case: enough stock to fulfill completely
  if (available >= requestedQty) {
    // decrement stock
    await prisma.inventory.update({ where: { id: productId }, data: { stockQuantity: available - requestedQty } });

    const { order, invoice } = await createOrderWithInvoice({ qty: requestedQty, statusLabel: 'Processing' });

    await log(order.id, 'Inventory Check', `Sufficient stock (${available}) to fulfill ${requestedQty}`);
    await log(order.id, 'Order Created', `Order created for ${requestedQty} units`);
    if (invoice) await log(order.id, 'Invoice Generated', `Invoice ${invoice.invoiceNumber} generated`, 'Success');

    return res.status(201).json({ order, invoice });
  }

  // Case: partial fulfillment
  if (available > 0 && available < requestedQty) {
    // create fulfilled order for available
    await prisma.inventory.update({ where: { id: productId }, data: { stockQuantity: 0 } });

    const { order: fulfilledOrder, invoice } = await createOrderWithInvoice({ qty: available, statusLabel: 'Processing' });

    // create backorder for remaining
    const remaining = requestedQty - available;
    const { order: backorder } = await createOrderWithInvoice({ qty: remaining, statusLabel: 'Backorder' });

    await log(fulfilledOrder.id, 'Inventory Check', `Partial stock: fulfilled ${available}, backorder ${remaining}`);
    await log(fulfilledOrder.id, 'Order Created', `Fulfilled order ${fulfilledOrder.id} for ${available}`);
    if (invoice) await log(fulfilledOrder.id, 'Invoice Generated', `Invoice ${invoice.invoiceNumber} generated`);
    await log(backorder.id, 'Backorder Created', `Backorder ${backorder.id} for ${remaining}`);

    return res.status(201).json({ fulfilledOrder, backorder, invoice });
  }

  // Case: no stock available -> create backorder only
  if (available <= 0) {
    const { order: backorder } = await createOrderWithInvoice({ qty: requestedQty, statusLabel: 'Backorder' });
    await log(backorder.id, 'Backorder Created', `Backorder created for ${requestedQty} units - no stock available`, 'Pending');
    return res.status(201).json({ backorder, message: 'Backorder created due to insufficient stock' });
  }
});

// Update order status
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const order = await prisma.order.update({
    where: { id: parseInt(id) },
    data: { status },
    include: { product: true }
  });

  res.json(order);
});

export default router;
