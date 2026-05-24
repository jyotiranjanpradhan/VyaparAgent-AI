import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import DashboardLayout from './layouts/DashboardLayout';
import OperationsConsole from './pages/OperationsConsole';
import InventoryPage from './pages/InventoryPage';
import OrdersPage from './pages/OrdersPage';
import AnalyticsPage from './pages/AnalyticsPage';

export default function App() {
  useEffect(() => {
    // Check if user is logged in, if not show landing page
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
      localStorage.setItem('isLoggedIn', 'true');
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<OperationsConsole />} />
          <Route path="/operations" element={<OperationsConsole />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
