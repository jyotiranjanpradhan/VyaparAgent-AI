import { GoogleGenerativeAI } from '@google/generative-ai';
import prisma from '../config/prisma.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Define tools for Gemini to call
const tools = {
  checkInventory: {
    name: 'checkInventory',
    description: 'Check current inventory status and stock levels',
    parameters: {
      type: 'object',
      properties: {
        productName: {
          type: 'string',
          description: 'Name of the product to check'
        }
      },
      required: ['productName']
    }
  },
  createOrder: {
    name: 'createOrder',
    description: 'Create a new order in the system, update stock, and generate an invoice automatically',
    parameters: {
      type: 'object',
      properties: {
        productId: { type: 'number', description: 'Product ID' },
        productName: { type: 'string', description: 'Product name to order' },
        quantity: { type: 'number', description: 'Order quantity' },
        customerName: { type: 'string', description: 'Customer name' }
      },
      required: ['quantity', 'customerName']
    }
  },
  generateInvoice: {
    name: 'generateInvoice',
    description: 'Generate invoice for an order',
    parameters: {
      type: 'object',
      properties: {
        orderId: { type: 'number', description: 'Order ID' }
      },
      required: ['orderId']
    }
  },
  createLowStockAlert: {
    name: 'createLowStockAlert',
    description: 'Create a low stock alert for a product',
    parameters: {
      type: 'object',
      properties: {
        productId: { type: 'number', description: 'Product ID' },
        threshold: { type: 'number', description: 'Low stock threshold' }
      },
      required: ['productId', 'threshold']
    }
  },
  notifyOwner: {
    name: 'notifyOwner',
    description: 'Send notification to business owner',
    parameters: {
      type: 'object',
      properties: {
        message: { type: 'string', description: 'Notification message' },
        type: { type: 'string', enum: ['order', 'alert', 'success'] }
      },
      required: ['message', 'type']
    }
  }
};

// Helper functions
async function getDefaultBusinessUser() {
  const defaultEmail = process.env.DEFAULT_BUSINESS_USER_EMAIL || 'owner@vyaparagent.com';
  const defaultName = process.env.DEFAULT_BUSINESS_USER_NAME || 'Business Owner';
  const user = await prisma.user.upsert({
    where: { email: defaultEmail },
    update: {},
    create: {
      email: defaultEmail,
      name: defaultName
    }
  });
  return user;
}

function normalizeOrderId(params) {
  return Number(params.orderId ?? params.order_id ?? params.order ?? 0) || undefined;
}

