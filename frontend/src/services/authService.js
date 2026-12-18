import {
  apiRequest,
  clearStoredAccessToken,
  getStoredAccessToken,
  isApiConfigured,
  setStoredAccessToken,
} from "./apiClient";

/**
 * Customer Authentication & Profile Service for Manabhi Crafts.
 *
 * Uses FastAPI JWT endpoints when VITE_API_URL is configured and reachable,
 * with a clean offline mock fallback for standalone frontend previews.
 * Never stores plaintext passwords in localStorage or sessionStorage.
 */

const PROFILES_STORAGE_KEY = "manabhi_crafts_mock_profiles_v1";
const SESSION_STORAGE_KEY = "manabhi_crafts_mock_session_v1";

export const AUTH_CONFIG = {
  endpoints: {
    login: "/api/auth/login",
    register: "/api/auth/register",
    me: "/api/users/me",
    addresses: "/api/users/me/addresses",
  },
};

export function validateEmail(email) {
  const value = String(email || "").trim();
  if (!value) return "Email address is required.";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(value)) {
    return "Please enter a valid email address.";
  }
  return "";
}

export function normalizeIndianPhone(phone) {
  const digits = String(phone || "").replace(/[^\d]/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function validateIndianPhone(phone) {
  const raw = String(phone || "").trim();
  if (!raw) return "Phone number is required.";
  const normalized = normalizeIndianPhone(raw);
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
  }
  return "";
}

export function formatIndianPhoneDisplay(phone) {
  const normalized = normalizeIndianPhone(phone);
  if (/^[6-9]\d{9}$/.test(normalized)) {
    return `+91 ${normalized.slice(0, 5)} ${normalized.slice(5)}`;
  }
  return String(phone || "");
}

export function evaluatePasswordStrength(password) {
  const value = String(password || "");
  const checks = {
    minLength: value.length >= 8,
    hasUpper: /[A-Z]/.test(value),
    hasLower: /[a-z]/.test(value),
    hasNumber: /\d/.test(value),
  };
  const passedCount = Object.values(checks).filter(Boolean).length;
  const label =
    passedCount <= 1 ? "Weak" : passedCount <= 3 ? "Fair" : "Strong";
  const isValid = Object.values(checks).every(Boolean);

  return { checks, passedCount, label, isValid };
}

export function validatePasswordStrength(password) {
  if (!password) return "Password is required.";
  const { checks } = evaluatePasswordStrength(password);
  if (!checks.minLength) {
    return "Password must be at least 8 characters long.";
  }
  if (!checks.hasUpper || !checks.hasLower || !checks.hasNumber) {
    return "Password must include uppercase, lowercase, and at least one number.";
  }
  return "";
}

function normalizeApiUser(apiUser, addresses = []) {
  const defaultAddr =
    addresses.find((a) => a.is_default) || addresses[0] || null;
  const addressText = defaultAddr
    ? [
        defaultAddr.address_line,
        defaultAddr.city,
        defaultAddr.state,
        defaultAddr.postal_code,
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  return {
    id: String(apiUser.id),
    fullName: apiUser.full_name,
    email: apiUser.email,
    phone: apiUser.phone || "",
    address: addressText,
    defaultAddressId: defaultAddr?.id || null,
    preferences: {
      whatsappUpdates: true,
      editorialNotes: false,
    },
    isMockProfile: false,
  };
}

// --- Offline Mock Storage Helpers (No passwords stored) ---
function readStoredProfiles() {
  try {
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeStoredProfiles(profiles) {
  try {
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage errors
  }
}

function sanitizeMockProfile(profile) {
  if (!profile) return null;
  return {
    id: String(profile.id || ""),
    fullName: String(profile.fullName || ""),
    email: String(profile.email || "").toLowerCase(),
    phone: String(profile.phone || ""),
    address: String(profile.address || ""),
    preferences: {
      whatsappUpdates: Boolean(profile.preferences?.whatsappUpdates ?? true),
      editorialNotes: Boolean(profile.preferences?.editorialNotes ?? false),
    },
    isMockProfile: true,
    updatedAt: profile.updatedAt || new Date().toISOString(),
  };
}

function writeMockSession({ email, rememberMe }) {
  const sessionPayload = JSON.stringify({
    email: email.toLowerCase(),
    rememberMe: Boolean(rememberMe),
    isMockSession: true,
    issuedAt: new Date().toISOString(),
  });
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    if (rememberMe) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, sessionPayload);
    } else {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, sessionPayload);
    }
  } catch {
    // Ignore storage errors
  }
}

