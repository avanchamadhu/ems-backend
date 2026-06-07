import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaArrowLeft, FaSave, FaUpload } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getById, create, update } from '../../services/candidateService';
import { getAll as getJobs } from '../../services/jobService';

const initialForm = {
  firstName: '', lastName: '', email: '', phone: '',
  experience: '', currentCompany: '', currentCtc: '',
  expectedCtc: '', noticePeriod: '', skills: '',
  status: 'APPLIED', job: { id: '' }
};

const CandidateForm = () => {
  const [form, setForm] = useState(initialForm);
  const [resumeFile, setResumeFile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  useEffect(() => {
    getJobs({ status: 'OPEN' }).then(res => setJobs(res.data.data || []));
    if (isEdit) {
      getById(id).then(res => {
        const c = res.data.data;
        setForm({
          firstName: c.firstName || '', lastName: c.lastName || '',
          email: c.email || '', phone: c.phone || '',
          experience: c.experience || '', currentCompany: c.currentCompany || '',
          currentCtc: c.currentCtc || '', expectedCtc: c.expectedCtc || '',
          noticePeriod: c.noticePeriod || '', skills: c.skills || '',
          status: c.status || 'APPLIED',
          job: { id: c.job?.id || '' }
        });
      }).catch(() => toast.error('Failed to load candidate'));
    }
  }, [id]);

  const handleChange = e => {
    const { name, value } = e.target;
    if (name === 'jobId') setForm({ ...form, job: { id: value } });
    else setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.email) { toast.error('First name and email are required'); return; }
    setLoading(true);
    try {
      const payload = { ...form, job: form.job?.id ? { id: Number(form.job.id) } : null };
      if (isEdit) { await update(id, payload, resumeFile); toast.success('Candidate updated'); }
      else { await create(payload, resumeFile); toast.success('Candidate added'); }
      navigate('/candidates');
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setLoading(false); }
  };

  const statuses = ['APPLIED','SHORTLISTED','INTERVIEW_SCHEDULED','SELECTED','REJECTED','OFFERED','JOINED'];

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title={isEdit ? 'Edit Candidate' : 'Add Candidate'} />
        <div className="ems-content">
          <div className="mb-3">
            <Link to="/candidates" className="btn btn-sm btn-outline-secondary"><FaArrowLeft className="me-1" /> Back</Link>
          </div>
          <div className="page-card">
            <div className="page-card-header"><h5>{isEdit ? 'Edit Candidate' : 'Add New Candidate'}</h5></div>
            <div className="page-card-body">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">First Name *</label>
                    <input name="firstName" className="form-control" value={form.firstName} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Last Name *</label>
                    <input name="lastName" className="form-control" value={form.lastName} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Email *</label>
                    <input name="email" type="email" className="form-control" value={form.email} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Phone</label>
                    <input name="phone" className="form-control" value={form.phone} onChange={handleChange} />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Applying For</label>
                    <select name="jobId" className="form-select" value={form.job?.id || ''} onChange={handleChange}>
                      <option value="">Select job (optional)</option>
                      {jobs.map(j => <option key={j.id} value={j.id}>{j.title} - {j.department}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Status</label>
                    <select name="status" className="form-select" value={form.status} onChange={handleChange}>
                      {statuses.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="col-md-3 mb-3">
                    <label className="form-label">Experience (years)</label>
                    <input name="experience" type="number" className="form-control" value={form.experience} onChange={handleChange} min="0" />
                  </div>
                  <div className="col-md-3 mb-3">
                    <label className="form-label">Notice Period (days)</label>
                    <input name="noticePeriod" type="number" className="form-control" value={form.noticePeriod} onChange={handleChange} min="0" />
                  </div>
                  <div className="col-md-3 mb-3">
                    <label className="form-label">Current CTC (₹)</label>
                    <input name="currentCtc" type="number" className="form-control" value={form.currentCtc} onChange={handleChange} />
                  </div>
                  <div className="col-md-3 mb-3">
                    <label className="form-label">Expected CTC (₹)</label>
                    <input name="expectedCtc" type="number" className="form-control" value={form.expectedCtc} onChange={handleChange} />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Current Company</label>
                    <input name="currentCompany" className="form-control" value={form.currentCompany} onChange={handleChange} />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Skills</label>
                    <input name="skills" className="form-control" value={form.skills} onChange={handleChange} placeholder="Java, React, SQL..." />
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label"><FaUpload className="me-1" /> Upload Resume (PDF/DOC, max 10MB)</label>
                    <input type="file" className="form-control"
                      accept=".pdf,.doc,.docx"
                      onChange={e => setResumeFile(e.target.files[0])} />
                    {resumeFile && <small className="text-success mt-1 d-block">Selected: {resumeFile.name}</small>}
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    <FaSave className="me-1" /> {loading ? 'Saving...' : (isEdit ? 'Update Candidate' : 'Add Candidate')}
                  </button>
                  <Link to="/candidates" className="btn btn-outline-secondary">Cancel</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateForm;