// Tool implementations
const toolImplementations = {
  checkInventory: async (params) => {
    const product = await prisma.inventory.findFirst({
      where: { productName: { contains: params.productName } }
    });
    if (!product) return { status: 'not_found', message: 'Product not found' };
    return {
      status: 'success',
      productId: product.id,
      productName: product.productName,
      stockQuantity: product.stockQuantity,
      threshold: product.lowStockThreshold,
      price: product.price,
      isLowStock: product.stockQuantity <= product.lowStockThreshold
    };
  },

  createOrder: async (params) => {
    try {
      const requestedProductId = params.productId || params.product_id;
      const requestedProductName = params.productName || params.product_name || params.product;
      let product = null;

      if (!requestedProductId && !requestedProductName) {
        return { status: 'error', message: 'Product information is required to create an order.' };
      }

      if (requestedProductId) {
        product = await prisma.inventory.findUnique({
          where: { id: requestedProductId }
        });
      }

      if (!product && requestedProductName) {
        product = await prisma.inventory.findFirst({
          where: {
            productName: {
              contains: requestedProductName
            }
          }
        });
      }

      if (!product) {
        return { status: 'error', message: 'Product not found for the order request' };
      }

      const quantity = Number(params.quantity || params.qty || 0);
      if (!quantity || quantity <= 0) {
        return { status: 'error', message: 'Order quantity must be a positive number' };
      }

      if (product.stockQuantity < quantity) {
        return {
          status: 'error',
          message: `Only ${product.stockQuantity} units of ${product.productName} are available, cannot create order for ${quantity} units.`
        };
      }

      const defaultUser = await getDefaultBusinessUser();
      const order = await prisma.order.create({
        data: {
          userId: defaultUser.id,
          customerId: params.customerId || params.customer_id || null,
          customerName: params.customerName || params.customer || params.customer_name || 'Customer',
          productId: product.id,
          quantity,
          totalAmount: product.price * quantity,
          status: 'Processing'
        }
      });

      const updatedInventory = await prisma.inventory.update({
        where: { id: product.id },
        data: { stockQuantity: product.stockQuantity - quantity }
      });

      const invoice = await prisma.invoice.create({
        data: {
          orderId: order.id,
          invoiceNumber: `INV-${Date.now()}`,
          amount: order.totalAmount
        }
      });

      if (updatedInventory.stockQuantity <= updatedInventory.lowStockThreshold) {
        await prisma.lowStockAlert.create({
          data: {
            productId: updatedInventory.id,
            currentStock: updatedInventory.stockQuantity,
            threshold: updatedInventory.lowStockThreshold,
            alertMessage: `Low stock alert for ${updatedInventory.productName}. Current: ${updatedInventory.stockQuantity}, Threshold: ${updatedInventory.lowStockThreshold}`,
            status: 'Active'
          }
        });
      }

      return {
        status: 'success',
        orderId: order.id,
        invoiceId: invoice.id,
        productId: product.id,
        message: `Order created successfully for ${order.customerName}: ${quantity} units of ${product.productName}.`,
        remainingStock: updatedInventory.stockQuantity
      };
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  },

  generateInvoice: async (params) => {
    try {
      const orderId = normalizeOrderId(params);
      if (!orderId) {
        return { status: 'error', message: 'Order ID is required to generate an invoice.' };
      }

      const order = await prisma.order.findUnique({
        where: { id: orderId }
      });
      if (!order) return { status: 'error', message: 'Order not found' };

      const existingInvoice = await prisma.invoice.findUnique({
        where: { orderId }
      });
      if (existingInvoice) {
        return {
          status: 'success',
          invoiceId: existingInvoice.id,
          invoiceNumber: existingInvoice.invoiceNumber,
          message: 'Invoice already exists for this order.'
        };
      }

      const invoice = await prisma.invoice.create({
        data: {
          orderId,
          invoiceNumber: `INV-${Date.now()}`,
          amount: order.totalAmount
        }
      });
      return { status: 'success', invoiceId: invoice.id, invoiceNumber: invoice.invoiceNumber };
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  },

  createLowStockAlert: async (params) => {
    try {
      const product = await prisma.inventory.findUnique({
        where: { id: params.productId }
      });
      if (!product) return { status: 'error', message: 'Product not found' };

      const alert = await prisma.lowStockAlert.create({
        data: {
          productId: params.productId,
          currentStock: product.stockQuantity,
          threshold: params.threshold,
          alertMessage: `Low stock alert for ${product.productName}. Current: ${product.stockQuantity}, Threshold: ${params.threshold}`
        }
      });
      return { status: 'success', alertId: alert.id, message: 'Alert created' };
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  },

  notifyOwner: async (params) => {
    // In production, this would send email/SMS/push notifications
    console.log(`📢 NOTIFICATION [${params.type}]: ${params.message}`);
    return { status: 'success', message: 'Notification sent' };
  }
};

// Helper function to get product price
async function getProductPrice(productId) {
  const product = await prisma.inventory.findUnique({
    where: { id: productId }
  });
  return product?.price || 0;
}

// Main agent function
export const processBusinessRequest = async (userPrompt) => {
  const executionLogs = [];
  let currentOrder = null;

  try {
    // Step 1: Intent Detection
    executionLogs.push({
      actionType: 'Intent Detection',
      message: 'Analyzing business request',
      status: 'Success'
    });

    // Initialize Gemini model
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const model = genAI.getGenerativeModel({ model: modelName });

    // Create system prompt
    const systemPrompt = `You are an intelligent business operations assistant. Your task is to help SME owners automate operational tasks.

Available tools:
1. checkInventory - Check product stock levels
2. createOrder - Create orders for customers and generate an invoice automatically
3. generateInvoice - Generate invoices for orders (only if an invoice does not already exist)
4. createLowStockAlert - Alert when stock is low
5. notifyOwner - Send notifications

Analyze the user's business request and decide which tools to use in what sequence.
Always respond with a JSON object containing:
{
  "reasoning": "Your reasoning",
  "toolCalls": [
    {
      "toolName": "toolName",
      "params": { ... }
    }
  ],
  "finalResponse": "User-friendly summary"
}`;

    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: systemPrompt }]
        },
        {
          role: 'model',
          parts: [{ text: 'I understand. I will act as an intelligent business operations assistant, analyzing requests and deciding which tools to use. I will respond with JSON containing reasoning, tool calls, and a final response.' }]
        }
      ]
    });

    // Send user request
    const response = await chat.sendMessage(userPrompt);
    let aiResponse = response.response.text();

    // Extract JSON from response
    let toolCalls = [];
    try {
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsedResponse = JSON.parse(jsonMatch[0]);
        toolCalls = parsedResponse.toolCalls || [];
        aiResponse = parsedResponse.finalResponse || aiResponse;
      }
    } catch (e) {
      console.log('Could not parse tool calls from AI response');
    }

    // Execute tool calls
    for (const toolCall of toolCalls) {
      const toolName = toolCall.toolName;
      const params = toolCall.params;

      if (toolImplementations[toolName]) {
        const startTime = Date.now();
        const result = await toolImplementations[toolName](params);
        const executionTime = Date.now() - startTime;

        // Store tool execution in logs
        executionLogs.push({
          actionType: `Tool: ${toolName}`,
          message: JSON.stringify(result),
          status: result.status === 'success' ? 'Success' : 'Failed',
          toolUsed: toolName,
          executionTime
        });

        // Track order creation
        if (toolName === 'createOrder' && result.status === 'success') {
          currentOrder = result.orderId;
        }
      }
    }

    // Save execution logs
    for (const log of executionLogs) {
      await prisma.agentLog.create({
        data: {
          orderId: currentOrder,
          actionType: log.actionType,
          message: log.message,
          status: log.status,
          toolUsed: log.toolUsed,
          executionTime: log.executionTime
        }
      });
    }

    return {
      success: true,
      response: aiResponse,
      logs: executionLogs,
      orderId: currentOrder
    };
  } catch (error) {
    console.error('Agent error:', error);
    return {
      success: false,
      error: error.message,
      logs: executionLogs
    };
  }
};

export default {
  processBusinessRequest
};
