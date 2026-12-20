import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import Reportitemform from '../Reportitemform.jsx';
import SearchItemspage from './pages/SearchItemspage.jsx';
import MyClaimsPage from './pages/MyClaimsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminItemsPage from './pages/AdminItemsPage.jsx';
import AdminClaimspage from './pages/AdminClaimspage.jsx';
import AdminStudentsPage from './pages/AdminStudentsPage.jsx';

export default function App() {
  const guard = (element, role) => (
    <ProtectedRoute role={role}>
      <Layout>{element}</Layout>
    </ProtectedRoute>
  );

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student area */}
      <Route path="/dashboard" element={guard(<StudentDashboard />, 'student')} />
      <Route path="/search" element={guard(<SearchItemspage />, 'student')} />
      <Route
        path="/report/lost"
        element={guard(<Reportitemform type="lost" />, 'student')}
      />
      <Route
        path="/report/found"
        element={guard(<Reportitemform type="found" />, 'student')}
      />
      <Route path="/my-claims" element={guard(<MyClaimsPage />, 'student')} />
      <Route path="/profile" element={guard(<ProfilePage />, 'student')} />

      {/* Admin area */}
      <Route path="/admin" element={guard(<AdminDashboard />, 'admin')} />
      <Route path="/admin/items" element={guard(<AdminItemsPage />, 'admin')} />
      <Route path="/admin/claims" element={guard(<AdminClaimspage />, 'admin')} />
      <Route path="/admin/students" element={guard(<AdminStudentsPage />, 'admin')} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}