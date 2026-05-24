import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  Package,
  ShoppingCart,
  AlertCircle,
  Zap,
} from 'lucide-react';
import { analyticsAPI } from '../services/api';
import { containerVariants, itemVariants } from '../animations/variants';

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [dashboardRes, trendRes] = await Promise.all([
        analyticsAPI.getDashboard(),
        analyticsAPI.getRevenueTrend(),
      ]);

      setStats(dashboardRes.data);

      // Convert trend data for charts
      const trendArray = Object.entries(trendRes.data).map(([date, value]) => ({
        name: date,
        value,
      }));
      setRevenueTrend(trendArray);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <motion.div
      className="glass rounded-xl p-6"
      variants={itemVariants}
      whileHover={{ y: -5 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-sm">{label}</p>
          <motion.p
            className={`text-3xl font-bold mt-2 ${color}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            {value?.toLocaleString() || '0'}
          </motion.p>
        </div>
        <motion.div
          className={`p-3 rounded-lg bg-gradient-to-br ${color}/20`}
          whileHover={{ scale: 1.1, rotate: 5 }}
        >
          <Icon className={`w-6 h-6 ${color}`} />
        </motion.div>
      </div>
    </motion.div>
  );

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold">Analytics & Insights</h1>
        <p className="text-slate-400 mt-1">Monitor operational performance</p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4"
        variants={containerVariants}
      >
        <StatCard
          icon={ShoppingCart}
          label="Total Orders"
          value={stats?.totalOrders}
          color="text-blue-400"
        />
        <StatCard
          icon={TrendingUp}
          label="Revenue"
          value={Math.round(stats?.revenue || 0)}
          color="text-green-400"
        />
        <StatCard
          icon={Package}
          label="Inventory Value"
          value={Math.round(stats?.inventoryHealthValue || 0)}
          color="text-purple-400"
        />
        <StatCard
          icon={AlertCircle}
          label="Low Stock Alerts"
          value={stats?.lowStockAlerts}
          color="text-red-400"
        />
        <StatCard
          icon={Zap}
          label="AI Actions"
          value={stats?.aiActionsExecuted}
          color="text-yellow-400"
        />
      </motion.div>

      {/* Charts */}
      <motion.div className="grid grid-cols-1 lg:grid-cols-2 gap-6" variants={containerVariants}>
        {/* Revenue Trend Chart */}
        <motion.div className="glass rounded-xl p-6" variants={itemVariants}>
          <h3 className="font-bold text-lg mb-6">Revenue Trend</h3>
          {revenueTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
                <XAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #475569',
                    borderRadius: '8px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  dot={{ fill: '#a78bfa', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-80 flex items-center justify-center text-slate-400">
              No revenue data available
            </div>
          )}
        </motion.div>

        {/* Order Status Distribution */}
        <motion.div className="glass rounded-xl p-6" variants={itemVariants}>
          <h3 className="font-bold text-lg mb-6">Order Status Distribution</h3>
          {stats?.orderByStatus ? (
            <div className="space-y-4">
              {Object.entries(stats.orderByStatus).map(([status, count], idx) => {
                const total = Object.values(stats.orderByStatus).reduce(
                  (a, b) => a + b,
                  0
                );
                const percentage = total > 0 ? (count / total) * 100 : 0;
                const colorMap = {
                  Pending: 'bg-yellow-500',
                  Processing: 'bg-blue-500',
                  Delivered: 'bg-green-500',
                };

                return (
                  <motion.div
                    key={status}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{status}</span>
                      <span className="text-sm text-slate-400">{count} orders</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                      <motion.div
                        className={`h-full ${colorMap[status] || 'bg-slate-500'}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-slate-400">
              No order data available
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Operational Efficiency */}
      <motion.div className="glass rounded-xl p-6" variants={itemVariants}>
        <h3 className="font-bold text-lg mb-6">Operational Efficiency Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            className="p-4 bg-slate-800/30 rounded-lg"
            whileHover={{ scale: 1.05 }}
          >
            <p className="text-slate-400 text-sm mb-2">Avg Order Value</p>
            <p className="text-2xl font-bold text-green-400">
              ₹
              {stats?.totalOrders > 0
                ? Math.round(stats.revenue / stats.totalOrders)
                : 0}
            </p>
          </motion.div>

          <motion.div
            className="p-4 bg-slate-800/30 rounded-lg"
            whileHover={{ scale: 1.05 }}
          >
            <p className="text-slate-400 text-sm mb-2">Automation Rate</p>
            <p className="text-2xl font-bold text-violet-400">
              {stats?.aiActionsExecuted > 0 ? '100%' : '0%'}
            </p>
          </motion.div>

          <motion.div
            className="p-4 bg-slate-800/30 rounded-lg"
            whileHover={{ scale: 1.05 }}
          >
            <p className="text-slate-400 text-sm mb-2">System Health</p>
            <p className="text-2xl font-bold text-blue-400">
              {stats ? '98%' : '0%'}
            </p>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
