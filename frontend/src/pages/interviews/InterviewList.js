import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getAll, remove } from '../../services/interviewService';

const RESULT_STYLE = {
  PASS:    ['#dcfce7', '#16a34a'],
  FAIL:    ['#fee2e2', '#dc2626'],
  ON_HOLD: ['#fef9c3', '#ca8a04'],
  PENDING: ['#f1f5f9', '#64748b'],
};

const STATUS_STYLE = {
  SCHEDULED:   ['#e0e7ff', '#4338ca'],
  COMPLETED:   ['#dcfce7', '#16a34a'],
  CANCELLED:   ['#fee2e2', '#dc2626'],
  RESCHEDULED: ['#fef9c3', '#ca8a04'],
};

const ColorBadge = ({ value, styleMap }) => {
  const [bg, color] = (styleMap && styleMap[value]) || ['#f1f5f9', '#64748b'];
  return (
    <span className="status-badge" style={{ background: bg, color }}>
      {value}
    </span>
  );
};

const InterviewList = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [status,     setStatus]     = useState('');

  const fetchInterviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAll({
        search: search || undefined,
        status: status || undefined,
      });
      setInterviews(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load interviews');
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interview?')) return;
    try {
      await remove(id);
      toast.success('Interview deleted');
      fetchInterviews();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title="Interview Management" />
        <div className="ems-content">
          <div className="page-card">
            <div className="page-card-header">
              <h5>Interviews ({interviews.length})</h5>
              <div className="d-flex gap-2 flex-wrap">
                <div className="search-wrapper">
                  <FaSearch className="search-icon" />
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Search by candidate or job..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && fetchInterviews()}
                  />
                </div>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 150 }}
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="SCHEDULED">SCHEDULED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                  <option value="RESCHEDULED">RESCHEDULED</option>
                </select>
                <button className="btn btn-sm btn-outline-secondary" onClick={fetchInterviews}>
                  Filter
                </button>
                <Link to="/interviews/new" className="btn btn-sm btn-primary">
                  <FaPlus /> Schedule Interview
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
                      <th>Candidate</th><th>Job</th><th>Type</th><th>Round</th>
                      <th>Date & Time</th><th>Interviewer</th><th>Status</th>
                      <th>Result</th><th>Rating</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {interviews.map(intv => (
                      <tr key={intv.id}>
                        <td style={{ fontWeight: 500 }}>
                          {intv.candidate?.firstName} {intv.candidate?.lastName}
                        </td>
                        <td><small>{intv.job?.title}</small></td>
                        <td><small>{intv.interviewType?.replace(/_/g, ' ')}</small></td>
                        <td style={{ textAlign: 'center' }}>Round {intv.round}</td>
                        <td>
                          <small>
                            {intv.interviewDate
                              ? new Date(intv.interviewDate).toLocaleString()
                              : 'TBD'}
                          </small>
                        </td>
                        <td>
                          <small>
                            {intv.interviewer
                              ? `${intv.interviewer.firstName} ${intv.interviewer.lastName}`
                              : '-'}
                          </small>
                        </td>
                        <td><ColorBadge value={intv.status} styleMap={STATUS_STYLE} /></td>
                        <td><ColorBadge value={intv.result} styleMap={RESULT_STYLE} /></td>
                        <td>{intv.rating ? `${intv.rating}/10` : '-'}</td>
                        <td>
                          <Link
                            to={`/interviews/edit/${intv.id}`}
                            className="btn btn-sm btn-outline-primary btn-icon me-1"
                          >
                            <FaEdit />
                          </Link>
                          <button
                            className="btn btn-sm btn-outline-danger btn-icon"
                            onClick={() => handleDelete(intv.id)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {interviews.length === 0 && (
                  <div className="empty-state">No interviews scheduled.</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewList;
