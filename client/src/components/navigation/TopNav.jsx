import { motion } from 'framer-motion';
import { Bell, User, ChevronDown } from 'lucide-react';
import Toasts from '../../components/common/Toasts';

export default function TopNav() {
  return (
    <motion.header
      className="bg-slate-900/50 border-b border-slate-800 px-6 md:px-8 py-4 flex items-center justify-between backdrop-blur-xl"
      initial={{ y: -50 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div>
        <h2 className="text-2xl font-bold">AI Operations Console</h2>
        <p className="text-sm text-slate-400">Autonomous business automation</p>
      </div>

      <div className="flex items-center gap-6">
        {/* Notification Bell */}
        <motion.button
          className="relative p-2 hover:bg-slate-800 rounded-lg transition-all"
          whileHover={{ scale: 1.1 }}
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
        </motion.button>

        {/* User Profile */}
        <motion.button
          className="flex items-center gap-3 hover:bg-slate-800 px-4 py-2 rounded-lg transition-all"
          whileHover={{ scale: 1.05 }}
        >
          <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden md:block text-left">
            <p className="text-sm font-medium">Jyoti Ranjan</p>
            <p className="text-xs text-slate-400">SME Owner</p>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </motion.button>
      </div>
      <Toasts />
    </motion.header>
  );
}
