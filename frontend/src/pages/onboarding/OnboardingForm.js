import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaArrowLeft, FaSave } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getById, create, update } from '../../services/onboardingService';
import { getAll as getCandidates } from '../../services/candidateService';
import { getActive as getEmployees } from '../../services/employeeService';

const initialForm = {
  candidate: { id: '' }, employee: { id: '' },
  joiningDate: '', documentsSubmitted: false, laptopAssigned: false,
  emailCreated: false, idCardIssued: false, orientationCompleted: false,
  trainingCompleted: false, remarks: ''
};

const OnboardingForm = () => {
  const [form, setForm] = useState(initialForm);
  const [candidates, setCandidates] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  useEffect(() => {
    getCandidates({ status: 'SELECTED' }).then(r => setCandidates(r.data.data || []));
    getEmployees().then(r => setEmployees(r.data.data || []));
    if (isEdit) {
      getById(id).then(res => {
        const o = res.data.data;
        setForm({
          candidate: { id: o.candidate?.id || '' },
          employee: { id: o.employee?.id || '' },
          joiningDate: o.joiningDate || '',
          documentsSubmitted: o.documentsSubmitted || false,
          laptopAssigned: o.laptopAssigned || false,
          emailCreated: o.emailCreated || false,
          idCardIssued: o.idCardIssued || false,
          orientationCompleted: o.orientationCompleted || false,
          trainingCompleted: o.trainingCompleted || false,
          remarks: o.remarks || ''
        });
      }).catch(() => toast.error('Failed to load onboarding'));
    }
  }, [id]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    if (name === 'candidateId') setForm({ ...form, candidate: { id: value } });
    else if (name === 'employeeId') setForm({ ...form, employee: { id: value } });
    else setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.candidate.id) { toast.error('Candidate is required'); return; }
    setLoading(true);
    try {
      const payload = {
        ...form,
        candidate: { id: Number(form.candidate.id) },
        employee: form.employee.id ? { id: Number(form.employee.id) } : null
      };
      if (isEdit) { await update(id, payload); toast.success('Onboarding updated'); }
      else { await create(payload); toast.success('Onboarding record created'); }
      navigate('/onboarding');
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setLoading(false); }
  };

  const checkboxes = [
    { name: 'documentsSubmitted', label: 'Documents Submitted' },
    { name: 'laptopAssigned', label: 'Laptop Assigned' },
    { name: 'emailCreated', label: 'Email Account Created' },
    { name: 'idCardIssued', label: 'ID Card Issued' },
    { name: 'orientationCompleted', label: 'Orientation Completed' },
    { name: 'trainingCompleted', label: 'Training Completed' },
  ];

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title={isEdit ? 'Edit Onboarding' : 'New Onboarding'} />
        <div className="ems-content">
          <div className="mb-3"><Link to="/onboarding" className="btn btn-sm btn-outline-secondary"><FaArrowLeft className="me-1" /> Back</Link></div>
          <div className="page-card">
            <div className="page-card-header"><h5>{isEdit ? 'Update Onboarding' : 'Create Onboarding Record'}</h5></div>
            <div className="page-card-body">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Candidate *</label>
                    <select name="candidateId" className="form-select" value={form.candidate.id} onChange={handleChange} required>
                      <option value="">Select candidate</option>
                      {candidates.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                    </select>
                    <small className="text-muted">Showing selected/offered candidates</small>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Assigned Employee (HR Buddy)</label>
                    <select name="employeeId" className="form-select" value={form.employee.id} onChange={handleChange}>
                      <option value="">Select employee (optional)</option>
                      {employees.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} - {e.designation}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Joining Date</label>
                    <input name="joiningDate" type="date" className="form-control" value={form.joiningDate} onChange={handleChange} />
                  </div>
                </div>

                <div className="page-card mb-3" style={{ background: '#f8fafc' }}>
                  <div className="page-card-header"><h5 style={{ fontSize: '0.85rem' }}>Onboarding Checklist</h5></div>
                  <div className="page-card-body">
                    <div className="row">
                      {checkboxes.map(cb => (
                        <div key={cb.name} className="col-md-4 mb-3">
                          <div className="form-check" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <input
                              type="checkbox" className="form-check-input"
                              id={cb.name} name={cb.name}
                              checked={form[cb.name]} onChange={handleChange}
                              style={{ width: 18, height: 18, cursor: 'pointer' }}
                            />
                            <label className="form-check-label" htmlFor={cb.name} style={{ cursor: 'pointer', fontWeight: 500 }}>
                              {cb.label}
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Remarks</label>
                  <textarea name="remarks" className="form-control" rows={3} value={form.remarks} onChange={handleChange} placeholder="Additional notes..." />
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    <FaSave className="me-1" /> {loading ? 'Saving...' : (isEdit ? 'Update' : 'Create Record')}
                  </button>
                  <Link to="/onboarding" className="btn btn-outline-secondary">Cancel</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingForm;
