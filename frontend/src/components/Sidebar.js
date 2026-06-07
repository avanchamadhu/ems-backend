import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaTachometerAlt, FaUsers, FaBriefcase, FaUserTie,
  FaCalendarCheck, FaClipboardList, FaClock, FaUmbrellaBeach,
  FaSignOutAlt, FaBuilding, FaEnvelopeOpenText
} from 'react-icons/fa';

const ALL   = ['ADMIN','RECRUITER','HR','INTERVIEWER','OFFER_MANAGER'];
const ADMIN = ['ADMIN'];
const ADMIN_HR    = ['ADMIN','HR'];
const ADMIN_REC   = ['ADMIN','RECRUITER'];
const ADMIN_HR_INT= ['ADMIN','HR','INTERVIEWER'];
const ADMIN_OFFER = ['ADMIN','OFFER_MANAGER'];
const ADMIN_REC_OFFER = ['ADMIN','RECRUITER','OFFER_MANAGER'];

const NAV_SECTIONS = [
  {
    section: 'Main',
    items: [
      { to: '/', icon: <FaTachometerAlt />, label: 'Dashboard', roles: ALL },
    ],
  },
  {
    section: 'HR Management',
    items: [
      { to: '/employees',  icon: <FaUsers />,         label: 'Employees',        roles: ADMIN_HR },
      { to: '/attendance', icon: <FaClock />,          label: 'Attendance',       roles: ADMIN_HR },
      { to: '/leaves',     icon: <FaUmbrellaBeach />,  label: 'Leave Management', roles: ADMIN_HR },
    ],
  },
  {
    section: 'Recruitment',
    items: [
      { to: '/jobs',       icon: <FaBriefcase />,     label: 'Job Postings',  roles: ADMIN_REC },
      { to: '/candidates', icon: <FaUserTie />,       label: 'Candidates',    roles: ADMIN_REC_OFFER },
    ],
  },
  {
    section: 'Interviews',
    items: [
      { to: '/interviews', icon: <FaCalendarCheck />, label: 'Interviews', roles: ADMIN_HR_INT },
    ],
  },
  {
    section: 'Onboarding & Offers',
    items: [
      { to: '/onboarding', icon: <FaClipboardList />,      label: 'Onboarding', roles: ADMIN_HR },
      { to: '/offers',     icon: <FaEnvelopeOpenText />,   label: 'Offers',     roles: ADMIN_OFFER },
    ],
  },
];

const ROLE_LABEL = {
  ADMIN: 'Administrator',
  RECRUITER: 'Recruiter',
  HR: 'HR Manager',
  INTERVIEWER: 'Interviewer',
  OFFER_MANAGER: 'Offer Manager',
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role || '';

  const handleLogout = () => { logout(); navigate('/login'); };

  const visibleSections = NAV_SECTIONS
    .map(sec => ({
      ...sec,
      items: sec.items.filter(item => item.roles.includes(role)),
    }))
    .filter(sec => sec.items.length > 0);

  const initials = (user?.username || '?').slice(0, 2).toUpperCase();

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <FaBuilding style={{ color: '#4f8ef7', fontSize: '1.4rem' }} />
          <div>
            <h4>EMS Portal</h4>
            <small>Recruitment &amp; Onboarding</small>
          </div>
        </div>
      </div>

      <div className="sidebar-user">
        <div className="avatar">{initials}</div>
        <div className="user-info">
          <div className="user-name">{user?.username}</div>
          <div className="user-role">{ROLE_LABEL[role] || role}</div>
        </div>
      </div>

      <nav>
        {visibleSections.map(sec => (
          <div key={sec.section}>
            <div className="nav-section-label">{sec.section}</div>
            <ul className="nav flex-column" style={{ listStyle: 'none', padding: 0 }}>
              {sec.items.map(item => (
                <li key={item.to} className="nav-item">
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div style={{
          margin: '16px 12px 0',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          paddingTop: 12,
        }}>
          <button
            className="btn w-100"
            onClick={handleLogout}
            style={{
              background: 'rgba(239,68,68,0.12)', color: '#fca5a5',
              border: 'none', borderRadius: 8, padding: '9px 16px',
              textAlign: 'left', display: 'flex', alignItems: 'center',
              gap: 10, fontSize: '0.875rem', fontWeight: 500,
            }}
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
