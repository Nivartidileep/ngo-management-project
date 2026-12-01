import { Navigate, Route, Routes } from "react-router-dom";
import Home from "../pages/Home.jsx";
import Programs from "../pages/Programs.jsx";
import ProgramDetails from "../pages/ProgramDetails.jsx";
import SavedPrograms from "../pages/SavedPrograms.jsx";
import Events from "../pages/Events.jsx";
import Donations from "../pages/Donations.jsx";
import Auth from "../pages/Auth.jsx";
import Admin from "../pages/Admin.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/programs" element={<Programs />} />
      <Route path="/programs/:id" element={<ProgramDetails />} />
      <Route path="/saved-programs" element={<SavedPrograms />} />
      <Route path="/events" element={<Events />} />
      <Route path="/donations" element={<Donations />} />
      <Route path="/login" element={<Auth />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <Admin />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}