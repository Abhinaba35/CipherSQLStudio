import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const Header = () => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState('');

  useEffect(() => {
    const adminId = localStorage.getItem('adminId');
    const adminUsername = localStorage.getItem('adminUsername');
    if (adminId) {
      setIsAdmin(true);
      setUsername(adminUsername || '');
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminId');
    localStorage.removeItem('adminPassword');
    localStorage.removeItem('adminUsername');
    setIsAdmin(false);
    setUsername('');
    navigate('/');
    window.location.reload();
  };

  return (
    <header className="header">
      <div className="header__container">
        <Link to="/" className="header__logo">
          <span>CipherSQLStudio</span>
        </Link>
        <nav className="header__nav">
          <Link to="/" className="button button--outline button--small">
            Assignments
          </Link>
          {isAdmin ? (
            <>
              <Link to="/admin" className="button button--primary button--small">
                Admin Panel
              </Link>
              <button
                className="button button--outline button--small"
                onClick={handleLogout}
              >
                Logout ({username})
              </button>
            </>
          ) : (
            <Link to="/login" className="button button--primary button--small">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;


