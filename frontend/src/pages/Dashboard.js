import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { getStats } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import {
  FaUsers, FaBriefcase, FaUserTie, FaCalendarCheck,
  FaClipboardList, FaClock, FaUmbrellaBeach, FaCheckCircle,
  FaEnvelopeOpenText, FaPaperPlane,
} from 'react-icons/fa';

const StatCard = ({ icon, value, label, bg, color }) => (
  <div className="col-6 col-md-4 col-lg-3 mb-3">
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg }}>
        <span style={{ color }}>{icon}</span>
      </div>
      <div className="stat-value" style={{ color }}>{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
    </div>
  </div>
);

const ROLE_CONFIG = {
  ADMIN: {
    cards: (s) => [
      { icon: <FaUsers />,             value: s.totalEmployees,        label: 'Total Employees',      bg: '#dbeafe', color: '#2563eb' },
      { icon: <FaCheckCircle />,       value: s.activeEmployees,       label: 'Active Employees',     bg: '#dcfce7', color: '#16a34a' },
      { icon: <FaBriefcase />,         value: s.openJobs,              label: 'Open Positions',       bg: '#fef9c3', color: '#ca8a04' },
      { icon: <FaUserTie />,           value: s.totalCandidates,       label: 'Total Candidates',     bg: '#f3e8ff', color: '#9333ea' },
      { icon: <FaUserTie />,           value: s.shortlistedCandidates, label: 'Shortlisted',          bg: '#e0e7ff', color: '#4338ca' },
      { icon: <FaCalendarCheck />,     value: s.scheduledInterviews,   label: 'Interviews Scheduled', bg: '#ffedd5', color: '#ea580c' },
      { icon: <FaClipboardList />,     value: s.pendingOnboarding,     label: 'Pending Onboarding',   bg: '#fce7f3', color: '#db2777' },
      { icon: <FaUmbrellaBeach />,     value: s.pendingLeaves,         label: 'Pending Leaves',       bg: '#f0fdf4', color: '#15803d' },
      { icon: <FaClock />,             value: s.todayPresent,          label: 'Present Today',        bg: '#ecfdf5', color: '#059669' },
      { icon: <FaEnvelopeOpenText />,  value: s.totalOffers,           label: 'Total Offers',         bg: '#fef3c7', color: '#d97706' },
    ],
    actions: [
      { label: 'Add New Employee',   to: '/employees/new',  color: 'btn-primary' },
      { label: 'Post New Job',       to: '/jobs/new',       color: 'btn-warning' },
      { label: 'Add Candidate',      to: '/candidates/new', color: 'btn-success' },
      { label: 'Schedule Interview', to: '/interviews/new', color: 'btn-info'    },
    ],
    summary: (s) => [
      { label: 'Employee Management', detail: `${s.activeEmployees} active of ${s.totalEmployees} total` },
      { label: 'Recruitment',         detail: `${s.openJobs} open jobs, ${s.totalCandidates} applicants` },
      { label: 'Interviews',          detail: `${s.scheduledInterviews} scheduled` },
      { label: 'Onboarding',          detail: `${s.pendingOnboarding} pending` },
      { label: 'Leave Requests',      detail: `${s.pendingLeaves} awaiting approval` },
      { label: 'Offers',              detail: `${s.pendingOffers} awaiting response` },
    ],
  },

  RECRUITER: {
    cards: (s) => [
      { icon: <FaBriefcase />, value: s.openJobs,              label: 'Open Positions',   bg: '#fef9c3', color: '#ca8a04' },
      { icon: <FaBriefcase />, value: s.totalJobs,             label: 'Total Jobs',       bg: '#eff6ff', color: '#1d4ed8' },
      { icon: <FaUserTie />,   value: s.totalCandidates,       label: 'Total Candidates', bg: '#f3e8ff', color: '#9333ea' },
      { icon: <FaUserTie />,   value: s.shortlistedCandidates, label: 'Shortlisted',      bg: '#e0e7ff', color: '#4338ca' },
    ],
    actions: [
      { label: 'Post New Job',   to: '/jobs/new',       color: 'btn-warning' },
      { label: 'Add Candidate',  to: '/candidates/new', color: 'btn-success' },
    ],
    summary: (s) => [
      { label: 'Open Jobs',        detail: `${s.openJobs} currently open` },
      { label: 'Candidates',       detail: `${s.totalCandidates} total, ${s.shortlistedCandidates} shortlisted` },
    ],
  },

  HR: {
    cards: (s) => [
      { icon: <FaUsers />,         value: s.totalEmployees,      label: 'Total Employees',      bg: '#dbeafe', color: '#2563eb' },
      { icon: <FaClock />,         value: s.todayPresent,        label: 'Present Today',        bg: '#ecfdf5', color: '#059669' },
      { icon: <FaUmbrellaBeach />, value: s.pendingLeaves,       label: 'Pending Leaves',       bg: '#f0fdf4', color: '#15803d' },
      { icon: <FaCalendarCheck />, value: s.scheduledInterviews, label: 'Interviews Scheduled', bg: '#ffedd5', color: '#ea580c' },
      { icon: <FaClipboardList />, value: s.pendingOnboarding,   label: 'Pending Onboarding',   bg: '#fce7f3', color: '#db2777' },
    ],
    actions: [
      { label: 'Schedule Interview', to: '/interviews/new', color: 'btn-primary' },
      { label: 'Mark Attendance',    to: '/attendance',     color: 'btn-success' },
      { label: 'Manage Leaves',      to: '/leaves',         color: 'btn-warning' },
      { label: 'Manage Onboarding',  to: '/onboarding',     color: 'btn-info'    },
    ],
    summary: (s) => [
      { label: 'Employees',   detail: `${s.activeEmployees} active` },
      { label: 'Present Today', detail: `${s.todayPresent} employees` },
      { label: 'Pending Leaves',detail: `${s.pendingLeaves} to approve` },
      { label: 'Interviews',  detail: `${s.scheduledInterviews} scheduled` },
      { label: 'Onboarding',  detail: `${s.pendingOnboarding} pending` },
    ],
  },

  INTERVIEWER: {
    cards: (s) => [
      { icon: <FaCalendarCheck />, value: s.scheduledInterviews, label: 'Interviews Scheduled', bg: '#ffedd5', color: '#ea580c' },
    ],
    actions: [
      { label: 'View Interviews', to: '/interviews', color: 'btn-primary' },
    ],
    summary: (s) => [
      { label: 'Pending Interviews', detail: `${s.scheduledInterviews} awaiting your feedback` },
    ],
  },

  OFFER_MANAGER: {
    cards: (s) => [
      { icon: <FaPaperPlane />,       value: s.pendingOffers, label: 'Awaiting Response', bg: '#fef9c3', color: '#ca8a04' },
      { icon: <FaEnvelopeOpenText />, value: s.totalOffers,   label: 'Total Offers',      bg: '#fef3c7', color: '#d97706' },
      { icon: <FaUserTie />,          value: s.totalCandidates, label: 'Total Candidates',bg: '#f3e8ff', color: '#9333ea' },
    ],
    actions: [
      { label: 'Create New Offer', to: '/offers/new',  color: 'btn-primary' },
      { label: 'View Candidates',  to: '/candidates',  color: 'btn-secondary' },
    ],
    summary: (s) => [
      { label: 'Offers Sent',     detail: `${s.pendingOffers} awaiting candidate response` },
      { label: 'Total Offers',    detail: `${s.totalOffers} created` },
    ],
  },
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const role = user?.role || 'ADMIN';
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.ADMIN;

  useEffect(() => {
    getStats()
      .then(res => setStats(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const ROLE_GREET = {
    ADMIN: 'Admin Dashboard',
    RECRUITER: 'Recruiter Dashboard',
    HR: 'HR Manager Dashboard',
    INTERVIEWER: 'Interviewer Dashboard',
    OFFER_MANAGER: 'Offer Manager Dashboard',
  };

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title="Dashboard" />
        <div className="ems-content">
          <div className="mb-4">
            <h4 style={{ fontWeight: 700, marginBottom: 4 }}>
              {ROLE_GREET[role] || 'Dashboard'}
            </h4>
            <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
              Overview of your responsibilities
            </p>
          </div>

          {loading ? (
            <div className="loading-wrapper">
              <div className="spinner-border text-primary" role="status" />
            </div>
          ) : (
            <div className="row">
              {stats && cfg.cards(stats).map((c, i) => (
                <StatCard key={i} {...c} />
              ))}
            </div>
          )}

          <div className="row mt-2">
            <div className="col-md-6 mb-3">
              <div className="page-card">
                <div className="page-card-header"><h5>Quick Actions</h5></div>
                <div className="page-card-body">
                  <div className="d-flex flex-column gap-2">
                    {cfg.actions.map((a, i) => (
                      <Link key={i} to={a.to} className={`btn ${a.color} text-start`}>
                        {a.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6 mb-3">
              <div className="page-card">
                <div className="page-card-header"><h5>Module Summary</h5></div>
                <div className="page-card-body">
                  {stats && cfg.summary(stats).map((m, i, arr) => (
                    <div key={i} style={{
                      display: 'flex', justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: i < arr.length - 1 ? '1px solid #f1f5f9' : 'none',
                      fontSize: '0.875rem',
                    }}>
                      <span style={{ fontWeight: 500 }}>{m.label}</span>
                      <span style={{ color: '#6b7280' }}>{m.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
