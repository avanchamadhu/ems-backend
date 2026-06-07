import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FaBell } from 'react-icons/fa';

const Navbar = ({ title }) => {
  const { user } = useAuth();

  return (
    <div className="topbar">
      <div className="topbar-title">{title}</div>
      <div className="topbar-actions">
        <button className="btn btn-light btn-icon" title="Notifications">
          <FaBell style={{ color: '#6b7280' }} />
        </button>
        <div style={{
          background: '#4f8ef7',
          color: '#fff',
          borderRadius: '50%',
          width: 34, height: 34,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.8rem', fontWeight: 700, cursor: 'default'
        }}>
          {(user?.username || '?').slice(0, 2).toUpperCase()}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
