import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaArrowLeft, FaSave } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getById, create, update } from '../../services/interviewService';
import { getAll as getCandidates } from '../../services/candidateService';
import { getAll as getJobs } from '../../services/jobService';
import { getActive as getEmployees } from '../../services/employeeService';

const initialForm = {
  candidate: { id: '' }, job: { id: '' }, interviewer: { id: '' },
  interviewDate: '', interviewType: 'PHONE', round: 1,
  status: 'SCHEDULED', feedback: '', rating: '', result: 'PENDING'
};

const InterviewForm = () => {
  const [form, setForm] = useState(initialForm);
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  useEffect(() => {
    getCandidates().then(r => setCandidates(r.data.data || []));
    getJobs().then(r => setJobs(r.data.data || []));
    getEmployees().then(r => setEmployees(r.data.data || []));
    if (isEdit) {
      getById(id).then(res => {
        const i = res.data.data;
        setForm({
          candidate: { id: i.candidate?.id || '' },
          job: { id: i.job?.id || '' },
          interviewer: { id: i.interviewer?.id || '' },
          interviewDate: i.interviewDate ? i.interviewDate.substring(0, 16) : '',
          interviewType: i.interviewType || 'PHONE',
          round: i.round || 1,
          status: i.status || 'SCHEDULED',
          feedback: i.feedback || '',
          rating: i.rating || '',
          result: i.result || 'PENDING'
        });
      }).catch(() => toast.error('Failed to load interview'));
    }
  }, [id]);

  const handleChange = e => {
    const { name, value } = e.target;
    if (name === 'candidateId') setForm({ ...form, candidate: { id: value } });
    else if (name === 'jobId') setForm({ ...form, job: { id: value } });
    else if (name === 'interviewerId') setForm({ ...form, interviewer: { id: value } });
    else setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.candidate.id || !form.job.id) { toast.error('Candidate and job are required'); return; }
    setLoading(true);
    try {
      const payload = {
        ...form,
        candidate: { id: Number(form.candidate.id) },
        job: { id: Number(form.job.id) },
        interviewer: form.interviewer.id ? { id: Number(form.interviewer.id) } : null,
        rating: form.rating ? Number(form.rating) : null
      };
      if (isEdit) { await update(id, payload); toast.success('Interview updated'); }
      else { await create(payload); toast.success('Interview scheduled! Email sent to candidate.'); }
      navigate('/interviews');
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title={isEdit ? 'Edit Interview' : 'Schedule Interview'} />
        <div className="ems-content">
          <div className="mb-3"><Link to="/interviews" className="btn btn-sm btn-outline-secondary"><FaArrowLeft className="me-1" /> Back</Link></div>
          <div className="page-card">
            <div className="page-card-header"><h5>{isEdit ? 'Edit Interview' : 'Schedule New Interview'}</h5></div>
            <div className="page-card-body">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Candidate *</label>
                    <select name="candidateId" className="form-select" value={form.candidate.id} onChange={handleChange} required>
                      <option value="">Select candidate</option>
                      {candidates.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName} - {c.email}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Job Position *</label>
                    <select name="jobId" className="form-select" value={form.job.id} onChange={handleChange} required>
                      <option value="">Select job</option>
                      {jobs.map(j => <option key={j.id} value={j.id}>{j.title} - {j.department}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Interviewer</label>
                    <select name="interviewerId" className="form-select" value={form.interviewer.id} onChange={handleChange}>
                      <option value="">Select interviewer</option>
                      {employees.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} ({e.designation})</option>)}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Interview Date & Time</label>
                    <input name="interviewDate" type="datetime-local" className="form-control" value={form.interviewDate} onChange={handleChange} />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Interview Type</label>
                    <select name="interviewType" className="form-select" value={form.interviewType} onChange={handleChange}>
                      {['PHONE','VIDEO','IN_PERSON','TECHNICAL','HR'].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Round</label>
                    <input name="round" type="number" className="form-control" value={form.round} onChange={handleChange} min="1" />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Status</label>
                    <select name="status" className="form-select" value={form.status} onChange={handleChange}>
                      {['SCHEDULED','COMPLETED','CANCELLED','RESCHEDULED'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  {isEdit && <>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Result</label>
                      <select name="result" className="form-select" value={form.result} onChange={handleChange}>
                        {['PENDING','PASS','FAIL','ON_HOLD'].map(r => <option key={r}>{r}</option>)}
                      </select>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Rating (1-10)</label>
                      <input name="rating" type="number" className="form-control" value={form.rating} onChange={handleChange} min="1" max="10" />
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label">Feedback</label>
                      <textarea name="feedback" className="form-control" rows={4} value={form.feedback} onChange={handleChange} placeholder="Interview feedback and notes..." />
                    </div>
                  </>}
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    <FaSave className="me-1" /> {loading ? 'Saving...' : (isEdit ? 'Update Interview' : 'Schedule Interview')}
                  </button>
                  <Link to="/interviews" className="btn btn-outline-secondary">Cancel</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewForm;
