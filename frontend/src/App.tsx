import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import './App.css';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ProductList } from './pages/ProductList';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { OrderList } from './pages/OrderList';
import { AdminProductCreate } from './pages/AdminProductCreate';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="card">
          <div className="cardInner">
            <div className="pageTitle">Something went wrong</div>
            <div className="alert alertError" style={{ marginTop: 12 }}>
              {this.state.error.message}
            </div>
            <div className="helperRow" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="button buttonPrimary"
                onClick={() => this.setState({ error: null })}
              >
                Try again
              </button>
              <Link to="/" className="button buttonGhost">
                Back to shop
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token } = useAuth();
  return token ? <>{children}</> : <Navigate to="/login" />;
};

const NavBar = () => {
  const { token, logout, user } = useAuth();
  return (
    <header className="appHeader">
      <div className="appHeaderInner">
        <Link to="/" className="brand">
          <span className="brandMark" aria-hidden="true" />
          <span className="brandText">MiniShop</span>
        </Link>

        <nav className="navLinks" aria-label="Primary">
          <Link to="/" className="navLink">Shop</Link>
          {token && <Link to="/orders" className="navLink">Orders</Link>}
          {token && <Link to="/cart" className="navLink navLinkStrong">Cart</Link>}
          {token && user?.role === 'admin' && (
            <Link to="/admin/products/new" className="navLink">Admin</Link>
          )}
        </nav>

        <div className="navRight">
          {token ? (
            <>
              <div className="userChip" title={user?.email || ''}>
                <span className="userAvatar" aria-hidden="true">
                  {(user?.full_name || user?.email || 'U').slice(0, 1).toUpperCase()}
                </span>
                <span className="userName">{user?.full_name || 'Account'}</span>
              </div>
              <button type="button" className="button buttonGhost" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="button buttonPrimary">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <div className="appRoot">
            <NavBar />
            <main className="appMain">
              <div className="container">
                <ErrorBoundary>
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/" element={<ProductList />} />
                    <Route path="/products/:id" element={<ProductDetail />} />
                    <Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
                    <Route path="/orders" element={<PrivateRoute><OrderList /></PrivateRoute>} />
                    <Route
                      path="/admin/products/new"
                      element={
                        <PrivateRoute>
                          <AdminProductCreate />
                        </PrivateRoute>
                      }
                    />
                  </Routes>
                </ErrorBoundary>
              </div>
            </main>
          </div>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
