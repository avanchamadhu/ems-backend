import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaArrowLeft, FaSave } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getById, create, update } from '../../services/offerService';
import { getAll as getCandidates } from '../../services/candidateService';
import { getAll as getJobs } from '../../services/jobService';

const initialForm = {
  candidate: { id: '' },
  job: { id: '' },
  offeredSalary: '',
  joiningDate: '',
  expiryDate: '',
  remarks: '',
};

const SELECTED_STATUSES = ['SELECTED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED'];

const OfferForm = () => {
  const [form, setForm] = useState(initialForm);
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  useEffect(() => {
    // Show only candidates who are in a stage eligible for offers
    getCandidates().then(res => {
      const all = res.data.data || [];
      setCandidates(all.filter(c => SELECTED_STATUSES.includes(c.status)));
    });
    getJobs().then(res => setJobs(res.data.data || []));

    if (isEdit) {
      getById(id).then(res => {
        const o = res.data.data;
        setForm({
          candidate: { id: o.candidate?.id || '' },
          job: { id: o.job?.id || '' },
          offeredSalary: o.offeredSalary || '',
          joiningDate: o.joiningDate || '',
          expiryDate: o.expiryDate || '',
          remarks: o.remarks || '',
        });
      }).catch(() => toast.error('Failed to load offer'));
    }
  }, [id]);

  const handleChange = e => {
    const { name, value } = e.target;
    if (name === 'candidateId') setForm({ ...form, candidate: { id: value } });
    else if (name === 'jobId')   setForm({ ...form, job: { id: value } });
    else setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.candidate.id || !form.job.id) {
      toast.error('Candidate and Job are required');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        candidate: { id: Number(form.candidate.id) },
        job: { id: Number(form.job.id) },
        offeredSalary: form.offeredSalary ? Number(form.offeredSalary) : null,
      };
      if (isEdit) {
        await update(id, payload);
        toast.success('Offer updated');
      } else {
        await create(payload);
        toast.success('Offer created as DRAFT. Review and send when ready.');
      }
      navigate('/offers');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title={isEdit ? 'Edit Offer' : 'Create Offer'} />
        <div className="ems-content">
          <div className="mb-3">
            <Link to="/offers" className="btn btn-sm btn-outline-secondary">
              <FaArrowLeft className="me-1" /> Back to Offers
            </Link>
          </div>

          <div className="page-card" style={{ maxWidth: 700 }}>
            <div className="page-card-header">
              <h5>{isEdit ? 'Edit Offer' : 'Create New Offer Letter'}</h5>
            </div>
            <div className="page-card-body">
              {!isEdit && (
                <div className="alert alert-info" style={{ fontSize: '0.85rem', marginBottom: 20 }}>
                  <strong>Workflow:</strong> Create as DRAFT → Review → Send to candidate → Candidate Accepts/Rejects → Onboarding triggers automatically on Accept.
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Candidate *</label>
                    <select
                      name="candidateId"
                      className="form-select"
                      value={form.candidate.id}
                      onChange={handleChange}
                      required
                      disabled={isEdit}
                    >
                      <option value="">Select candidate</option>
                      {candidates.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.firstName} {c.lastName} — {c.status}
                        </option>
                      ))}
                    </select>
                    <small className="text-muted">Showing SELECTED / SHORTLISTED candidates</small>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Job Position *</label>
                    <select
                      name="jobId"
                      className="form-select"
                      value={form.job.id}
                      onChange={handleChange}
                      required
                      disabled={isEdit}
                    >
                      <option value="">Select job</option>
                      {jobs.map(j => (
                        <option key={j.id} value={j.id}>
                          {j.title} — {j.department}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4 mb-3">
                    <label className="form-label">Offered Salary (₹ per year)</label>
                    <input
                      name="offeredSalary"
                      type="number"
                      className="form-control"
                      value={form.offeredSalary}
                      onChange={handleChange}
                      placeholder="e.g. 1200000"
                    />
                    {form.offeredSalary && (
                      <small className="text-muted">
                        = ₹{(form.offeredSalary / 100000).toFixed(2)} LPA
                      </small>
                    )}
                  </div>

                  <div className="col-md-4 mb-3">
                    <label className="form-label">Joining Date</label>
                    <input
                      name="joiningDate"
                      type="date"
                      className="form-control"
                      value={form.joiningDate}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-4 mb-3">
                    <label className="form-label">Offer Expiry Date</label>
                    <input
                      name="expiryDate"
                      type="date"
                      className="form-control"
                      value={form.expiryDate}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12 mb-3">
                    <label className="form-label">Remarks / Notes</label>
                    <textarea
                      name="remarks"
                      className="form-control"
                      rows={3}
                      value={form.remarks}
                      onChange={handleChange}
                      placeholder="Any additional notes about this offer..."
                    />
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    <FaSave className="me-1" />
                    {loading ? 'Saving...' : (isEdit ? 'Update Offer' : 'Save as Draft')}
                  </button>
                  <Link to="/offers" className="btn btn-outline-secondary">Cancel</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfferForm;
