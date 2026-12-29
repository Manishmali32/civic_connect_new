
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { PageLoader } from '../components/ui/Spinner.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import DashboardLayout from '../layouts/DashboardLayout.jsx'
import { PublicOnly, RequireRole } from './guards.jsx'
import { ADMIN_NAV, CITIZEN_NAV } from './navigation.js'
import HomePage from '../pages/public/HomePage.jsx'
import NotFoundPage from '../pages/public/NotFoundPage.jsx'
import { AboutPage, ContactPage, FeaturesPage } from '../pages/public/InfoPages.jsx'
import LoginPage from '../pages/auth/LoginPage.jsx'
import RegisterPage from '../pages/auth/RegisterPage.jsx'
import CitizenDashboardPage from '../pages/citizen/DashboardPage.jsx'
import MyComplaintsPage from '../pages/citizen/MyComplaintsPage.jsx'
const NewComplaintPage = lazy(() => import('../pages/citizen/NewComplaintPage.jsx'))
const ComplaintTrackingPage = lazy(() => import('../pages/citizen/ComplaintTrackingPage.jsx'))
import TrackComplaintPage from '../pages/citizen/TrackComplaintPage.jsx'
import HistoryPage from '../pages/citizen/HistoryPage.jsx'
import NotificationsPage from '../pages/citizen/NotificationsPage.jsx'
import ProfilePage from '../pages/citizen/ProfilePage.jsx'
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage.jsx'))
const AdminComplaintsPage = lazy(() => import('../pages/admin/AdminComplaintsPage.jsx'))
const AdminComplaintDetailPage = lazy(() => import('../pages/admin/AdminComplaintDetailPage.jsx'))
const AdminMapPage = lazy(() => import('../pages/admin/AdminMapPage.jsx'))
const HumanReviewPage = lazy(() => import('../pages/admin/HumanReviewPage.jsx'))

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="features" element={<FeaturesPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route element={<PublicOnly />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="CITIZEN" />}>
          <Route path="citizen" element={<DashboardLayout nav={CITIZEN_NAV} role="citizen" />}>
            <Route path="dashboard" element={<CitizenDashboardPage />} />
            <Route path="complaints" element={<MyComplaintsPage />} />
            <Route path="complaints/new" element={<NewComplaintPage />} />
            <Route path="complaints/:id" element={<ComplaintTrackingPage />} />
            <Route path="track" element={<TrackComplaintPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="ADMIN" />}>
          <Route path="admin" element={<DashboardLayout nav={ADMIN_NAV} role="admin" />}>
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="complaints" element={<AdminComplaintsPage />} />
            <Route path="complaints/:id" element={<AdminComplaintDetailPage />} />
            <Route path="map" element={<AdminMapPage />} />
            <Route path="human-review/pending" element={<HumanReviewPage />} />
          </Route>
        </Route>

        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
