import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import LoginPage from './pages/auth/LoginPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import HistoryPage from './pages/history/HistoryPage'
import CatalogPage from './pages/laboratories/CatalogPage'
import CreateLabPage from './pages/laboratories/CreateLabPage'
import LabDetailPage from './pages/laboratories/LabDetailPage'
import MyLabsPage from './pages/laboratories/MyLabsPage'
import NotFoundPage from './pages/NotFoundPage'
import ProfilePage from './pages/profile/ProfilePage'
import RouteErrorPage from './pages/RouteErrorPage'

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage />, errorElement: <RouteErrorPage /> },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'catalog', element: <CatalogPage /> },
          { path: 'catalog/:templateId/create', element: <CreateLabPage /> },
          { path: 'labs', element: <MyLabsPage /> },
          { path: 'labs/:labId', element: <LabDetailPage /> },
          { path: 'history', element: <HistoryPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
