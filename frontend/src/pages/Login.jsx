import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Info } from "lucide-react";
import { AuthForm } from "../components/auth/AuthForm";
import { useAuth } from "../context/AuthContext";
import { authService, validateEmail } from "../services/authService";
import { MICRO_EASE } from "../components/animations/variants";

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || "/account";
  const authRequiredNotice = location.state?.authRequiredNotice || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetFeedback, setResetFeedback] = useState({ type: "", text: "" });

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const validate = () => {
    const nextErrors = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    if (!password.trim()) nextErrors.password = "Password is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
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
      setSubmitError(err.message || "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setResetFeedback({ type: "", text: "" });
    try {
      const res = await authService.requestPasswordReset(resetEmail);
      setResetFeedback({ type: "success", text: res.message });
    } catch (err) {
      setResetFeedback({
        type: "error",
        text: err.message || "Please enter a valid email address.",
      });
    }
  };

  return (
    <AuthForm
      eyebrow="Customer Sign In"
      title="Welcome"
      italicWord="back."
      subtitle="Sign in to view your saved profile details, delivery address, and account preferences."
      image="/images/banners/craftsmanship-studio.jpeg"
      imageAlt="Sky-blue handmade daisy flower pots in sunlight"
      imageCaption="Handmade with love, made to make you smile."
      footer={
        <p className="text-center sm:text-left">
          New to Manabhi Crafts?{" "}
          <Link
            to="/signup"
            className="font-medium text-[#4A3028] underline underline-offset-4 transition-colors hover:text-[#B99A62]"
          >
            Create an account
          </Link>
        </p>
      }
    >
      {authRequiredNotice && (
        <div
          role="status"
          className="mb-6 flex items-start gap-2.5 border border-[#B99A62]/45 bg-[#F7F1E9] p-3.5 text-xs text-[#4A3028]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B99A62]" />
          <span>{authRequiredNotice}</span>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 border border-red-700/40 bg-red-50/70 p-3.5 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Email */}
        <div>
          <label
            htmlFor="login-email"
            className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
            }}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            className={`mt-1.5 w-full border bg-[#F7F1E9]/45 px-3.5 py-3 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:bg-white focus:outline-none ${
              errors.email
                ? "border-red-700/70"
                : "border-[#4A3028]/20 focus:border-[#4A3028]"
            }`}
          />
          {errors.email && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-800">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        {/* Password with Visibility Toggle */}
        <div>
          <label
            htmlFor="login-password"
            className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: "" }));
                }
              }}
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              className={`w-full border bg-[#F7F1E9]/45 py-3 pr-11 pl-3.5 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:bg-white focus:outline-none ${
                errors.password
                  ? "border-red-700/70"
                  : "border-[#4A3028]/20 focus:border-[#4A3028]"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1.5 text-[#81766F] transition-colors hover:text-[#4A3028]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-800">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.password}</span>
            </p>
          )}
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#4A3028]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 accent-[#4A3028]"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={() => {
              setShowForgotPassword((prev) => !prev);
              setResetEmail(email);
              setResetFeedback({ type: "", text: "" });
            }}
            className="text-xs font-medium text-[#81766F] underline underline-offset-4 transition-colors hover:text-[#4A3028]"
          >
            Forgot password?
          </button>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 bg-[#4A3028] px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19] disabled:opacity-60"
        >
          <span>{isSubmitting ? "Signing In..." : "Sign In"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <p className="text-[11px] leading-relaxed text-[#81766F]">
          Frontend mock authentication preview: no passwords are stored in
          browser storage. FastAPI backend authentication will be integrated in a
          future phase.
        </p>
      </form>

      {/* Inline Mock Forgot Password Panel */}
      <AnimatePresence>
        {showForgotPassword && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: MICRO_EASE }}
            className="mt-6 border border-[#4A3028]/15 bg-[#F7F1E9]/70 p-4 sm:p-5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B99A62]">
              Password Recovery (Mock Preview)
            </p>
            <p className="mt-1 text-xs text-[#81766F]">
              Enter your email address to preview the password reset flow.
            </p>
            <form
              onSubmit={handleForgotSubmit}
              noValidate
              className="mt-3 flex flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Recovery email address"
                className="flex-1 border border-[#4A3028]/20 bg-white px-3 py-2 text-xs text-[#4A3028] transition-colors focus:border-[#4A3028] focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#4A3028] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
              >
                Send Reset Link
              </button>
            </form>
            {resetFeedback.text && (
              <p
                className={`mt-2.5 text-xs ${
                  resetFeedback.type === "error"
                    ? "text-red-800"
                    : "text-[#4A3028]"
                }`}
              >
                {resetFeedback.text}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </AuthForm>
  );
}
