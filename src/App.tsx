import { useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/ChatPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAppSelector } from "./store";
import { Toaster } from "sonner";

function App() {
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Clear Google OAuth credentials from URL query parameters if present
    const params = new URLSearchParams(window.location.search);
    if (params.has("token") || params.has("user")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("token");
      url.searchParams.delete("user");
      window.history.replaceState({}, "", url.pathname + url.search);
    }
  }, []);

  return (
    <>
      <Toaster theme="dark" position="top-right" richColors closeButton />
      <BrowserRouter>
        <Routes>
          {/* Public Route: LandingPage. If already authenticated, redirect to /dashboard */}
          <Route
            path="/"
            element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />}
          />

          {/* Protected Route: Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;


