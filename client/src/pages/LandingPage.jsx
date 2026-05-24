import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Zap,
  BarChart3,
  Bot,
  CheckCircle,
  Smartphone,
  Shield,
  Clock,
} from 'lucide-react';
import { containerVariants, itemVariants } from '../animations/variants';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Navigation */}
      <motion.nav
        className="fixed top-0 w-full bg-slate-950/80 backdrop-blur-xl border-b border-slate-800 z-50"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold gradient-text">VyaparAgent AI</span>
          </div>

          <motion.button
            onClick={() => navigate('/dashboard')}
            className="bg-violet-600 hover:bg-violet-700 px-6 py-2 rounded-lg transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Launch App
          </motion.button>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <motion.section
        className="min-h-screen flex items-center justify-center pt-20 px-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="max-w-4xl text-center space-y-6">
          <motion.div variants={itemVariants} className="space-y-4">
            <div className="inline-block bg-violet-500/20 text-violet-300 border border-violet-500/30 rounded-full px-4 py-2 text-sm font-medium">
              🚀 AI-Powered Operations Platform
            </div>

            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Autonomous AI for
              <br />
              <span className="gradient-text">SME Operations</span>
            </h1>

            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Automate your business workflows with an intelligent AI agent. Manage
              orders, track inventory, and generate invoices automatically.
            </p>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="flex flex-col md:flex-row items-center justify-center gap-4 pt-8"
          >
            <motion.button
              onClick={() => navigate('/dashboard')}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 px-8 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Start Free Trial <ArrowRight className="w-5 h-5" />
            </motion.button>
            <motion.button
              className="border border-slate-700 hover:border-violet-500 px-8 py-3 rounded-lg font-semibold transition-all"
              whileHover={{ scale: 1.05 }}
            >
              Watch Demo
            </motion.button>
          </motion.div>
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section
        className="py-20 px-6 bg-slate-900/50"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <div className="max-w-6xl mx-auto">
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful AI Capabilities</h2>
            <p className="text-slate-400 text-lg">
              Automate your entire business operations workflow
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
          >
            {[
              {
                icon: Bot,
                title: 'AI Agent Orchestration',
                description: 'Intelligent workflows that reason and act autonomously',
              },
              {
                icon: BarChart3,
                title: 'Real-Time Analytics',
                description: 'Monitor operations with live dashboards and insights',
              },
              {
                icon: Zap,
                title: 'Function Calling',
                description: 'Gemini AI integrates with your business tools dynamically',
              },
              {
                icon: Zap,
                title: 'Order Management',
                description: 'Automated order creation and processing with AI',
              },
              {
                icon: Box,
                title: 'Inventory Tracking',
                description: 'Smart stock level monitoring and low-stock alerts',
              },
              {
                icon: Clock,
                title: 'Invoice Generation',
                description: 'Auto-generate professional invoices instantly',
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                className="glass rounded-xl p-6"
                variants={itemVariants}
                whileHover={{ y: -10 }}
              >
                <motion.div
                  className="w-12 h-12 bg-violet-500/20 rounded-lg flex items-center justify-center mb-4"
                  whileHover={{ rotate: 10, scale: 1.1 }}
                >
                  <feature.icon className="w-6 h-6 text-violet-400" />
                </motion.div>
                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* How it Works */}
      <motion.section
        className="py-20 px-6"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <div className="max-w-6xl mx-auto">
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-slate-400 text-lg">
              Watch the AI handle your operations automatically
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-4 gap-4"
            variants={containerVariants}
          >
            {[
              {
                step: 1,
                title: 'Request',
                description: 'Share your business request with the AI',
              },
              {
                step: 2,
                title: 'Analyze',
                description: 'AI understands intent and context',
              },
              {
                step: 3,
                title: 'Execute',
                description: 'AI calls tools and performs actions',
              },
              {
                step: 4,
                title: 'Report',
                description: 'Get real-time logs and results',
              },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                className="glass rounded-xl p-6 text-center relative"
                variants={itemVariants}
              >
                <motion.div
                  className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold"
                  whileHover={{ scale: 1.2, rotate: 360 }}
                  transition={{ duration: 0.6 }}
                >
                  {item.step}
                </motion.div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-slate-400 text-sm">{item.description}</p>

                {idx < 3 && (
                  <motion.div
                    className="absolute -right-2 top-1/2 -translate-y-1/2 hidden md:block"
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <ArrowRight className="w-6 h-6 text-violet-500" />
                  </motion.div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Benefits */}
      <motion.section
        className="py-20 px-6 bg-slate-900/50"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <div className="max-w-6xl mx-auto">
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why Choose VyaparAgent AI?</h2>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            variants={containerVariants}
          >
            {[
              'Save 10+ hours per week on manual operations',
              'Reduce operational errors by 95%',
              'Scale your business without hiring',
              'Real-time decision making with AI',
              ' 24/7 autonomous operations',
              'Enterprise-grade security & reliability',
            ].map((benefit, idx) => (
              <motion.div
                key={idx}
                className="flex items-center gap-4 p-4 glass rounded-lg"
                variants={itemVariants}
                whileHover={{ x: 10 }}
              >
                <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0" />
                <p className="text-lg">{benefit}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        className="py-20 px-6"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <motion.div
          className="max-w-2xl mx-auto glass rounded-2xl p-12 text-center space-y-6"
          variants={itemVariants}
          whileHover={{ y: -5 }}
        >
          <h2 className="text-3xl font-bold">Ready to Transform Your Operations?</h2>
          <p className="text-slate-400 text-lg">
            Join the future of AI-powered business automation. Start your free trial today.
          </p>

          <motion.button
            onClick={() => navigate('/dashboard')}
            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 px-8 py-3 rounded-lg font-semibold inline-flex items-center gap-2 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Launch Dashboard <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </motion.section>

      {/* Footer */}
      <motion.footer
        className="border-t border-slate-800 bg-slate-950 px-6 py-12"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-violet-500" />
                <span className="font-bold">VyaparAgent AI</span>
              </div>
              <p className="text-sm text-slate-400">
                Autonomous AI operations for modern SMEs
              </p>
            </div>

            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Security'] },
              { title: 'Company', links: ['About', 'Blog', 'Contact'] },
              { title: 'Legal', links: ['Privacy', 'Terms', 'Cookies'] },
            ].map((section, idx) => (
              <div key={idx}>
                <p className="font-semibold mb-4">{section.title}</p>
                <ul className="space-y-2 text-sm text-slate-400">
                  {section.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="hover:text-violet-400 transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-800 pt-8 text-center text-sm text-slate-400">
            <p>© 2026 VyaparAgent AI by Jyoti Ranjan Pradhan. All rights reserved.</p>
          </div>
        </div>
      </motion.footer>
    </div>
  );
}

// Icon component missing from lucide-react
function Box(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      {...props}
    >
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}
