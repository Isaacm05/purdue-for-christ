import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ScrollToTop } from './components/ScrollToTop';

// Pages
import { HomePage } from './pages/HomePage';
import { MinistriesPage as PublicMinistriesPage } from './pages/MinistriesPage';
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
import { MinistriesPage } from './pages/admin/MinistriesPage';
import { EventsManagementPage } from './pages/admin/EventsManagementPage';
import { EmailTemplatesPage } from './pages/admin/EmailTemplatesPage';
import { ResourcesManagementPage } from './pages/admin/ResourcesManagementPage';
import { ChangePasswordPage } from './pages/admin/ChangePasswordPage';
import { AcceptInvitePage } from './pages/admin/AcceptInvitePage';
import { ProtectedRoute } from './components/admin/ProtectedRoute';
import { ParentReferralsPage } from './pages/admin/ParentReferralsPage';
import { NotificationSettingsPage } from './pages/admin/NotificationSettingsPage';

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Main Pages */}
        <Route path="/" element={<HomePage />} />
        <Route path="/ministries" element={<PublicMinistriesPage />} />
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
        <Route path="/admin/change-password" element={<ChangePasswordPage />} />
        <Route path="/admin/accept-invite" element={<AcceptInvitePage />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>} />
        <Route path="/admin/bible-requests" element={<ProtectedRoute><BibleRequestsPage /></ProtectedRoute>} />
        <Route path="/admin/contact" element={<ProtectedRoute><ContactMessagesPage /></ProtectedRoute>} />
        <Route path="/admin/ambassadors" element={<ProtectedRoute><AmbassadorApplicationsPage /></ProtectedRoute>} />
        <Route path="/admin/inventory" element={<ProtectedRoute><BibleInventoryPage /></ProtectedRoute>} />
        <Route path="/admin/admins" element={<ProtectedRoute><ManageAdminsPage /></ProtectedRoute>} />
        <Route path="/admin/ministries" element={<ProtectedRoute><MinistriesPage /></ProtectedRoute>} />
        <Route path="/admin/events" element={<ProtectedRoute><EventsManagementPage /></ProtectedRoute>} />
        <Route path="/admin/email-templates" element={<ProtectedRoute><EmailTemplatesPage /></ProtectedRoute>} />
        <Route path="/admin/resources" element={<ProtectedRoute><ResourcesManagementPage /></ProtectedRoute>} />
        <Route path="/admin/parents" element={<ProtectedRoute><ParentReferralsPage /></ProtectedRoute>} />
        <Route path="/admin/notifications" element={<ProtectedRoute><NotificationSettingsPage /></ProtectedRoute>} />

        {/* Fallback - redirect to home */}
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
