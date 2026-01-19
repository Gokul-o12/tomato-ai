import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ScanLine, 
  Leaf, 
  History, 
  Sprout,
  LogOut, 
  X 
} from 'lucide-react'; 

function Sidebar({ isOpen, toggleSidebar, onLogout }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'active' : '';

  // Get the username from local storage (saved during login)
  const currentUser = localStorage.getItem('user') || 'Guest';

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && <div className="overlay" onClick={toggleSidebar}></div>}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        
        {/* Header */}
        <div className="sidebar-header">
          <Sprout className="logo-icon" />
          <span className="brand-text">CropGuard AI</span>
          <button className="menu-btn mobile-only" onClick={toggleSidebar}>
             <X size={20}/>
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="nav-section">
          
          <span className="nav-label">Overview</span>
          <Link to="/" className={`nav-item ${isActive('/')}`} onClick={toggleSidebar}>
            <LayoutDashboard className="icon" />
            <span>Dashboard</span>
          </Link>

          <span className="nav-label">Tools</span>
          <Link to="/detector" className={`nav-item ${isActive('/detector')}`} onClick={toggleSidebar}>
            <ScanLine className="icon" />
            <span>Fruit Inspector</span>
          </Link>

          <Link to="/leaf-detector" className={`nav-item ${isActive('/leaf-detector')}`} onClick={toggleSidebar}>
            <Leaf className="icon" />
            <span>Leaf Doctor</span>
            <span className="badge">New</span>
          </Link>

          <span className="nav-label">Data</span>
          <Link to="/history" className={`nav-item ${isActive('/history')}`} onClick={toggleSidebar}>
            <History className="icon" />
            <span>Scan History</span>
          </Link>
        </nav>

        {/* User Footer (Dynamic + Logout) */}
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar">
              {currentUser.charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <span className="user-name">{currentUser}</span>
              <span className="user-role">Authorized Staff</span>
            </div>
            
            {/* LOGOUT BUTTON */}
            <button 
              onClick={onLogout} 
              title="Sign Out"
              style={{ 
                marginLeft: 'auto', 
                background: 'none', 
                border: 'none', 
                cursor: 'pointer', 
                color: '#ef4444',
                padding: '4px'
              }}
            >
                <LogOut size={18} />
            </button>
          </div>
        </div>

      </aside>
    </>
  );
}

export default Sidebar;