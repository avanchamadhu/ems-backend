import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaDownload } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getAll, remove, downloadResume } from '../../services/candidateService';

/* Maps candidate status → [background, textColor] */
const STATUS_STYLE = {
  APPLIED:              ['#dbeafe', '#2563eb'],
  SHORTLISTED:          ['#e0e7ff', '#4338ca'],
  INTERVIEW_SCHEDULED:  ['#f3e8ff', '#7c3aed'],
  SELECTED:             ['#dcfce7', '#16a34a'],
  REJECTED:             ['#fee2e2', '#dc2626'],
  OFFERED:              ['#fef9c3', '#ca8a04'],
  JOINED:               ['#d1fae5', '#065f46'],
};

const StatusBadge = ({ status }) => {
  const [bg, color] = STATUS_STYLE[status] || ['#f1f5f9', '#64748b'];
  return (
    <span className="status-badge" style={{ background: bg, color }}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
};

const CandidateList = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [status, setStatus]         = useState('');

  const fetchCandidates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAll({
        search: search || undefined,
        status: status || undefined,
      });
      setCandidates(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load candidates');
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this candidate?')) return;
    try {
      await remove(id);
      toast.success('Candidate deleted');
      fetchCandidates();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleDownloadResume = async (id, name) => {
    try {
      const res = await downloadResume(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${name}_resume.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error('No resume found');
    }
  };

  const STATUSES = ['APPLIED','SHORTLISTED','INTERVIEW_SCHEDULED','SELECTED','REJECTED','OFFERED','JOINED'];

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title="Candidates" />
        <div className="ems-content">
          <div className="page-card">
            <div className="page-card-header">
              <h5>Candidates ({candidates.length})</h5>
              <div className="d-flex gap-2 flex-wrap">
                <div className="search-wrapper">
                  <FaSearch className="search-icon" />
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Search candidates..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && fetchCandidates()}
                  />
                </div>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 200 }}
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  <option value="">All Status</option>
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
                <button className="btn btn-sm btn-outline-secondary" onClick={fetchCandidates}>
                  Filter
                </button>
                <Link to="/candidates/new" className="btn btn-sm btn-primary">
                  <FaPlus /> Add Candidate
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
                      <th>Name</th><th>Email</th><th>Phone</th><th>Job Applied</th>
                      <th>Exp.</th><th>Current CTC</th><th>Expected CTC</th>
                      <th>Notice</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidates.map(c => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 500 }}>{c.firstName} {c.lastName}</td>
                        <td style={{ fontSize: '0.82rem', color: '#6b7280' }}>{c.email}</td>
                        <td>{c.phone}</td>
                        <td style={{ maxWidth: 150 }}><small>{c.job?.title || '-'}</small></td>
                        <td>{c.experience != null ? `${c.experience}y` : '-'}</td>
                        <td>{c.currentCtc  ? `₹${(c.currentCtc  / 100000).toFixed(1)}L` : '-'}</td>
                        <td>{c.expectedCtc ? `₹${(c.expectedCtc / 100000).toFixed(1)}L` : '-'}</td>
                        <td>{c.noticePeriod ? `${c.noticePeriod}d` : '-'}</td>
                        <td><StatusBadge status={c.status} /></td>
                        <td>
                          {c.resumePath && (
                            <button
                              className="btn btn-sm btn-outline-success btn-icon me-1"
                              title="Download Resume"
                              onClick={() => handleDownloadResume(c.id, `${c.firstName}_${c.lastName}`)}
                            >
                              <FaDownload />
                            </button>
                          )}
                          <Link
                            to={`/candidates/edit/${c.id}`}
                            className="btn btn-sm btn-outline-primary btn-icon me-1"
                          >
                            <FaEdit />
                          </Link>
                          <button
                            className="btn btn-sm btn-outline-danger btn-icon"
                            onClick={() => handleDelete(c.id)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {candidates.length === 0 && (
                  <div className="empty-state">No candidates found.</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateList;
