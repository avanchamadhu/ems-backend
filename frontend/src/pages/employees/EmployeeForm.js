import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaArrowLeft, FaSave } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getById, create, update } from '../../services/employeeService';

const initialForm = {
  firstName: '', lastName: '', email: '', phone: '', department: '',
  designation: '', salary: '', joinDate: '', address: '', status: 'ACTIVE'
};

const EmployeeForm = () => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  useEffect(() => {
    if (isEdit) {
      getById(id).then(res => {
        const e = res.data.data;
        setForm({
          firstName: e.firstName || '', lastName: e.lastName || '',
          email: e.email || '', phone: e.phone || '',
          department: e.department || '', designation: e.designation || '',
          salary: e.salary || '', joinDate: e.joinDate || '',
          address: e.address || '', status: e.status || 'ACTIVE'
        });
      }).catch(() => toast.error('Failed to load employee'));
    }
  }, [id]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.email) {
      toast.error('First name, last name and email are required');
      return;
    }
    setLoading(true);
    try {
      if (isEdit) {
        await update(id, form);
        toast.success('Employee updated successfully');
      } else {
        await create(form);
        toast.success('Employee created successfully');
      }
      navigate('/employees');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally { setLoading(false); }
  };

  const departments = ['Engineering', 'HR', 'Finance', 'Marketing', 'Operations', 'Sales', 'Legal'];

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title={isEdit ? 'Edit Employee' : 'Add New Employee'} />
        <div className="ems-content">
          <div className="mb-3">
            <Link to="/employees" className="btn btn-sm btn-outline-secondary">
              <FaArrowLeft className="me-1" /> Back to Employees
            </Link>
          </div>

          <div className="page-card">
            <div className="page-card-header">
              <h5>{isEdit ? 'Edit Employee' : 'Add New Employee'}</h5>
            </div>
            <div className="page-card-body">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">First Name <span className="text-danger">*</span></label>
                    <input name="firstName" className="form-control" value={form.firstName}
                      onChange={handleChange} placeholder="First name" required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Last Name <span className="text-danger">*</span></label>
                    <input name="lastName" className="form-control" value={form.lastName}
                      onChange={handleChange} placeholder="Last name" required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Email <span className="text-danger">*</span></label>
                    <input name="email" type="email" className="form-control" value={form.email}
                      onChange={handleChange} placeholder="Email address" required />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Phone</label>
                    <input name="phone" className="form-control" value={form.phone}
                      onChange={handleChange} placeholder="Phone number" />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Department</label>
                    <select name="department" className="form-select" value={form.department} onChange={handleChange}>
                      <option value="">Select department</option>
                      {departments.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Designation</label>
                    <input name="designation" className="form-control" value={form.designation}
                      onChange={handleChange} placeholder="Job title / designation" />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Salary (₹)</label>
                    <input name="salary" type="number" className="form-control" value={form.salary}
                      onChange={handleChange} placeholder="Monthly salary" />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Join Date</label>
                    <input name="joinDate" type="date" className="form-control" value={form.joinDate}
                      onChange={handleChange} />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Status</label>
                    <select name="status" className="form-select" value={form.status} onChange={handleChange}>
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                      <option value="TERMINATED">Terminated</option>
                    </select>
                  </div>
                  <div className="col-12 mb-3">
                    <label className="form-label">Address</label>
                    <textarea name="address" className="form-control" rows={3} value={form.address}
                      onChange={handleChange} placeholder="Full address" />
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    <FaSave className="me-1" /> {loading ? 'Saving...' : (isEdit ? 'Update Employee' : 'Create Employee')}
                  </button>
                  <Link to="/employees" className="btn btn-outline-secondary">Cancel</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeForm;
