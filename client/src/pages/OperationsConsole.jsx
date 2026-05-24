import { useState, useRef, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { agentAPI } from '../services/api';
import { Spinner } from '../components/common/Loaders';
import { containerVariants, itemVariants } from '../animations/variants';
import { AppContext } from '../context/AppContext';

export default function OperationsConsole() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: 'Hello! I am your AI Operations Agent. I can help you with order management, inventory tracking, and more. How can I assist you today?',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const { addNotification } = useContext(AppContext);
  const messagesEndRef = useRef(null);
  const logsEndRef = useRef(null);

  const scrollMessagesToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollLogsToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollMessagesToBottom();
  }, [messages]);

  useEffect(() => {
    scrollLogsToBottom();
  }, [logs]);

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!inputValue.trim()) return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      type: 'user',
      text: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setLogs([]);

    try {
      // Simulate AI thinking
      const thinkingLog = {
        id: 1,
        actionType: 'Processing Request',
        message: 'Analyzing your business request...',
        status: 'Processing',
        timestamp: new Date(),
      };
      setLogs([thinkingLog]);

      // Call agent API
      const response = await agentAPI.processRequest(inputValue);

      if (response.data.success) {
        // Add AI response
        const aiMessage = {
          id: messages.length + 2,
          type: 'bot',
          text: response.data.response,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMessage]);

        // Add execution logs
        if (response.data.logs) {
          const mapped = response.data.logs.map((log, idx) => ({
            id: idx + 1,
            ...log,
            timestamp: new Date(),
          }));
          setLogs(mapped);

          // Show toasts for inventory checks or order events
          mapped.forEach((log) => {
            if (log.actionType && log.actionType.toLowerCase().includes('tool: checkinventory')) {
              try {
                const payload = JSON.parse(log.message);
                const msg = `Inventory: ${payload.productName} — ${payload.stockQuantity} available`;
                addNotification(msg, 'alert', 6000);
              } catch (e) {
                addNotification(`Inventory check result: ${log.message}`, 'alert', 6000);
              }
            }

            if (log.actionType && log.actionType.toLowerCase().includes('tool: createorder')) {
              try {
                const payload = JSON.parse(log.message);
                if (payload.status === 'success') {
                  addNotification(payload.message || 'Order created', 'success', 6000);
                } else {
                  addNotification(payload.message || 'Order failed', 'error', 6000);
                }
              } catch (e) {
                addNotification(`Order tool: ${log.message}`, 'info', 6000);
              }
            }
          });
        }
      } else {
        const errorMessage = {
          id: messages.length + 2,
          type: 'bot',
          text: `Error: ${response.data.error}`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (error) {
      const errorMessage = {
        id: messages.length + 2,
        type: 'bot',
        text: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'Processing':
        return <Clock className="w-5 h-5 text-yellow-400 animate-spin" />;
      case 'Failed':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <motion.div
      className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Chat Section */}
      <motion.div
        className="lg:col-span-2 glass rounded-2xl p-6 flex flex-col"
        variants={itemVariants}
      >
        <h2 className="text-xl font-bold mb-4">Business Requests</h2>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-6 pr-2">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div
                  className={`max-w-xs px-4 py-3 rounded-2xl ${
                    msg.type === 'user'
                      ? 'bg-violet-600 text-white rounded-br-none'
                      : 'bg-slate-800 text-slate-100 rounded-bl-none'
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {msg.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              className="flex justify-start"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="bg-slate-800 px-4 py-3 rounded-2xl rounded-bl-none">
                <Spinner size="sm" />
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            placeholder="Describe your business task..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
          />
          <motion.button
            type="submit"
            disabled={isLoading}
            className="bg-violet-600 hover:bg-violet-700 disabled:bg-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isLoading ? <Spinner size="sm" /> : <Send className="w-4 h-4" />}
          </motion.button>
        </form>
      </motion.div>

      {/* Execution Logs Section */}
      <motion.div
        className="lg:col-span-1 glass rounded-2xl p-6 flex flex-col"
        variants={itemVariants}
      >
        <h2 className="text-xl font-bold mb-4">Execution Timeline</h2>

        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {logs.length === 0 ? (
            <motion.div
              className="flex flex-col items-center justify-center h-full text-slate-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Clock className="w-12 h-12 opacity-20 mb-2" />
              <p className="text-sm">Ready for requests...</p>
            </motion.div>
          ) : (
            <AnimatePresence>
              {logs.map((log, idx) => (
                <motion.div
                  key={log.id}
                  className="flex gap-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <div className="flex-shrink-0 mt-0.5">
                    {getStatusIcon(log.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-300">
                      {log.actionType}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {log.message}
                    </p>
                    {log.executionTime && (
                      <p className="text-xs text-slate-500 mt-1">
                        {log.executionTime}ms
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}

          <div ref={logsEndRef} />
        </div>
      </motion.div>
    </motion.div>
  );
}
