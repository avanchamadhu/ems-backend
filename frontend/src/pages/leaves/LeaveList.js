import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaPlus, FaCheck, FaTimes, FaBan, FaSearch, FaTrash } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getAll, approve, reject, cancel, remove } from '../../services/leaveService';
import { getActive } from '../../services/employeeService';
import { useAuth } from '../../context/AuthContext';

const STATUS_STYLE = {
  PENDING:   ['#fef9c3', '#ca8a04'],
  APPROVED:  ['#dcfce7', '#16a34a'],
  REJECTED:  ['#fee2e2', '#dc2626'],
  CANCELLED: ['#f1f5f9', '#64748b'],
};

const LeaveList = () => {
  const [leaves,      setLeaves]      = useState([]);
  const [employees,   setEmployees]   = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [empFilter,   setEmpFilter]   = useState('');
  const [statusFilter,setStatusFilter]= useState('');
  const { user } = useAuth();

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAll({
        employeeId: empFilter    || undefined,
        status:     statusFilter || undefined,
      });
      setLeaves(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load leaves');
    } finally {
      setLoading(false);
    }
  }, [empFilter, statusFilter]);

  useEffect(() => {
    getActive().then(r => setEmployees(r.data.data || [])).catch(() => {});
    fetchLeaves();
  }, [fetchLeaves]);

  const handleApprove = async (id) => {
    /* Use first available employee as approver; in production store logged-in emp id */
    const approverId = employees.length > 0 ? employees[0].id : 1;
    try {
      await approve(id, approverId);
      toast.success('Leave approved');
      fetchLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approve failed');
    }
  };

  const handleReject = async (id) => {
    try {
      await reject(id);
      toast.success('Leave rejected');
      fetchLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reject failed');
    }
  };

  const handleCancel = async (id) => {
    try {
      await cancel(id);
      toast.success('Leave cancelled');
      fetchLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this leave record?')) return;
    try {
      await remove(id);
      toast.success('Deleted');
      fetchLeaves();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const isManager = user?.role === 'ADMIN' || user?.role === 'RECRUITER';

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title="Leave Management" />
        <div className="ems-content">
          <div className="page-card">
            <div className="page-card-header">
              <h5>Leave Requests ({leaves.length})</h5>
              <div className="d-flex gap-2 flex-wrap">
                <select
                  className="form-select form-select-sm"
                  style={{ width: 180 }}
                  value={empFilter}
                  onChange={e => setEmpFilter(e.target.value)}
                >
                  <option value="">All Employees</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.firstName} {e.lastName}
                    </option>
                  ))}
                </select>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 120 }}
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="PENDING">PENDING</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="REJECTED">REJECTED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
                <button className="btn btn-sm btn-outline-secondary" onClick={fetchLeaves}>
                  <FaSearch /> Filter
                </button>
                <Link to="/leaves/new" className="btn btn-sm btn-primary">
                  <FaPlus /> Apply Leave
                </Link>
              </div>
            </div>

            {loading ? (
              <div className="loading-wrapper">
                <div className="spinner-border text-primary" />
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="ems-table">
                  <thead>
                    <tr>
                      <th>Employee</th><th>Leave Type</th><th>From</th><th>To</th>
                      <th>Days</th><th>Reason</th><th>Status</th><th>Approved By</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaves.map(l => {
                      const [bg, color] = STATUS_STYLE[l.status] || ['#f1f5f9', '#64748b'];
                      return (
                        <tr key={l.id}>
                          <td style={{ fontWeight: 500 }}>
                            {l.employee?.firstName} {l.employee?.lastName}
                          </td>
                          <td>
                            <span style={{ fontSize: '0.78rem', background: '#f1f5f9', padding: '2px 8px', borderRadius: 4 }}>
                              {l.leaveType}
                            </span>
                          </td>
                          <td>{l.fromDate}</td>
                          <td>{l.toDate}</td>
                          <td style={{ textAlign: 'center', fontWeight: 600 }}>{l.totalDays}</td>
                          <td style={{ maxWidth: 180, fontSize: '0.8rem', color: '#6b7280' }}>{l.reason}</td>
                          <td>
                            <span className="status-badge" style={{ background: bg, color }}>
                              {l.status}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.8rem' }}>
                            {l.approvedBy
                              ? `${l.approvedBy.firstName} ${l.approvedBy.lastName}`
                              : '-'}
                          </td>
                          <td>
                            {l.status === 'PENDING' && isManager && (
                              <>
                                <button
                                  className="btn btn-sm btn-outline-success btn-icon me-1"
                                  title="Approve"
                                  onClick={() => handleApprove(l.id)}
                                >
                                  <FaCheck />
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger btn-icon me-1"
                                  title="Reject"
                                  onClick={() => handleReject(l.id)}
                                >
                                  <FaTimes />
                                </button>
                              </>
                            )}
                            {l.status === 'PENDING' && (
                              <button
                                className="btn btn-sm btn-outline-warning btn-icon me-1"
                                title="Cancel"
                                onClick={() => handleCancel(l.id)}
                              >
                                <FaBan />
                              </button>
                            )}
                            <button
                              className="btn btn-sm btn-outline-danger btn-icon"
                              title="Delete"
                              onClick={() => handleDelete(l.id)}
                            >
                              <FaTrash />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {leaves.length === 0 && (
                  <div className="empty-state">No leave requests found.</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveList;
