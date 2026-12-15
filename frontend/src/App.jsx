import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Reports from './pages/Reports';
import Transactions from './pages/Transactions';
import Wallets from './pages/Wallets';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/layout/Layout';

function PlaceholderPage({ title }) {
  return (
    <Layout>
      <div className="hm-card mt-8 rounded-2xl p-10 text-center">
        <h1 className="text-xl font-black text-[#141414] mb-2">{title}</h1>
        <p className="text-sm text-neutral-600">
          This feature is currently under development and will be available soon.
        </p>
      </div>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/wallets" element={<Wallets />} />
        <Route path="/categories" element={<PlaceholderPage title="Categories" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}