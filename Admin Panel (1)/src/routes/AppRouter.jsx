import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProviders } from '../contexts/AppProviders';
import { ProtectedRoute } from '../components/ProtectedRoute';
import MainLayout from '../layouts/main-layout/MainLayout';
import ModuleLayout from '../layouts/module-layout/ModuleLayout';
import { MODULE_SIDEBARS } from '../config/sidebarConfig';
import SignIn from '../features/auth/sign-in/SignIn';
import ForgotPassword from '../features/auth/forgot-password/ForgotPassword';
import ResetPassword from '../features/auth/reset-password/ResetPassword';
import Dashboard from '../features/dashboard/Dashboard';

import StudentsList from '../features/students/StudentsList';
import StudentsPending from '../features/students/StudentsPending';
import StudentsSuspended from '../features/students/StudentsSuspended';
import StudentsInquiries from '../features/students/StudentsInquiries';
import StudentsBookings from '../features/students/StudentsBookings';
import StudentsSaved from '../features/students/StudentsSaved';

import LandlordsList from '../features/landlords/LandlordsList';
import LandlordsVerification from '../features/landlords/LandlordsVerification';
import LandlordsVerified from '../features/landlords/LandlordsVerified';
import LandlordsRejected from '../features/landlords/LandlordsRejected';
import LandlordsDocuments from '../features/landlords/LandlordsDocuments';

import PropertiesList from '../features/properties/PropertiesList';
import PropertiesPending from '../features/properties/PropertiesPending';
import PropertiesActive from '../features/properties/PropertiesActive';
import PropertiesRejected from '../features/properties/PropertiesRejected';
import PropertiesArchived from '../features/properties/PropertiesArchived';
import PropertiesFeatured from '../features/properties/PropertiesFeatured';
import PropertiesReported from '../features/properties/PropertiesReported';
import PropertiesReportReview from '../features/properties/PropertiesReportReview';

import ComplaintsAll from '../features/complaints/ComplaintsAll';
import ComplaintsPending from '../features/complaints/ComplaintsPending';
import ComplaintsUnderReview from '../features/complaints/ComplaintsUnderReview';
import ComplaintsAwaiting from '../features/complaints/ComplaintsAwaiting';
import ComplaintsResolved from '../features/complaints/ComplaintsResolved';
import ComplaintsRejected from '../features/complaints/ComplaintsRejected';

import ReviewsAll from '../features/reviews/ReviewsAll';
import ReviewsPending from '../features/reviews/ReviewsPending';
import ReviewsApproved from '../features/reviews/ReviewsApproved';
import ReviewsRejected from '../features/reviews/ReviewsRejected';
import ReviewsFlagged from '../features/reviews/ReviewsFlagged';

import JobsList from '../features/jobs/JobsList';
import JobsActive from '../features/jobs/JobsActive';
import JobsExpired from '../features/jobs/JobsExpired';
import JobsApplications from '../features/jobs/JobsApplications';
import JobsCreate from '../features/jobs/JobsCreate';
import JobsEdit from '../features/jobs/JobsEdit';

import OpportunitiesList from '../features/opportunities/OpportunitiesList';
import OpportunitiesActive from '../features/opportunities/OpportunitiesActive';
import OpportunitiesDraft from '../features/opportunities/OpportunitiesDraft';
import OpportunitiesCreate from '../features/opportunities/OpportunitiesCreate';
import OpportunitiesEdit from '../features/opportunities/OpportunitiesEdit';

import BlogsList from '../features/blogs/BlogsList';
import BlogsActive from '../features/blogs/BlogsActive';
import BlogsDraft from '../features/blogs/BlogsDraft';
import BlogsFeatured from '../features/blogs/BlogsFeatured';
import BlogsCreate from '../features/blogs/BlogsCreate';
import BlogsEdit from '../features/blogs/BlogsEdit';

import CouponsList from '../features/coupons/CouponsList';
import CouponsActive from '../features/coupons/CouponsActive';
import CouponsExpired from '../features/coupons/CouponsExpired';
import CouponsCreate from '../features/coupons/CouponsCreate';
import CouponsEdit from '../features/coupons/CouponsEdit';

import Referrals from '../features/referrals/Referrals';
import LedgerTablePage from '../features/ledger/LedgerTablePage';

import CitiesReferencePage from '../features/reference/CitiesReferencePage';
import AreasReferencePage from '../features/reference/AreasReferencePage';
import UniversitiesReferencePage from '../features/reference/UniversitiesReferencePage';
import TestimonialsReferencePage from '../features/reference/TestimonialsReferencePage';

import { SettingsAccount } from '../features/settings/SettingsPages';
import MessagesInbox from '../features/messages/MessagesInbox';
import SeoPagesList from '../features/seo/SeoPagesList';
import SeoPagesCreate from '../features/seo/SeoPagesCreate';
import SeoPagesEdit from '../features/seo/SeoPagesEdit';

import SiteInquiriesAll from '../features/site-inquiries/SiteInquiriesAll';
import SiteInquiriesNew from '../features/site-inquiries/SiteInquiriesNew';
import SiteInquiriesRead from '../features/site-inquiries/SiteInquiriesRead';
import SiteInquiriesArchived from '../features/site-inquiries/SiteInquiriesArchived';
import SiteInquiriesContact from '../features/site-inquiries/SiteInquiriesContact';
import SiteInquiriesApplications from '../features/site-inquiries/SiteInquiriesApplications';

