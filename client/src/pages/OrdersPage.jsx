import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { orderAPI } from '../services/api';
import { Spinner, SkeletonLoader } from '../components/common/Loaders';
import { containerVariants, itemVariants } from '../animations/variants';
import { ChevronRight, Package, Clock, CheckCircle } from 'lucide-react';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getAll();
      setOrders(response.data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'Processing':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'Delivered':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'Backorder':
        return 'bg-rose-600/15 text-rose-400 border-rose-600/30';
      case 'Partial':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      default:
        return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending':
        return <Clock className="w-4 h-4" />;
      case 'Processing':
        return <Package className="w-4 h-4 animate-bounce" />;
      case 'Delivered':
        return <CheckCircle className="w-4 h-4" />;
      case 'Backorder':
        return <Clock className="w-4 h-4" />;
      case 'Partial':
        return <Package className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold">Orders</h1>
        <p className="text-slate-400 mt-1">Track and manage customer orders</p>
      </motion.div>

      {loading ? (
        <SkeletonLoader count={5} />
      ) : (
        <motion.div className="space-y-3" variants={containerVariants}>
          {orders.map((order) => (
            <motion.div
              key={order.id}
              className="glass rounded-xl p-6 cursor-pointer hover:border-violet-500/50 transition-all"
              variants={itemVariants}
              whileHover={{ y: -2 }}
              onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="font-bold text-lg">{order.customerName}</h3>
                    <span className={`text-xs px-3 py-1 rounded-full border flex items-center gap-1 ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-slate-400">Order ID</p>
                      <p className="font-semibold">#{order.id}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Product</p>
                      <p className="font-semibold">{order.product?.productName}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Quantity</p>
                      <p className="font-semibold">{order.quantity} units</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Total Amount</p>
                      <p className="font-semibold">₹{order.totalAmount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                <motion.div
                  animate={{ rotate: selectedOrder?.id === order.id ? 90 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </motion.div>
              </div>

              {/* Expanded Details */}
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{
                  opacity: selectedOrder?.id === order.id ? 1 : 0,
                  height: selectedOrder?.id === order.id ? 'auto' : 0,
                }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="mt-6 pt-6 border-t border-slate-700 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-slate-400 text-sm">Created</p>
                      <p className="font-semibold">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {order.invoice && (
                      <div>
                        <p className="text-slate-400 text-sm">Invoice</p>
                        <p className="font-semibold">{order.invoice.invoiceNumber}</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-slate-400 text-sm mb-2">Agent Logs</p>
                    <div className="space-y-2">
                      {order.agentLogs?.map((log, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 text-xs bg-slate-800/30 p-2 rounded"
                        >
                          <CheckCircle className="w-3 h-3 text-green-400" />
                          <span className="text-slate-300">{log.actionType}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
