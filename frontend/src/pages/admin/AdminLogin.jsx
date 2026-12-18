import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock } from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { validateEmail } from "../../services/authService";
import { BrandLogo } from "../../components/common/BrandLogo";

export default function AdminLogin() {
  const { isAdminAuthenticated, isLoading, login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || "/admin/dashboard";
  const notice = location.state?.notice || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && isAdminAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const validate = () => {
    const next = {};
    const emailErr = validateEmail(email);
    if (emailErr) next.email = emailErr;
    if (!password.trim()) next.password = "Password is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await login({ email, password, rememberMe });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setSubmitError(err.message || "Unable to sign in as administrator.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F1E9] px-4 py-12 text-[#4A3028]">
      <div className="w-full max-w-md border border-[#4A3028]/15 bg-white p-8 shadow-sm sm:p-10">
        <div className="flex items-center justify-between border-b border-[#4A3028]/12 pb-6">
          <BrandLogo size="sm" showText={true} />
          <span className="inline-flex items-center gap-1.5 border border-[#B99A62]/45 bg-[#F7F1E9] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4A3028]">
            <Lock className="h-3 w-3 text-[#B99A62]" />
            <span>Admin</span>
          </span>
        </div>

        <h1 className="mt-6 font-editorial text-4xl text-[#4A3028]">
          Store Administration
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#81766F]">
          Sign in with an authorized administrator account to manage products,
          categories, orders, and store settings.
        </p>

        {notice && (
          <div className="mt-5 border border-[#B99A62]/45 bg-[#F7F1E9] p-3 text-xs text-[#4A3028]">
            {notice}
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 border border-red-700/40 bg-red-50/70 p-3 text-xs text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@manabhicrafts.example"
              className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-800">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 py-2.5 pr-11 pl-3.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-[#81766F] hover:text-[#4A3028]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-800">{errors.password}</p>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#4A3028]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 accent-[#4A3028]"
            />
            <span>Remember administrator session</span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 bg-[#4A3028] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19] disabled:opacity-60"
          >
            <span>{isSubmitting ? "Authenticating..." : "Sign In to Admin"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 border-t border-[#4A3028]/12 pt-5 text-center text-xs text-[#81766F]">
          <Link to="/" className="underline underline-offset-4 hover:text-[#4A3028]">
            Return to Manabhi Crafts Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
