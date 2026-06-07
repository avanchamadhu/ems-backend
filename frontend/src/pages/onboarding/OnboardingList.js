import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getAll, remove } from '../../services/onboardingService';

const STATUS_STYLE = {
  PENDING:     ['#fef9c3', '#ca8a04'],
  IN_PROGRESS: ['#dbeafe', '#2563eb'],
  COMPLETED:   ['#dcfce7', '#16a34a'],
};

const CheckIcon = ({ val }) =>
  val
    ? <FaCheckCircle  style={{ color: '#22c55e' }} />
    : <FaTimesCircle  style={{ color: '#ef4444' }} />;

const OnboardingList = () => {
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [status,  setStatus]  = useState('');

  /* Renamed from `fetch` to avoid shadowing the global fetch API */
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAll({ status: status || undefined });
      setItems(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load onboarding records');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this onboarding record?')) return;
    try {
      await remove(id);
      toast.success('Deleted');
      loadData();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title="Onboarding Management" />
        <div className="ems-content">
          <div className="page-card">
            <div className="page-card-header">
              <h5>Onboarding Records ({items.length})</h5>
              <div className="d-flex gap-2">
                <select
                  className="form-select form-select-sm"
                  style={{ width: 140 }}
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="PENDING">PENDING</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
                <button className="btn btn-sm btn-outline-secondary" onClick={loadData}>
                  Filter
                </button>
                <Link to="/onboarding/new" className="btn btn-sm btn-primary">
                  <FaPlus /> New Onboarding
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
                      <th>Candidate</th>
                      <th>Joining Date</th>
                      <th title="Documents Submitted">Docs</th>
                      <th title="Laptop Assigned">Laptop</th>
                      <th title="Email Created">Email</th>
                      <th title="ID Card Issued">ID Card</th>
                      <th title="Orientation Completed">Orient.</th>
                      <th title="Training Completed">Training</th>
                      <th>Status</th>
                      <th>Remarks</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(o => {
                      const [bg, color] = STATUS_STYLE[o.status] || ['#f1f5f9', '#64748b'];
                      return (
                        <tr key={o.id}>
                          <td style={{ fontWeight: 500 }}>
                            {o.candidate?.firstName} {o.candidate?.lastName}
                          </td>
                          <td>{o.joiningDate || '-'}</td>
                          <td style={{ textAlign: 'center' }}><CheckIcon val={o.documentsSubmitted} /></td>
                          <td style={{ textAlign: 'center' }}><CheckIcon val={o.laptopAssigned} /></td>
                          <td style={{ textAlign: 'center' }}><CheckIcon val={o.emailCreated} /></td>
                          <td style={{ textAlign: 'center' }}><CheckIcon val={o.idCardIssued} /></td>
                          <td style={{ textAlign: 'center' }}><CheckIcon val={o.orientationCompleted} /></td>
                          <td style={{ textAlign: 'center' }}><CheckIcon val={o.trainingCompleted} /></td>
                          <td>
                            <span
                              className="status-badge"
                              style={{ background: bg, color }}
                            >
                              {o.status?.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td style={{ maxWidth: 150, fontSize: '0.8rem', color: '#6b7280' }}>
                            {o.remarks || '-'}
                          </td>
                          <td>
                            <Link
                              to={`/onboarding/edit/${o.id}`}
                              className="btn btn-sm btn-outline-primary btn-icon me-1"
                            >
                              <FaEdit />
                            </Link>
                            <button
                              className="btn btn-sm btn-outline-danger btn-icon"
                              onClick={() => handleDelete(o.id)}
                            >
                              <FaTrash />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {items.length === 0 && (
                  <div className="empty-state">No onboarding records.</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingList;
