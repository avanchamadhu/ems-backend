import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaPlus, FaPaperPlane, FaCheck, FaTimes, FaTrash, FaEdit } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getAll, remove, sendOffer, accept, reject } from '../../services/offerService';

const STATUS_STYLE = {
  DRAFT:    ['#f1f5f9', '#64748b'],
  SENT:     ['#fef9c3', '#ca8a04'],
  ACCEPTED: ['#dcfce7', '#16a34a'],
  REJECTED: ['#fee2e2', '#dc2626'],
  EXPIRED:  ['#f3f4f6', '#9ca3af'],
};

const OfferList = () => {
  const [offers,  setOffers]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('');

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAll(filter ? { status: filter } : {});
      setOffers(res.data.data || []);
    } catch {
      toast.error('Failed to load offers');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchOffers(); }, [fetchOffers]);

  const handleSend = async (id) => {
    if (!window.confirm('Send this offer to the candidate? This cannot be undone.')) return;
    try {
      await sendOffer(id);
      toast.success('Offer sent! Candidate status updated to OFFERED.');
      fetchOffers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to send'); }
  };

  const handleAccept = async (id) => {
    if (!window.confirm('Mark offer as ACCEPTED? Onboarding will be triggered automatically.')) return;
    try {
      await accept(id);
      toast.success('Offer accepted — onboarding record created!');
      fetchOffers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Mark offer as REJECTED?')) return;
    try {
      await reject(id);
      toast.success('Offer rejected.');
      fetchOffers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this DRAFT offer?')) return;
    try {
      await remove(id);
      toast.success('Offer deleted.');
      fetchOffers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to delete'); }
  };

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title="Offer Management" />
        <div className="ems-content">
          <div className="page-card">
            <div className="page-card-header">
              <h5>Offers ({offers.length})</h5>
              <div className="d-flex gap-2">
                <select
                  className="form-select form-select-sm"
                  style={{ width: 160 }}
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  {['DRAFT','SENT','ACCEPTED','REJECTED','EXPIRED'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <Link to="/offers/new" className="btn btn-sm btn-primary">
                  <FaPlus className="me-1" /> Create Offer
                </Link>
              </div>
            </div>

            {loading ? (
              <div className="loading-wrapper"><div className="spinner-border text-primary" /></div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="ems-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Job Position</th>
                      <th>Offered Salary</th>
                      <th>Offer Date</th>
                      <th>Joining Date</th>
                      <th>Expiry Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {offers.map(o => {
                      const [bg, color] = STATUS_STYLE[o.status] || ['#f1f5f9', '#64748b'];
                      return (
                        <tr key={o.id}>
                          <td style={{ fontWeight: 500 }}>
                            {o.candidate?.firstName} {o.candidate?.lastName}
                            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                              {o.candidate?.email}
                            </div>
                          </td>
                          <td>{o.job?.title}</td>
                          <td>
                            {o.offeredSalary
                              ? `₹${(o.offeredSalary / 100000).toFixed(1)} LPA`
                              : '—'}
                          </td>
                          <td>{o.offerDate || '—'}</td>
                          <td>{o.joiningDate || '—'}</td>
                          <td>{o.expiryDate || '—'}</td>
                          <td>
                            <span className="status-badge" style={{ background: bg, color }}>
                              {o.status}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex gap-1 flex-wrap">
                              {o.status === 'DRAFT' && (
                                <>
                                  <Link
                                    to={`/offers/edit/${o.id}`}
                                    className="btn btn-sm btn-outline-primary btn-icon"
                                    title="Edit"
                                  >
                                    <FaEdit />
                                  </Link>
                                  <button
                                    className="btn btn-sm btn-warning"
                                    style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                                    onClick={() => handleSend(o.id)}
                                    title="Send Offer"
                                  >
                                    <FaPaperPlane className="me-1" /> Send
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-danger btn-icon"
                                    onClick={() => handleDelete(o.id)}
                                    title="Delete"
                                  >
                                    <FaTrash />
                                  </button>
                                </>
                              )}
                              {o.status === 'SENT' && (
                                <>
                                  <button
                                    className="btn btn-sm btn-success"
                                    style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                                    onClick={() => handleAccept(o.id)}
                                    title="Accept Offer"
                                  >
                                    <FaCheck className="me-1" /> Accept
                                  </button>
                                  <button
                                    className="btn btn-sm btn-danger"
                                    style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                                    onClick={() => handleReject(o.id)}
                                    title="Reject Offer"
                                  >
                                    <FaTimes className="me-1" /> Reject
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {offers.length === 0 && (
                  <div className="empty-state">No offers found. Create one to get started.</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfferList;
