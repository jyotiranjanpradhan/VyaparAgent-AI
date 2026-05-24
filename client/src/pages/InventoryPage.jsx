import { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Plus, Search } from 'lucide-react';
import { inventoryAPI, orderAPI } from '../services/api';
import { AppContext } from '../context/AppContext';
import { Spinner, SkeletonLoader } from '../components/common/Loaders';
import { containerVariants, itemVariants } from '../animations/variants';

export default function InventoryPage() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    productName: '',
    stockQuantity: 0,
    lowStockThreshold: 10,
    price: 0,
    description: '',
  });
  const [orderModal, setOrderModal] = useState({ open: false, product: null });
  const [orderForm, setOrderForm] = useState({ customerName: '', quantity: 1 });
  const { addNotification } = useContext(AppContext);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const response = await inventoryAPI.getAll();
      setInventory(response.data);
    } catch (error) {
      console.error('Error loading inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await inventoryAPI.create(formData);
      setFormData({
        productName: '',
        stockQuantity: 0,
        lowStockThreshold: 10,
        price: 0,
        description: '',
      });
      setShowModal(false);
      loadInventory();
    } catch (error) {
      console.error('Error adding product:', error);
    }
  };

  const filteredInventory = inventory.filter((item) =>
    item.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockItems = filteredInventory.filter(
    (item) => item.stockQuantity <= item.lowStockThreshold
  );

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        variants={itemVariants}
      >
        <div>
          <h1 className="text-3xl font-bold">Inventory Management</h1>
          <p className="text-slate-400 mt-1">Track products and stock levels</p>
        </div>
        <motion.button
          onClick={() => setShowModal(true)}
          className="bg-violet-600 hover:bg-violet-700 px-6 py-2 rounded-lg flex items-center gap-2 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus className="w-5 h-5" />
          Add Product
        </motion.button>
      </motion.div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <motion.div
          className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 flex items-start gap-3"
          variants={itemVariants}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-300">Low Stock Alert</h3>
            <p className="text-sm text-red-200 mt-1">
              {lowStockItems.length} product(s) below threshold
            </p>
          </div>
        </motion.div>
      )}

      {/* Search Bar */}
      <motion.div className="relative" variants={itemVariants}>
        <Search className="absolute left-4 top-3 w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:outline-none focus:border-violet-500 transition-colors"
        />
      </motion.div>

      {/* Inventory Grid */}
      {loading ? (
        <SkeletonLoader count={6} />
      ) : (
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          variants={containerVariants}
        >
          {filteredInventory.map((product) => {
            const isLowStock = product.stockQuantity <= product.lowStockThreshold;
            return (
              <motion.div
                key={product.id}
                className="glass rounded-xl p-6"
                variants={itemVariants}
                whileHover={{ y: -5 }}
              >
                {/* Header with status */}
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-lg flex-1">{product.productName}</h3>
                  {isLowStock && (
                    <span className="bg-red-500/20 text-red-300 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Low
                    </span>
                  )}
                </div>

                {/* Description */}
                {product.description && (
                  <p className="text-sm text-slate-400 mb-4 line-clamp-2">
                    {product.description}
                  </p>
                )}

                {/* Stock Status */}
                <div className="space-y-3 mb-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-400">Stock Level</span>
                      <span className="font-semibold">{product.stockQuantity}</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                      <motion.div
                        className={`h-full transition-all ${
                          isLowStock
                            ? 'bg-red-500'
                            : 'bg-green-500'
                        }`}
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.min(
                            (product.stockQuantity / (product.lowStockThreshold * 3)) *
                              100,
                            100
                          )}%`,
                        }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Threshold: {product.lowStockThreshold}</span>
                    <span>Price: ₹{product.price.toLocaleString()}</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex gap-2">
                  <motion.button
                    className="flex-1 bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 py-2 rounded-lg text-sm transition-colors"
                    whileHover={{ scale: 1.02 }}
                    onClick={() => {
                      setOrderModal({ open: true, product });
                      setOrderForm({ customerName: '', quantity: 1 });
                    }}
                  >
                    Create Order
                  </motion.button>
                  <motion.button
                    className="flex-1 bg-slate-700/50 hover:bg-slate-700 text-slate-300 py-2 rounded-lg text-sm transition-colors"
                    whileHover={{ scale: 1.02 }}
                  >
                    Edit
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Add Product Modal */}
      {showModal && (
        <motion.div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowModal(false)}
        >
          <motion.div
            className="glass rounded-2xl p-8 max-w-md w-full"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold mb-6">Add New Product</h2>

            <form onSubmit={handleAddProduct} className="space-y-4">
              <input
                type="text"
                placeholder="Product Name"
                required
                value={formData.productName}
                onChange={(e) =>
                  setFormData({ ...formData, productName: e.target.value })
                }
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />

              <input
                type="number"
                placeholder="Stock Quantity"
                required
                value={formData.stockQuantity}
                onChange={(e) =>
                  setFormData({ ...formData, stockQuantity: parseInt(e.target.value) })
                }
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />

              <input
                type="number"
                placeholder="Low Stock Threshold"
                required
                value={formData.lowStockThreshold}
                onChange={(e) =>
                  setFormData({ ...formData, lowStockThreshold: parseInt(e.target.value) })
                }
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />

              <input
                type="number"
                placeholder="Price"
                required
                step="0.01"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: parseFloat(e.target.value) })
                }
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />

              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />

              <div className="flex gap-3 pt-4">
                <motion.button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border border-slate-700 rounded-lg py-2 text-slate-300 hover:bg-slate-800 transition-colors"
                  whileHover={{ scale: 1.05 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  className="flex-1 bg-violet-600 hover:bg-violet-700 rounded-lg py-2 text-white transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Add Product
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}

      {/* Order Modal */}
      {orderModal.open && (
        <motion.div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setOrderModal({ open: false, product: null })}
        >
          <motion.div
            className="glass rounded-2xl p-6 max-w-md w-full"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold mb-2">Create Order - {orderModal.product.productName}</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const payload = {
                    customerName: orderForm.customerName || 'Walk-in Customer',
                    productId: orderModal.product.id,
                    quantity: parseInt(orderForm.quantity || 0)
                  };
                  const resp = await orderAPI.create(payload);
                  addNotification('Order submitted. Check orders list for details.', 'success', 4000);
                  setOrderModal({ open: false, product: null });
                  loadInventory();
                } catch (err) {
                  console.error(err);
                  addNotification('Failed to create order. See console.', 'error', 5000);
                }
              }}
              className="space-y-3"
            >
              <input
                required
                placeholder="Customer name"
                value={orderForm.customerName}
                onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />
              <input
                required
                type="number"
                min="1"
                value={orderForm.quantity}
                onChange={(e) => setOrderForm({ ...orderForm, quantity: parseInt(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />

              <div className="flex gap-3 pt-4">
                <motion.button
                  type="button"
                  onClick={() => setOrderModal({ open: false, product: null })}
                  className="flex-1 border border-slate-700 rounded-lg py-2 text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  className="flex-1 bg-violet-600 hover:bg-violet-700 rounded-lg py-2 text-white transition-colors"
                >
                  Submit Order
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