function readMockSession() {
  try {
    const localRaw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    const sessionRaw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    const raw = localRaw || sessionRaw;
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.email === "string" ? parsed : null;
  } catch {
    return null;
  }
}

function clearMockSession() {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function fetchHydratedApiUser() {
  const apiUser = await apiRequest(AUTH_CONFIG.endpoints.me);
  let addresses = [];
  try {
    addresses = await apiRequest(AUTH_CONFIG.endpoints.addresses);
  } catch {
    addresses = [];
  }
  return normalizeApiUser(apiUser, Array.isArray(addresses) ? addresses : []);
}

export const authService = {
  getCurrentUser() {
    if (isApiConfigured()) {
      return null;
    }
    const session = readMockSession();
    if (!session?.email) return null;
    const profiles = readStoredProfiles();
    const existing = profiles[session.email.toLowerCase()];
    if (existing) return sanitizeMockProfile(existing);
    return sanitizeMockProfile({
      id: `mock-${session.email}`,
      fullName: session.email.split("@")[0],
      email: session.email,
      phone: "",
      address: "",
    });
  },

  async hydrateSession() {
    if (isApiConfigured()) {
      if (!getStoredAccessToken()) {
        clearMockSession();
        return null;
      }
      try {
        const user = await fetchHydratedApiUser();
        return user;
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          clearStoredAccessToken();
        }
        return null;
      }
    }
    return this.getCurrentUser();
  },

  async login({ email, password, rememberMe = true }) {
    const emailError = validateEmail(email);
    if (emailError) throw new Error(emailError);
    if (!String(password || "").trim()) {
      throw new Error("Password is required.");
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (isApiConfigured()) {
      try {
        const tokenRes = await apiRequest(AUTH_CONFIG.endpoints.login, {
          method: "POST",
          body: JSON.stringify({ email: normalizedEmail, password }),
        });
        setStoredAccessToken(tokenRes.access_token, rememberMe);
        const user = await fetchHydratedApiUser();
        clearMockSession();
        return { user, isMock: false };
      } catch (err) {
        if (err.isNetworkError) {
          throw new Error(
            "Unable to reach the authentication server. Please check your connection and try again."
          );
        }
        throw new Error(err.message || "Invalid email or password.");
      }
    }

    // Fallback offline mock sign-in
    const profiles = readStoredProfiles();
    const existing = profiles[normalizedEmail];
    const profile = sanitizeMockProfile(
      existing || {
        id: `mock-${Date.now()}`,
        fullName: normalizedEmail.split("@")[0],
        email: normalizedEmail,
        phone: "",
        address: "",
        preferences: { whatsappUpdates: true, editorialNotes: false },
      }
    );
    profiles[normalizedEmail] = profile;
    writeStoredProfiles(profiles);
    writeMockSession({ email: normalizedEmail, rememberMe });

    return { user: profile, isMock: true };
  },

  async register({ fullName, email, phone, password }) {
    if (!String(fullName || "").trim()) {
      throw new Error("Full name is required.");
    }
    const emailError = validateEmail(email);
    if (emailError) throw new Error(emailError);
    const phoneError = validateIndianPhone(phone);
    if (phoneError) throw new Error(phoneError);
    const passwordError = validatePasswordStrength(password);
    if (passwordError) throw new Error(passwordError);

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = normalizeIndianPhone(phone);

    if (isApiConfigured()) {
      try {
        const tokenRes = await apiRequest(AUTH_CONFIG.endpoints.register, {
          method: "POST",
          body: JSON.stringify({
            full_name: fullName.trim(),
            email: normalizedEmail,
            phone: normalizedPhone,
            password,
          }),
        });
        setStoredAccessToken(tokenRes.access_token, true);
        const user = await fetchHydratedApiUser();
        clearMockSession();
        return { user, isMock: false };
      } catch (err) {
        if (err.isNetworkError) {
          throw new Error(
            "Unable to reach the registration server. Please check your connection and try again."
          );
        }
        throw new Error(err.message || "Unable to create account.");
      }
    }

    // Fallback offline mock registration (no password stored)
    const profiles = readStoredProfiles();
    const profile = sanitizeMockProfile({
      id: `mock-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      address: "",
      preferences: { whatsappUpdates: true, editorialNotes: false },
    });
    profiles[normalizedEmail] = profile;
    writeStoredProfiles(profiles);
    writeMockSession({ email: normalizedEmail, rememberMe: true });

    return { user: profile, isMock: true };
  },

  async updateProfile(currentEmail, updates, currentUser = null) {
    const normalizedCurrent = String(currentEmail || "").trim().toLowerCase();
    const nextEmail = String(updates.email ?? normalizedCurrent)
      .trim()
      .toLowerCase();

    if (!String(updates.fullName || "").trim()) {
      throw new Error("Full name cannot be empty.");
    }
    const emailError = validateEmail(nextEmail);
    if (emailError) throw new Error(emailError);

    let normalizedPhone = "";
    if (String(updates.phone || "").trim()) {
      const phoneError = validateIndianPhone(updates.phone);
      if (phoneError) throw new Error(phoneError);
      normalizedPhone = normalizeIndianPhone(updates.phone);
    }

    if (isApiConfigured()) {
      if (!getStoredAccessToken() || currentUser?.isMockProfile) {
        throw new Error("Please sign in again to update your profile.");
      }
      try {
        await apiRequest(AUTH_CONFIG.endpoints.me, {
          method: "PUT",
          body: JSON.stringify({
            full_name: updates.fullName.trim(),
            email: nextEmail,
            phone: normalizedPhone || null,
          }),
        });

        const addressText = String(updates.address || "").trim();
        if (addressText) {
          const addressPayload = {
            address_line: addressText,
            city: "India",
            state: "India",
            postal_code: "000000",
            is_default: true,
          };
          if (currentUser?.defaultAddressId) {
            await apiRequest(
              `${AUTH_CONFIG.endpoints.addresses}/${currentUser.defaultAddressId}`,
              { method: "PUT", body: JSON.stringify(addressPayload) }
            );
          } else {
            await apiRequest(AUTH_CONFIG.endpoints.addresses, {
              method: "POST",
              body: JSON.stringify(addressPayload),
            });
          }
        }

        const user = await fetchHydratedApiUser();
        return { user, isMock: false };
      } catch (err) {
        if (err.isNetworkError) {
          throw new Error(
            "Unable to reach the server to save profile updates. Please try again."
          );
        }
        throw new Error(err.message || "Unable to update profile.");
      }
    }

    // Fallback offline mock profile update
    const profiles = readStoredProfiles();
    const existing = profiles[normalizedCurrent] || {};
    const updated = sanitizeMockProfile({
      ...existing,
      fullName: updates.fullName.trim(),
      email: nextEmail,
      phone: normalizedPhone,
      address: String(updates.address ?? existing.address ?? "").trim(),
      preferences: {
        whatsappUpdates:
          updates.preferences?.whatsappUpdates ??
          existing.preferences?.whatsappUpdates ??
          true,
        editorialNotes:
          updates.preferences?.editorialNotes ??
          existing.preferences?.editorialNotes ??
          false,
      },
      updatedAt: new Date().toISOString(),
    });

    if (normalizedCurrent !== nextEmail) {
      delete profiles[normalizedCurrent];
    }
    profiles[nextEmail] = updated;
    writeStoredProfiles(profiles);

    const activeSession = readMockSession();
    if (activeSession) {
      writeMockSession({
        email: nextEmail,
        rememberMe: activeSession.rememberMe,
      });
    }

    return { user: updated, isMock: true };
  },

  async requestPasswordReset(email) {
    const emailError = validateEmail(email);
    if (emailError) throw new Error(emailError);
    return {
      ok: true,
      isMock: true,
      message:
        "Password reset emails will be sent once backend mail delivery is configured.",
    };
  },

  logout() {
    clearStoredAccessToken();
    clearMockSession();
  },
};
