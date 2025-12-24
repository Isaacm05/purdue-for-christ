import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ScrollToTop } from './components/ScrollToTop';

// Pages
import { HomePage } from './pages/HomePage';
import { MinistriesPage } from './pages/MinistriesPage';
import { AboutPage } from './pages/AboutPage';
import { EventsPage } from './pages/EventsPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { ParentsPage } from './pages/ParentsPage';
import { JoinPage } from './pages/JoinPage';
import { ContactPage } from './pages/ContactPage';
import { InterestFormPage } from './pages/InterestFormPage';
import { SubmitMinistryPage } from './pages/SubmitMinistryPage';
import { SubmitEventPage } from './pages/SubmitEventPage';
import { StatementOfFaithPage } from './pages/StatementOfFaithPage';
import { FreeBiblePage } from './pages/FreeBiblePage';
import { AmbassadorApplicationPage } from './pages/AmbassadorApplicationPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { BibleRequestsPage } from './pages/admin/BibleRequestsPage';
import { ContactMessagesPage } from './pages/admin/ContactMessagesPage';
import { AmbassadorApplicationsPage } from './pages/admin/AmbassadorApplicationsPage';
import { BibleInventoryPage } from './pages/admin/BibleInventoryPage';
import { ManageAdminsPage } from './pages/admin/ManageAdminsPage';
import { MinistrySubmissionsPage } from './pages/admin/MinistrySubmissionsPage';
import { ManageMinistriesPage } from './pages/admin/ManageMinistriesPage';
import { EventsManagementPage } from './pages/admin/EventsManagementPage';
import { EmailTemplatesPage } from './pages/admin/EmailTemplatesPage';
import { ResourcesManagementPage } from './pages/admin/ResourcesManagementPage';
import { ProtectedRoute } from './components/admin/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Main Pages */}
        <Route path="/" element={<HomePage />} />
        <Route path="/ministries" element={<MinistriesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/about/statement-of-faith" element={<StatementOfFaithPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/free-bible" element={<FreeBiblePage />} />
        <Route path="/parents" element={<ParentsPage />} />
        <Route path="/join" element={<JoinPage />} />
        <Route path="/contact" element={<ContactPage />} />
        
        {/* Forms */}
        <Route path="/interest-form" element={<InterestFormPage />} />
        <Route path="/submit-ministry" element={<SubmitMinistryPage />} />
        <Route path="/submit-church" element={<SubmitMinistryPage />} /> {/* Reuse for churches */}
        <Route path="/submit-event" element={<SubmitEventPage />} />
        <Route path="/be-an-ambassador" element={<AmbassadorApplicationPage />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>} />
        <Route path="/admin/bible-requests" element={<ProtectedRoute><BibleRequestsPage /></ProtectedRoute>} />
        <Route path="/admin/contact" element={<ProtectedRoute><ContactMessagesPage /></ProtectedRoute>} />
        <Route path="/admin/ambassadors" element={<ProtectedRoute><AmbassadorApplicationsPage /></ProtectedRoute>} />
        <Route path="/admin/inventory" element={<ProtectedRoute><BibleInventoryPage /></ProtectedRoute>} />
        <Route path="/admin/admins" element={<ProtectedRoute><ManageAdminsPage /></ProtectedRoute>} />
        <Route path="/admin/ministry-submissions" element={<ProtectedRoute><MinistrySubmissionsPage /></ProtectedRoute>} />
        <Route path="/admin/ministries" element={<ProtectedRoute><ManageMinistriesPage /></ProtectedRoute>} />
        <Route path="/admin/events" element={<ProtectedRoute><EventsManagementPage /></ProtectedRoute>} />
        <Route path="/admin/email-templates" element={<ProtectedRoute><EmailTemplatesPage /></ProtectedRoute>} />
        <Route path="/admin/resources" element={<ProtectedRoute><ResourcesManagementPage /></ProtectedRoute>} />

        {/* Fallback - redirect to home */}
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
