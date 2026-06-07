import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaBan } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getAll, remove, closeJob } from '../../services/jobService';

const STATUS_STYLE = {
  OPEN:    'badge-open',
  CLOSED:  'badge-closed',
  ON_HOLD: 'badge-pending',
};

const JobList = () => {
  const [jobs,       setJobs]       = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [status,     setStatus]     = useState('');
  const [department, setDepartment] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAll({
        search:     search     || undefined,
        status:     status     || undefined,
        department: department || undefined,
      });
      setJobs(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [search, status, department]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      await remove(id);
      toast.success('Job deleted');
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleClose = async (id) => {
    try {
      await closeJob(id);
      toast.success('Job closed');
      fetchJobs();
    } catch (err) {
      toast.error('Failed to close job');
    }
  };

  const DEPARTMENTS = ['Engineering', 'HR', 'Finance', 'Marketing', 'Operations'];

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title="Job Postings" />
        <div className="ems-content">
          <div className="page-card">
            <div className="page-card-header">
              <h5>Job Postings ({jobs.length})</h5>
              <div className="d-flex gap-2 flex-wrap">
                <div className="search-wrapper">
                  <FaSearch className="search-icon" />
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Search jobs..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && fetchJobs()}
                  />
                </div>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 120 }}
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="OPEN">OPEN</option>
                  <option value="CLOSED">CLOSED</option>
                  <option value="ON_HOLD">ON HOLD</option>
                </select>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 150 }}
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                >
                  <option value="">All Departments</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <button className="btn btn-sm btn-outline-secondary" onClick={fetchJobs}>
                  Filter
                </button>
                <Link to="/jobs/new" className="btn btn-sm btn-primary">
                  <FaPlus /> Post Job
                </Link>
              </div>
            </div>

            {loading ? (
              <div className="loading-wrapper">
                <div className="spinner-border text-primary" />
              </div>
            ) : jobs.length === 0 ? (
              <div className="empty-state">
                No jobs found.
                <br />
                <Link to="/jobs/new" className="btn btn-primary btn-sm mt-3">
                  Post First Job
                </Link>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="ems-table">
                  <thead>
                    <tr>
                      <th>Title</th><th>Department</th><th>Location</th><th>Type</th>
                      <th>Experience</th><th>Salary Range</th><th>Openings</th>
                      <th>Closing Date</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map(job => (
                      <tr key={job.id}>
                        <td style={{ fontWeight: 500, maxWidth: 200 }}>{job.title}</td>
                        <td>{job.department}</td>
                        <td>{job.location}</td>
                        <td>
                          <span style={{ fontSize: '0.75rem' }}>
                            {job.jobType?.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td>
                          {job.experienceRequired != null
                            ? `${job.experienceRequired} yr${job.experienceRequired !== 1 ? 's' : ''}`
                            : '-'}
                        </td>
                        <td>{job.salaryRange}</td>
                        <td style={{ textAlign: 'center' }}>{job.openings}</td>
                        <td>{job.closingDate}</td>
                        <td>
                          <span className={`status-badge ${STATUS_STYLE[job.status] || ''}`}>
                            {job.status}
                          </span>
                        </td>
                        <td>
                          <Link
                            to={`/jobs/edit/${job.id}`}
                            className="btn btn-sm btn-outline-primary btn-icon me-1"
                          >
                            <FaEdit />
                          </Link>
                          {job.status === 'OPEN' && (
                            <button
                              className="btn btn-sm btn-outline-warning btn-icon me-1"
                              title="Close Job"
                              onClick={() => handleClose(job.id)}
                            >
                              <FaBan />
                            </button>
                          )}
                          <button
                            className="btn btn-sm btn-outline-danger btn-icon"
                            onClick={() => handleDelete(job.id)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobList;
