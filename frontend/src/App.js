import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EmployeeList from './pages/employees/EmployeeList';
import EmployeeForm from './pages/employees/EmployeeForm';
import JobList from './pages/recruitment/JobList';
import JobForm from './pages/recruitment/JobForm';
import CandidateList from './pages/recruitment/CandidateList';
import CandidateForm from './pages/recruitment/CandidateForm';
import InterviewList from './pages/interviews/InterviewList';
import InterviewForm from './pages/interviews/InterviewForm';
import OnboardingList from './pages/onboarding/OnboardingList';
import OnboardingForm from './pages/onboarding/OnboardingForm';
import AttendanceList from './pages/attendance/AttendanceList';
import LeaveList from './pages/leaves/LeaveList';
import LeaveForm from './pages/leaves/LeaveForm';
import OfferList from './pages/offers/OfferList';
import OfferForm from './pages/offers/OfferForm';

const ADMIN          = ['ADMIN'];
const ADMIN_HR       = ['ADMIN', 'HR'];
const ADMIN_REC      = ['ADMIN', 'RECRUITER'];
const ADMIN_HR_INT   = ['ADMIN', 'HR', 'INTERVIEWER'];
const ADMIN_OFFER    = ['ADMIN', 'OFFER_MANAGER'];
const ADMIN_REC_OFFER= ['ADMIN', 'RECRUITER', 'OFFER_MANAGER'];

function App() {
  return (
    <AuthProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Dashboard — all roles */}
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

          {/* HR Management — ADMIN + HR */}
          <Route path="/employees"        element={<PrivateRoute roles={ADMIN_HR}><EmployeeList /></PrivateRoute>} />
          <Route path="/employees/new"    element={<PrivateRoute roles={ADMIN_HR}><EmployeeForm /></PrivateRoute>} />
          <Route path="/employees/edit/:id" element={<PrivateRoute roles={ADMIN_HR}><EmployeeForm /></PrivateRoute>} />
          <Route path="/attendance"       element={<PrivateRoute roles={ADMIN_HR}><AttendanceList /></PrivateRoute>} />
          <Route path="/leaves"           element={<PrivateRoute roles={ADMIN_HR}><LeaveList /></PrivateRoute>} />
          <Route path="/leaves/new"       element={<PrivateRoute roles={ADMIN_HR}><LeaveForm /></PrivateRoute>} />

          {/* Recruitment — ADMIN + RECRUITER */}
          <Route path="/jobs"             element={<PrivateRoute roles={ADMIN_REC}><JobList /></PrivateRoute>} />
          <Route path="/jobs/new"         element={<PrivateRoute roles={ADMIN_REC}><JobForm /></PrivateRoute>} />
          <Route path="/jobs/edit/:id"    element={<PrivateRoute roles={ADMIN_REC}><JobForm /></PrivateRoute>} />

          {/* Candidates — ADMIN + RECRUITER + OFFER_MANAGER (view) */}
          <Route path="/candidates"       element={<PrivateRoute roles={ADMIN_REC_OFFER}><CandidateList /></PrivateRoute>} />
          <Route path="/candidates/new"   element={<PrivateRoute roles={ADMIN_REC}><CandidateForm /></PrivateRoute>} />
          <Route path="/candidates/edit/:id" element={<PrivateRoute roles={ADMIN_REC}><CandidateForm /></PrivateRoute>} />

          {/* Interviews — ADMIN + HR (schedule) + INTERVIEWER (feedback) */}
          <Route path="/interviews"       element={<PrivateRoute roles={ADMIN_HR_INT}><InterviewList /></PrivateRoute>} />
          <Route path="/interviews/new"   element={<PrivateRoute roles={ADMIN_HR}><InterviewForm /></PrivateRoute>} />
          <Route path="/interviews/edit/:id" element={<PrivateRoute roles={ADMIN_HR_INT}><InterviewForm /></PrivateRoute>} />

          {/* Onboarding — ADMIN + HR */}
          <Route path="/onboarding"       element={<PrivateRoute roles={ADMIN_HR}><OnboardingList /></PrivateRoute>} />
          <Route path="/onboarding/new"   element={<PrivateRoute roles={ADMIN_HR}><OnboardingForm /></PrivateRoute>} />
          <Route path="/onboarding/edit/:id" element={<PrivateRoute roles={ADMIN_HR}><OnboardingForm /></PrivateRoute>} />

          {/* Offers — ADMIN + OFFER_MANAGER */}
          <Route path="/offers"           element={<PrivateRoute roles={ADMIN_OFFER}><OfferList /></PrivateRoute>} />
          <Route path="/offers/new"       element={<PrivateRoute roles={ADMIN_OFFER}><OfferForm /></PrivateRoute>} />
          <Route path="/offers/edit/:id"  element={<PrivateRoute roles={ADMIN_OFFER}><OfferForm /></PrivateRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
