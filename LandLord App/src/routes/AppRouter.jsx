import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppProviders } from '../contexts/AppProviders';
import { VerificationGateProvider } from '../contexts/VerificationGateContext';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { VerifiedRoute } from '../components/VerifiedRoute';
import MainLayout from '../layouts/main-layout/MainLayout';
import SignIn from '../features/auth/sign-in/SignIn';
import Register from '../features/auth/register/Register';
import ForgotPassword from '../features/auth/forgot-password/ForgotPassword';
import ResetPassword from '../features/auth/reset-password/ResetPassword';
import Dashboard from '../features/dashboard/Dashboard';

import {
  ListingsList,
  ListingsDraft,
  ListingsPending,
  ListingsActive,
  ListingsRejected,
  ListingsArchived,
} from '../features/listings/ListingsPages';
import ListingsCreate from '../features/listings/ListingsCreate';
import { ListingEdit, ListingAnalytics } from '../features/listings/ListingDetailPages';

import { LeadsList, LeadsNew, LeadsContacted, LeadsClosed } from '../features/leads/LeadsPages';
import {
  BookingsList,
  BookingsInquiries,
  BookingsScheduled,
  BookingsCompleted,
  BookingsBooked,
  BookingsCancelled,
} from '../features/bookings/BookingsPages';
import MessagesInbox from '../features/messages/MessagesInbox';
import { VacancyAll, VacancyAlmostFull, VacancyFull } from '../features/vacancy/_vacancyData';
import { ReviewsList, ReviewsUnanswered, ReviewsReplied } from '../features/reviews/ReviewsPages';
import {
  ComplaintsList,
  ComplaintsAwaiting,
  ComplaintsUnderReview,
  ComplaintsResolved,
} from '../features/complaints/ComplaintsPages';
import { VerificationStatus, VerificationDocuments } from '../features/verification/VerificationPages';
import { SettingsAccount } from '../features/settings/SettingsPages';
import LedgerPage from '../features/ledger/LedgerPage';

export default function AppRouter() {
  return (
    <AppProviders>
      <BrowserRouter>
        <VerificationGateProvider>
        <Toaster position="bottom-right" richColors closeButton duration={6000} />
        <Routes>
            <Route path="/signin" element={<SignIn />} />
            <Route path="/register" element={<Register />} />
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

              <Route path="listings">
                <Route index element={<ListingsList />} />
                <Route path="draft" element={<ListingsDraft />} />
                <Route path="pending" element={<ListingsPending />} />
                <Route path="active" element={<ListingsActive />} />
                <Route path="rejected" element={<ListingsRejected />} />
                <Route path="archived" element={<ListingsArchived />} />
                <Route path="create" element={<VerifiedRoute><ListingsCreate /></VerifiedRoute>} />
              </Route>
              <Route path="listings/:id/edit" element={<VerifiedRoute><ListingEdit /></VerifiedRoute>} />
              <Route path="listings/:id/analytics" element={<ListingAnalytics />} />

              <Route path="leads">
                <Route index element={<LeadsList />} />
                <Route path="new" element={<LeadsNew />} />
                <Route path="contacted" element={<LeadsContacted />} />
                <Route path="closed" element={<LeadsClosed />} />
              </Route>

              <Route path="bookings">
                <Route index element={<BookingsList />} />
                <Route path="inquiries" element={<BookingsInquiries />} />
                <Route path="scheduled" element={<BookingsScheduled />} />
                <Route path="completed" element={<BookingsCompleted />} />
                <Route path="booked" element={<BookingsBooked />} />
                <Route path="cancelled" element={<BookingsCancelled />} />
              </Route>

              <Route path="messages" element={<MessagesInbox />} />
              <Route path="ledger" element={<LedgerPage />} />

              <Route path="vacancy">
                <Route index element={<VacancyAll />} />
                <Route path="almost-full" element={<VacancyAlmostFull />} />
                <Route path="full" element={<VacancyFull />} />
              </Route>

              <Route path="reviews">
                <Route index element={<ReviewsList />} />
                <Route path="unanswered" element={<ReviewsUnanswered />} />
                <Route path="replied" element={<ReviewsReplied />} />
              </Route>

              <Route path="complaints">
                <Route index element={<ComplaintsList />} />
                <Route path="awaiting" element={<ComplaintsAwaiting />} />
                <Route path="under-review" element={<ComplaintsUnderReview />} />
                <Route path="resolved" element={<ComplaintsResolved />} />
              </Route>

              <Route path="verification">
                <Route index element={<VerificationStatus />} />
                <Route path="documents" element={<VerificationDocuments />} />
              </Route>

              <Route path="settings" element={<SettingsAccount />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        </VerificationGateProvider>
      </BrowserRouter>
    </AppProviders>
  );
}
