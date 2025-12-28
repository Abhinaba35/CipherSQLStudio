

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.username || !formData.password) {
      toast.error('Please enter username and password');
      return;
    }

    try {
      setLoading(true);
      
      localStorage.setItem('adminId', formData.username);
      localStorage.setItem('adminPassword', formData.password);
      localStorage.setItem('adminUsername', formData.username);
      
      await authAPI.login(formData.username, formData.password);
      
      toast.success('Login successful!');
      navigate('/admin');
    } catch (error) {
     
      localStorage.removeItem('adminId');
      localStorage.removeItem('adminPassword');
      localStorage.removeItem('adminUsername');
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main">
      <div className="container">
        <div style={{ maxWidth: '400px', margin: '0 auto', marginTop: '4rem' }}>
          <div className="card">
            <div className="card__header">
              <h1 className="card__title">Admin Login</h1>
              <p className="card__subtitle">Sign in to manage assignments</p>
            </div>
            <div className="card__body">
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label htmlFor="username" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    className="input"
                    value={formData.username}
                    onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Enter username"
                    required
                  />
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label htmlFor="password" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    className="input"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="Enter password"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="button button--primary button--full-width"
                  disabled={loading}
                >
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default LoginPage;

