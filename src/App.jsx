import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Products from './pages/Products';
import Delivery from './pages/Delivery';
import Kitchen from './pages/Kitchen';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Branches from './pages/Branches'; // 👈 Bu dosyanın var olduğundan emin ol!

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/pos" element={<POS />} />
      <Route path="/products" element={<Products />} />
      <Route path="/delivery" element={<Delivery />} />
      <Route path="/kitchen" element={<Kitchen />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/branches" element={<Branches />} /> {/* Şubeler Sayfası */}
    </Routes>
  );
}

export default App;