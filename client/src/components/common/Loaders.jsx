import { motion } from 'framer-motion';

export const Spinner = ({ size = 'md' }) => {
  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <motion.div
      className={`${sizeMap[size]} border-2 border-slate-600 border-t-violet-500 rounded-full`}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
    />
  );
};

export const SkeletonLoader = ({ count = 3 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <motion.div
        key={i}
        className="h-12 bg-slate-800 rounded-lg"
        animate={{ backgroundPosition: '1000px 0' }}
        style={{
          backgroundImage: 'linear-gradient(90deg, #2d3748 25%, #4a5568 50%, #2d3748 75%)',
          backgroundSize: '1000px 100%',
        }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    ))}
  </div>
);

export const GlassCard = ({ children, className = '' }) => (
  <motion.div
    className={`glass p-6 rounded-2xl shadow-xl ${className}`}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    whileHover={{ y: -5 }}
  >
    {children}
  </motion.div>
);

export const AnimatedCounter = ({ value, duration = 2 }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration }}
    >
      {value.toLocaleString()}
    </motion.div>
  );
};