export default function AppRouter() {
  return (
    <AppProviders>
        <BrowserRouter>
          <Routes>
            <Route path="/signin" element={<SignIn />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="messages" element={<MessagesInbox />} />
              <Route path="referrals" element={<Referrals />} />
              <Route path="ledger" element={<LedgerTablePage />} />

              <Route path="settings" element={<SettingsAccount />} />

              <Route path="students" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.students} />}>
                <Route index element={<StudentsList />} />
                <Route path="pending" element={<StudentsPending />} />
                <Route path="suspended" element={<StudentsSuspended />} />
                <Route path="inquiries" element={<StudentsInquiries />} />
                <Route path="bookings" element={<StudentsBookings />} />
                <Route path="saved" element={<StudentsSaved />} />
              </Route>

              <Route path="landlords" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.landlords} />}>
                <Route index element={<LandlordsList />} />
                <Route path="verification" element={<LandlordsVerification />} />
                <Route path="verified" element={<LandlordsVerified />} />
                <Route path="rejected" element={<LandlordsRejected />} />
                <Route path="documents" element={<LandlordsDocuments />} />
              </Route>

              <Route path="properties" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.properties} />}>
                <Route index element={<PropertiesList />} />
                <Route path="pending" element={<PropertiesPending />} />
                <Route path="active" element={<PropertiesActive />} />
                <Route path="rejected" element={<PropertiesRejected />} />
                <Route path="archived" element={<PropertiesArchived />} />
                <Route path="featured" element={<PropertiesFeatured />} />
                <Route path="report-review" element={<PropertiesReportReview />} />
                <Route path="reported" element={<PropertiesReported />} />
                <Route path="reviews" element={<ReviewsAll />} />
                <Route path="reviews/pending" element={<ReviewsPending />} />
                <Route path="reviews/approved" element={<ReviewsApproved />} />
                <Route path="reviews/rejected" element={<ReviewsRejected />} />
                <Route path="reviews/flagged" element={<ReviewsFlagged />} />
              </Route>

              <Route path="complaints" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.complaints} />}>
                <Route index element={<ComplaintsAll />} />
                <Route path="pending" element={<ComplaintsPending />} />
                <Route path="under-review" element={<ComplaintsUnderReview />} />
                <Route path="awaiting" element={<ComplaintsAwaiting />} />
                <Route path="resolved" element={<ComplaintsResolved />} />
                <Route path="rejected" element={<ComplaintsRejected />} />
              </Route>

              <Route path="reviews" element={<Navigate to="/properties/reviews" replace />} />
              <Route path="reviews/pending" element={<Navigate to="/properties/reviews/pending" replace />} />
              <Route path="reviews/approved" element={<Navigate to="/properties/reviews/approved" replace />} />
              <Route path="reviews/rejected" element={<Navigate to="/properties/reviews/rejected" replace />} />
              <Route path="reviews/flagged" element={<Navigate to="/properties/reviews/flagged" replace />} />

              <Route path="jobs" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.jobs} />}>
                <Route index element={<JobsList />} />
                <Route path="active" element={<JobsActive />} />
                <Route path="expired" element={<JobsExpired />} />
                <Route path="applications" element={<JobsApplications />} />
                <Route path="create" element={<JobsCreate />} />
                <Route path=":id/edit" element={<JobsEdit />} />
              </Route>

              <Route path="opportunities" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.opportunities} />}>
                <Route index element={<OpportunitiesList />} />
                <Route path="active" element={<OpportunitiesActive />} />
                <Route path="draft" element={<OpportunitiesDraft />} />
                <Route path="create" element={<OpportunitiesCreate />} />
                <Route path=":id/edit" element={<OpportunitiesEdit />} />
              </Route>

              <Route path="blogs" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.blogs} />}>
                <Route index element={<BlogsList />} />
                <Route path="active" element={<BlogsActive />} />
                <Route path="featured" element={<BlogsFeatured />} />
                <Route path="draft" element={<BlogsDraft />} />
                <Route path="create" element={<BlogsCreate />} />
                <Route path=":id/edit" element={<BlogsEdit />} />
              </Route>

              <Route path="coupons" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.coupons} />}>
                <Route index element={<CouponsList />} />
                <Route path="active" element={<CouponsActive />} />
                <Route path="expired" element={<CouponsExpired />} />
                <Route path="create" element={<CouponsCreate />} />
                <Route path=":id/edit" element={<CouponsEdit />} />
              </Route>

              <Route path="reference" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.reference} />}>
                <Route path="cities" element={<CitiesReferencePage />} />
                <Route path="cities/:cityId/areas" element={<AreasReferencePage />} />
                <Route path="universities" element={<UniversitiesReferencePage />} />
                <Route path="testimonials" element={<TestimonialsReferencePage />} />
                <Route index element={<Navigate to="/reference/cities" replace />} />
              </Route>

              <Route path="seo" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.seo} />}>
                <Route index element={<SeoPagesList />} />
                <Route path="create" element={<SeoPagesCreate />} />
                <Route path=":id/edit" element={<SeoPagesEdit />} />
              </Route>

              <Route path="inquiries" element={<ModuleLayout sidebarItems={MODULE_SIDEBARS.inquiries} />}>
                <Route index element={<SiteInquiriesAll />} />
                <Route path="new" element={<SiteInquiriesNew />} />
                <Route path="read" element={<SiteInquiriesRead />} />
                <Route path="archived" element={<SiteInquiriesArchived />} />
                <Route path="contact" element={<SiteInquiriesContact />} />
                <Route path="applications" element={<SiteInquiriesApplications />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
    </AppProviders>
  );
}
