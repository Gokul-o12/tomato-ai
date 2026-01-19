import React from 'react';
import { Menu, Sprout } from 'lucide-react';

function Navbar({ toggleSidebar }) {
  return (
    <header className="top-navbar">
      {/* Mobile Menu Trigger */}
      <button className="menu-btn" onClick={toggleSidebar}>
        <Menu />
      </button>

      {/* Mobile Brand Name (Centered or Left) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
        <Sprout size={20} color="#e11d48" />
        <span>CropGuard AI</span>
      </div>

      {/* Placeholder for User/Settings on Mobile */}
      <div style={{ width: '24px' }}></div> 
    </header>
  );
}

export default Navbar;