import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaArrowLeft, FaSave } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getById, create, update } from '../../services/jobService';

const initialForm = {
  title: '', description: '', department: '', location: '',
  jobType: 'FULL_TIME', experienceRequired: '', salaryRange: '',
  skillsRequired: '', openings: 1, status: 'OPEN',
  postedDate: '', closingDate: ''
};

const JobForm = () => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  useEffect(() => {
    if (isEdit) {
      getById(id).then(res => {
        const j = res.data.data;
        setForm({ ...initialForm, ...j });
      }).catch(() => toast.error('Failed to load job'));
    }
  }, [id]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) { toast.error('Job title is required'); return; }
    setLoading(true);
    try {
      if (isEdit) { await update(id, form); toast.success('Job updated'); }
      else { await create(form); toast.success('Job posted successfully'); }
      navigate('/jobs');
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title={isEdit ? 'Edit Job' : 'Post New Job'} />
        <div className="ems-content">
          <div className="mb-3">
            <Link to="/jobs" className="btn btn-sm btn-outline-secondary"><FaArrowLeft className="me-1" /> Back</Link>
          </div>
          <div className="page-card">
            <div className="page-card-header"><h5>{isEdit ? 'Edit Job Posting' : 'Create Job Posting'}</h5></div>
            <div className="page-card-body">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-8 mb-3">
                    <label className="form-label">Job Title *</label>
                    <input name="title" className="form-control" value={form.title} onChange={handleChange} required placeholder="e.g. Senior Java Developer" />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Department</label>
                    <select name="department" className="form-select" value={form.department} onChange={handleChange}>
                      <option value="">Select department</option>
                      {['Engineering','HR','Finance','Marketing','Operations','Sales'].map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Location</label>
                    <input name="location" className="form-control" value={form.location} onChange={handleChange} placeholder="City / Remote" />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Job Type</label>
                    <select name="jobType" className="form-select" value={form.jobType} onChange={handleChange}>
                      <option value="FULL_TIME">Full Time</option>
                      <option value="PART_TIME">Part Time</option>
                      <option value="CONTRACT">Contract</option>
                      <option value="INTERNSHIP">Internship</option>
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Status</label>
                    <select name="status" className="form-select" value={form.status} onChange={handleChange}>
                      <option value="OPEN">Open</option>
                      <option value="ON_HOLD">On Hold</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Experience Required (years)</label>
                    <input name="experienceRequired" type="number" className="form-control" value={form.experienceRequired} onChange={handleChange} min="0" />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Salary Range</label>
                    <input name="salaryRange" className="form-control" value={form.salaryRange} onChange={handleChange} placeholder="e.g. 8-12 LPA" />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Number of Openings</label>
                    <input name="openings" type="number" className="form-control" value={form.openings} onChange={handleChange} min="1" />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Closing Date</label>
                    <input name="closingDate" type="date" className="form-control" value={form.closingDate} onChange={handleChange} />
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label">Skills Required</label>
                    <input name="skillsRequired" className="form-control" value={form.skillsRequired} onChange={handleChange} placeholder="Java, Spring Boot, MySQL, React.js" />
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label">Job Description</label>
                    <textarea name="description" className="form-control" rows={5} value={form.description} onChange={handleChange} placeholder="Describe the role, responsibilities, and requirements..." />
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    <FaSave className="me-1" /> {loading ? 'Saving...' : (isEdit ? 'Update Job' : 'Post Job')}
                  </button>
                  <Link to="/jobs" className="btn btn-outline-secondary">Cancel</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobForm;
