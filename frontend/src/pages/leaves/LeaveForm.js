import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaArrowLeft, FaSave } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { apply } from '../../services/leaveService';
import { getActive } from '../../services/employeeService';

const LeaveForm = () => {
  const [form, setForm] = useState({
    employee: { id: '' }, leaveType: 'CASUAL',
    fromDate: '', toDate: '', reason: ''
  });
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getActive().then(r => setEmployees(r.data.data || []));
  }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    if (name === 'employeeId') setForm({ ...form, employee: { id: value } });
    else setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.employee.id || !form.fromDate || !form.toDate) {
      toast.error('Employee, from date and to date are required');
      return;
    }
    if (new Date(form.fromDate) > new Date(form.toDate)) {
      toast.error('From date cannot be after to date');
      return;
    }
    setLoading(true);
    try {
      await apply({ ...form, employee: { id: Number(form.employee.id) } });
      toast.success('Leave application submitted!');
      navigate('/leaves');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to apply'); }
    finally { setLoading(false); }
  };

  const totalDays = form.fromDate && form.toDate
    ? Math.max(0, Math.floor((new Date(form.toDate) - new Date(form.fromDate)) / (1000 * 60 * 60 * 24)) + 1)
    : 0;

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title="Apply for Leave" />
        <div className="ems-content">
          <div className="mb-3"><Link to="/leaves" className="btn btn-sm btn-outline-secondary"><FaArrowLeft className="me-1" /> Back</Link></div>
          <div className="page-card" style={{ maxWidth: 600 }}>
            <div className="page-card-header"><h5>Leave Application</h5></div>
            <div className="page-card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Employee *</label>
                  <select name="employeeId" className="form-select" value={form.employee.id} onChange={handleChange} required>
                    <option value="">Select employee</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} - {e.department}</option>)}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Leave Type</label>
                  <select name="leaveType" className="form-select" value={form.leaveType} onChange={handleChange}>
                    {['CASUAL','SICK','EARNED','MATERNITY','PATERNITY','UNPAID'].map(t =>
                      <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="row">
                  <div className="col-6 mb-3">
                    <label className="form-label">From Date *</label>
                    <input name="fromDate" type="date" className="form-control" value={form.fromDate} onChange={handleChange} required />
                  </div>
                  <div className="col-6 mb-3">
                    <label className="form-label">To Date *</label>
                    <input name="toDate" type="date" className="form-control" value={form.toDate} onChange={handleChange} required />
                  </div>
                </div>
                {totalDays > 0 && (
                  <div className="mb-3">
                    <div style={{ background: '#dbeafe', color: '#1d4ed8', padding: '8px 14px', borderRadius: 8, fontSize: '0.875rem', fontWeight: 500 }}>
                      Total Days: {totalDays} day{totalDays > 1 ? 's' : ''}
                    </div>
                  </div>
                )}
                <div className="mb-3">
                  <label className="form-label">Reason</label>
                  <textarea name="reason" className="form-control" rows={4} value={form.reason}
                    onChange={handleChange} placeholder="Reason for leave application..." />
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    <FaSave className="me-1" /> {loading ? 'Submitting...' : 'Submit Application'}
                  </button>
                  <Link to="/leaves" className="btn btn-outline-secondary">Cancel</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveForm;
