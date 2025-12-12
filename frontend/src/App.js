import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Companies from './pages/Companies';
import Repairs from './pages/Repairs';
import Statistics from './pages/Statistics';
import UserRepairs from './pages/UserRepairs';
import PhoneCalls from './pages/PhoneCalls';
import Calendar from './pages/Calendar';
import Layout from './components/Layout';
import './App.css';

const PrivateRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      
      <Route
        path="/companies"
        element={
          <PrivateRoute requireAdmin>
            <Layout>
              <Companies />
            </Layout>
          </PrivateRoute>
        }
      />
      
      <Route
        path="/repairs"
        element={
          <PrivateRoute>
            <Layout>
              {user?.role === 'user' ? <UserRepairs /> : <Repairs />}
            </Layout>
          </PrivateRoute>
        }
      />
      
      <Route
        path="/statistics"
        element={
          <PrivateRoute requireAdmin>
            <Layout>
              <Statistics />
            </Layout>
          </PrivateRoute>
        }
      />
      
      <Route
        path="/phone-calls"
        element={
          <PrivateRoute requireAdmin>
            <Layout>
              <PhoneCalls />
            </Layout>
          </PrivateRoute>
        }
      />
      
      <Route
        path="/calendar"
        element={
          <PrivateRoute>
            <Layout>
              <Calendar />
            </Layout>
          </PrivateRoute>
        }
      />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
