import { Navigate, useLocation } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";

export function AdminProtectedRoute({ children }) {
  const { isAdminAuthenticated, isLoading } = useAdminAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F1E9] px-4">
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#81766F]">
          Verifying Administrator Session...
        </p>
      </div>
    );
  }

  if (!isAdminAuthenticated) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{
          from: location,
          notice: "Please sign in with an authorized administrator account.",
        }}
      />
    );
  }

  return children;
}
