import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { MICRO_EASE } from "../animations/variants";

export function AdminLayout({ title, subtitle, actions, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { adminUser, logout } = useAdminAuth();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#F7F1E9] text-[#4A3028]">
      <AdminSidebar
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          title={title}
          subtitle={subtitle}
          adminUser={adminUser}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onLogout={handleLogout}
          actions={actions}
        />

        <motion.main
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: MICRO_EASE }}
          className="flex-1 p-4 sm:p-8"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
