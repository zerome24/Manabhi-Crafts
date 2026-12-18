import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Check, Eye, EyeOff } from "lucide-react";
import { AuthForm } from "../components/auth/AuthForm";
import { useAuth } from "../context/AuthContext";
import {
  evaluatePasswordStrength,
  validateEmail,
  validateIndianPhone,
  validatePasswordStrength,
} from "../services/authService";

export default function Signup() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const strength = useMemo(
    () => evaluatePasswordStrength(password),
    [password]
  );

  // Redirect already logged-in users unless they just completed registration here
  if (isAuthenticated && !registrationSuccess) {
    return <Navigate to="/account" replace />;
  }

  const validate = () => {
    const nextErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;

    const phoneErr = validateIndianPhone(phone);
    if (phoneErr) nextErrors.phone = phoneErr;

    const passwordErr = validatePasswordStrength(password);
    if (passwordErr) nextErrors.password = passwordErr;

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (!acceptTerms) {
      nextErrors.acceptTerms =
        "Please accept the terms and conditions to continue.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await register({ fullName, email, phone, password });
      setRegistrationSuccess(true);
    } catch (err) {
      setSubmitError(err.message || "Unable to create account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthForm
      eyebrow="Create Account"
      title="Join"
      italicWord="Manabhi Crafts."
      subtitle="Create a customer profile to save your delivery details and contact information."
      image="/images/products/pink-tulip-bouquet.jpeg"
      imageAlt="Handmade blush pink tulip bouquet tied with ribbon"
      imageCaption="Thoughtfully handcrafted creations for everyday joy."
      footer={
        <p className="text-center sm:text-left">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-[#4A3028] underline underline-offset-4 transition-colors hover:text-[#B99A62]"
          >
            Sign in
          </Link>
        </p>
      }
    >
      {registrationSuccess ? (
        <div
          role="status"
          className="border border-[#B99A62]/50 bg-[#F7F1E9] p-6 sm:p-8"
        >
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#4A3028] text-[#F7F1E9]">
            <Check className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-editorial text-3xl text-[#4A3028]">
            Welcome, {fullName.trim()}.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#81766F]">
            Your mock customer profile has been created and you are now signed
            in. No password was stored in browser storage.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/account", { replace: true })}
              className="inline-flex items-center gap-2.5 bg-[#4A3028] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
            >
              <span>Go to My Account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              to="/products"
              className="text-xs font-medium uppercase tracking-[0.18em] text-[#4A3028] underline underline-offset-4 hover:text-[#B99A62]"
            >
              Explore Collection
            </Link>
          </div>
        </div>
      ) : (
        <>
          {submitError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 border border-red-700/40 bg-red-50/70 p-3.5 text-xs text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Full Name */}
            <div>
              <label
                htmlFor="signup-name"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
              >
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) {
                    setErrors((prev) => ({ ...prev, fullName: "" }));
                  }
                }}
                placeholder="Your full name"
                aria-invalid={Boolean(errors.fullName)}
                className={`mt-1.5 w-full border bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:bg-white focus:outline-none ${
                  errors.fullName
                    ? "border-red-700/70"
                    : "border-[#4A3028]/20 focus:border-[#4A3028]"
                }`}
              />
              {errors.fullName && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-red-800">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.fullName}</span>
                </p>
              )}
            </div>

            {/* Email & Indian Phone */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                >
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: "" }));
                    }
                  }}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`mt-1.5 w-full border bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:bg-white focus:outline-none ${
                    errors.email
                      ? "border-red-700/70"
                      : "border-[#4A3028]/20 focus:border-[#4A3028]"
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-red-800">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-phone"
                  className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                >
                  Phone Number (India)
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) {
                      setErrors((prev) => ({ ...prev, phone: "" }));
                    }
                  }}
                  placeholder="+91 98765 43210"
                  aria-invalid={Boolean(errors.phone)}
                  className={`mt-1.5 w-full border bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:bg-white focus:outline-none ${
                    errors.phone
                      ? "border-red-700/70"
                      : "border-[#4A3028]/20 focus:border-[#4A3028]"
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-red-800">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.phone}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="signup-password"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: "" }));
                    }
                  }}
                  placeholder="Minimum 8 characters"
                  aria-invalid={Boolean(errors.password)}
                  className={`w-full border bg-[#F7F1E9]/45 py-2.5 pr-11 pl-3.5 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:bg-white focus:outline-none ${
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

              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="uppercase tracking-[0.16em] text-[#81766F]">
                      Password Strength
                    </span>
                    <span
                      className={`font-semibold ${
                        strength.isValid ? "text-[#4A3028]" : "text-[#B99A62]"
                      }`}
                    >
                      {strength.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1 transition-colors ${
                          strength.passedCount >= step
                            ? strength.isValid
                              ? "bg-[#4A3028]"
                              : "bg-[#B99A62]"
                            : "bg-[#4A3028]/15"
                        }`}
                      />
                    ))}
                  </div>
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1 text-[11px] text-[#81766F]">
                    <li className={strength.checks.minLength ? "text-[#4A3028]" : ""}>
                      • 8+ characters
                    </li>
                    <li className={strength.checks.hasUpper ? "text-[#4A3028]" : ""}>
                      • Uppercase letter
                    </li>
                    <li className={strength.checks.hasLower ? "text-[#4A3028]" : ""}>
                      • Lowercase letter
                    </li>
                    <li className={strength.checks.hasNumber ? "text-[#4A3028]" : ""}>
                      • At least one number
                    </li>
                  </ul>
                </div>
              )}

              {errors.password && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-red-800">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.password}</span>
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="signup-confirm-password"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
              >
                Confirm Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="signup-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) {
                      setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                    }
                  }}
                  placeholder="Re-enter password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className={`w-full border bg-[#F7F1E9]/45 py-2.5 pr-11 pl-3.5 text-sm text-[#4A3028] placeholder:text-[#81766F]/60 focus:bg-white focus:outline-none ${
                    errors.confirmPassword
                      ? "border-red-700/70"
                      : "border-[#4A3028]/20 focus:border-[#4A3028]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1.5 text-[#81766F] transition-colors hover:text-[#4A3028]"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-red-800">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.confirmPassword}</span>
                </p>
              )}
            </div>

            {/* Terms Acceptance */}
            <div>
              <label className="inline-flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#4A3028]">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => {
                    setAcceptTerms(e.target.checked);
                    if (errors.acceptTerms) {
                      setErrors((prev) => ({ ...prev, acceptTerms: "" }));
                    }
                  }}
                  className="mt-0.5 h-4 w-4 accent-[#4A3028]"
                />
                <span>
                  I accept the Manabhi Crafts{" "}
                  <span className="underline underline-offset-4">
                    Terms &amp; Conditions
                  </span>{" "}
                  and acknowledge this uses a mock frontend account preview.
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-red-800">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.acceptTerms}</span>
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 bg-[#4A3028] px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19] disabled:opacity-60"
            >
              <span>
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </>
      )}
    </AuthForm>
  );
}
