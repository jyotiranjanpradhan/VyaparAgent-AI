import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create sample user
  const user = await prisma.user.upsert({
    where: { email: 'owner@vyaparagent.com' },
    update: {},
    create: {
      email: 'owner@vyaparagent.com',
      name: 'Business Owner',
    },
  });

  // Create sample inventory
  const inventory = await Promise.all([
    prisma.inventory.upsert({
      where: { id: 1 },
      update: {},
      create: {
        productName: 'Rice Bags (50kg)',
        stockQuantity: 45,
        lowStockThreshold: 20,
        price: 2500,
        description: 'Premium quality basmati rice in 50kg bags',
      },
    }),
    prisma.inventory.upsert({
      where: { id: 2 },
      update: {},
      create: {
        productName: 'Cement (50kg)',
        stockQuantity: 8,
        lowStockThreshold: 15,
        price: 450,
        description: 'Portland cement, 50kg bags',
      },
    }),
    prisma.inventory.upsert({
      where: { id: 3 },
      update: {},
      create: {
        productName: 'Steel Rods (12mm)',
        stockQuantity: 250,
        lowStockThreshold: 100,
        price: 650,
        description: 'High-grade steel reinforcement rods',
      },
    }),
    prisma.inventory.upsert({
      where: { id: 4 },
      update: {},
      create: {
        productName: 'Paint Buckets (20L)',
        stockQuantity: 12,
        lowStockThreshold: 10,
        price: 1200,
        description: 'Acrylic exterior paint, 20L buckets',
      },
    }),
    prisma.inventory.upsert({
      where: { id: 5 },
      update: {},
      create: {
        productName: 'Tiles (ceramic)',
        stockQuantity: 5,
        lowStockThreshold: 50,
        price: 800,
        description: 'Ceramic floor tiles, per box',
      },
    }),
  ]);

  // Create sample orders
  const order1 = await prisma.order.create({
    data: {
      userId: user.id,
      customerId: 1,
      customerName: 'ABC Construction Co.',
      productId: 1,
      quantity: 10,
      totalAmount: 25000,
      status: 'Delivered',
    },
  });

  const order2 = await prisma.order.create({
    data: {
      userId: user.id,
      customerId: 2,
      customerName: 'XYZ Builders',
      productId: 3,
      quantity: 50,
      totalAmount: 32500,
      status: 'Processing',
    },
  });

  // Create invoices
  await prisma.invoice.create({
    data: {
      orderId: order1.id,
      invoiceNumber: 'INV-2024-001',
      amount: 25000,
    },
  });

  await prisma.invoice.create({
    data: {
      orderId: order2.id,
      invoiceNumber: 'INV-2024-002',
      amount: 32500,
    },
  });

  // Create low stock alerts
  await prisma.lowStockAlert.create({
    data: {
      productId: 2,
      currentStock: 8,
      threshold: 15,
      alertMessage: 'Low stock alert for Cement (50kg). Current: 8, Threshold: 15',
      status: 'Active',
    },
  });

  await prisma.lowStockAlert.create({
    data: {
      productId: 5,
      currentStock: 5,
      threshold: 50,
      alertMessage: 'Low stock alert for Tiles (ceramic). Current: 5, Threshold: 50',
      status: 'Active',
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log(`✅ Created user: ${user.email}`);
  console.log(`✅ Created ${inventory.length} products`);
  console.log('✅ Created 2 sample orders with invoices');
  console.log('✅ Created 2 low stock alerts');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
