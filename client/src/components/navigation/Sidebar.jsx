import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Box,
  ShoppingCart,
  Settings,
  LogOut,
  Zap,
  Home,
} from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: Home },
    { label: 'Operations', path: '/operations', icon: Zap },
    { label: 'Inventory', path: '/inventory', icon: Box },
    { label: 'Orders', path: '/orders', icon: ShoppingCart },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  ];

  return (
    <motion.aside
      className="w-64 bg-gradient-to-b from-slate-900 to-slate-950 border-r border-slate-800 p-6 flex flex-col"
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Logo */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Zap className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold gradient-text">VyaparAgent</h1>
        </div>
        <p className="text-xs text-slate-400">Autonomous AI Operations</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link key={item.path} to={item.path}>
              <motion.div
                className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all ${
                  active
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                    : 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/50'
                }`}
                whileHover={{ x: 5 }}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-slate-800 pt-4 space-y-2">
        <motion.button
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-300 rounded-lg transition-all"
          whileHover={{ x: 5 }}
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </motion.button>
        <motion.button
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 rounded-lg transition-all"
          whileHover={{ x: 5 }}
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </motion.button>
      </div>
    </motion.aside>
  );
}
