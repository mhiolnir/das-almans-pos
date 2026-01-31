import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Layout from './components/Layout'; // 👈 MENÜ BURADAN GELİYOR

// Sayfalar
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Products from './pages/Products';
import Delivery from './pages/Delivery';
import Kitchen from './pages/Kitchen';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Branches from './pages/Branches';

function App() {
  const { currentUser } = useAuth();

  // 🔥 BU KISIM ÇOK ÖNEMLİ: Sayfayı Layout (Menü) içine koyuyor
  const ProtectedRoute = ({ children }) => {
    if (!currentUser) {
      return <Navigate to="/login" />;
    }
    // 👇 İŞTE MENÜYÜ GETİREN SATIR BU
    return <Layout>{children}</Layout>;
  };

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Ana sayfa yönlendirmesi */}
      <Route path="/" element={currentUser ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />

      {/* --- TÜM SAYFALAR ProtectedRoute İÇİNDE OLMALI --- */}
      
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      
      <Route path="/pos" element={<ProtectedRoute><POS /></ProtectedRoute>} />
      
      {/* 👇 Ürünler Sayfası burada ve MENÜ İÇİNDE */}
      <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
      
      <Route path="/delivery" element={<ProtectedRoute><Delivery /></ProtectedRoute>} />
      <Route path="/kitchen" element={<ProtectedRoute><Kitchen /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/branches" element={<ProtectedRoute><Branches /></ProtectedRoute>} />
    </Routes>
  );
}

export default App;