import { Navigate, Route, Routes } from "react-router-dom";
import Home from "../pages/Home.jsx";
import Programs from "../pages/Programs.jsx";
import SavedPrograms from "../pages/SavedPrograms.jsx";
import Events from "../pages/Events.jsx";
import Donations from "../pages/Donations.jsx";
import Auth from "../pages/Auth.jsx";
import Admin from "../pages/Admin.jsx";
import NotFound from "../pages/NotFound.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import { getSession } from "../services/session.js";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/programs" element={<Programs />} />
      <Route path="/saved-programs" element={<SavedPrograms />} />
      <Route path="/events" element={<Events />} />
      <Route path="/donations" element={<Donations />} />
      <Route path="/login" element={getSession() ? <Navigate to="/" replace /> : <Auth />} />
      <Route path="/register" element={getSession() ? <Navigate to="/" replace /> : <Auth mode="register" />} />
      <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
