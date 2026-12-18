import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Check,
  Edit3,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  formatIndianPhoneDisplay,
  validateEmail,
  validateIndianPhone,
} from "../services/authService";
import { fetchMyOrders } from "../services/orderService";
import { formatProductPrice } from "../data/products";

export default function Account() {
  const { user, updateProfile, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [errors, setErrors] = useState({});
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let active = true;
    if (user && !user.isMockProfile) {
      fetchMyOrders()
        .then((data) => {
          if (active && Array.isArray(data)) setOrders(data);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [user]);

  const initials = (user?.fullName || user?.email || "M")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const startEditing = () => {
    setFullName(user?.fullName || "");
    setEmail(user?.email || "");
    setPhone(user?.phone || "");
    setAddress(user?.address || "");
    setErrors({});
    setSaveMessage("");
    setSaveError("");
    setIsEditing(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveMessage("");
    setSaveError("");

    const nextErrors = {};
    if (!fullName.trim()) nextErrors.fullName = "Full name is required.";
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    if (phone.trim()) {
      const phoneErr = validateIndianPhone(phone);
      if (phoneErr) nextErrors.phone = phoneErr;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await updateProfile({
        fullName,
        email,
        phone,
        address,
      });
      setIsEditing(false);
      setSaveMessage("Profile details updated.");
    } catch (err) {
      setSaveError(err.message || "Unable to update profile.");
    }
  };

  const handleTogglePreference = async (key) => {
    if (!user) return;
    setSaveMessage("");
    try {
      await updateProfile({
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        address: user.address,
        preferences: {
          ...user.preferences,
          [key]: !user.preferences?.[key],
        },
      });
      setSaveMessage("Account preferences saved.");
    } catch (err) {
      setSaveError(err.message || "Unable to update preferences.");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <section className="bg-[#F7F1E9] pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">
        {/* Profile Overview Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#4A3028]/15 pb-8 md:flex-row md:items-end">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#B99A62]/60 bg-[#EFE5D8] font-editorial text-2xl text-[#4A3028] sm:h-20 sm:w-20 sm:text-3xl">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B99A62]">
                  Customer Account
                </p>
                <span className="border border-[#B99A62]/40 bg-white/75 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#81766F]">
                  Mock Session
                </span>
              </div>
              <h1 className="mt-1 font-editorial text-3xl text-[#4A3028] sm:text-5xl">
                {user?.fullName || "Valued Guest"}
              </h1>
              <p className="mt-1 text-xs text-[#81766F]">{user?.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 border border-[#4A3028]/20 bg-white/70 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#4A3028] transition-colors hover:border-[#4A3028]"
            >
              <ShoppingBag className="h-4 w-4 text-[#B99A62]" />
              <span>Bag ({totalCount})</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-[#4A3028] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {saveMessage && (
          <div
            role="status"
            className="mt-6 flex items-center gap-2 border border-[#B99A62]/50 bg-white/80 px-4 py-3 text-xs text-[#4A3028]"
          >
            <Check className="h-4 w-4 text-[#B99A62]" />
            <span>{saveMessage}</span>
          </div>
        )}

        {saveError && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-2 border border-red-700/40 bg-red-50/70 px-4 py-3 text-xs text-red-900"
          >
            <AlertCircle className="h-4 w-4" />
            <span>{saveError}</span>
          </div>
        )}

        {/* Main Dashboard Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Personal Information & Edit Profile */}
          <div className="lg:col-span-7">
            <div className="border border-[#4A3028]/15 bg-white/85 p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 border-b border-[#4A3028]/12 pb-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
                    Personal Details
                  </p>
                  <h2 className="mt-1 font-editorial text-3xl text-[#4A3028]">
                    Profile &amp; Delivery Address
                  </h2>
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={startEditing}
                    className="inline-flex items-center gap-1.5 border border-[#4A3028]/25 px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A3028] transition-colors hover:border-[#4A3028] hover:bg-[#4A3028] hover:text-[#F7F1E9]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>

              {isEditing ? (
                <form
                  onSubmit={handleSaveProfile}
                  noValidate
                  className="mt-6 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="account-fullname"
                      className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                    >
                      Full Name
                    </label>
                    <input
                      id="account-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-red-800">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="account-email"
                        className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                      >
                        Email Address
                      </label>
                      <input
                        id="account-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-red-800">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="account-phone"
                        className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                      >
                        Phone Number (India)
                      </label>
                      <input
                        id="account-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-red-800">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="account-address"
                      className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                    >
                      Saved Delivery Address
                    </label>
                    <textarea
                      id="account-address"
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House/Flat no., Street, Area, City, State, PIN code"
                      className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="bg-[#4A3028] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19]"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="border border-[#4A3028]/25 px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#4A3028] hover:border-[#4A3028]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="mt-6 space-y-5 text-sm">
                  <div className="flex items-start gap-3.5">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-[#B99A62]" />
                    <div>
                      <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#81766F]">
                        Full Name
                      </dt>
                      <dd className="mt-1 font-medium text-[#4A3028]">
                        {user?.fullName || "Not set"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#B99A62]" />
                    <div>
                      <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#81766F]">
                        Email Address
                      </dt>
                      <dd className="mt-1 font-medium text-[#4A3028]">
                        {user?.email}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#B99A62]" />
                    <div>
                      <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#81766F]">
                        Phone Number
                      </dt>
                      <dd className="mt-1 font-medium text-[#4A3028]">
                        {user?.phone
                          ? formatIndianPhoneDisplay(user.phone)
                          : "Add your mobile number"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B99A62]" />
                    <div>
                      <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#81766F]">
                        Saved Delivery Address
                      </dt>
                      <dd className="mt-1 whitespace-pre-line leading-relaxed text-[#4A3028]">
                        {user?.address ||
                          "No delivery address saved yet. Click Edit Profile to add one."}
                      </dd>
                    </div>
                  </div>
                </dl>
              )}
            </div>
          </div>

          {/* Account Settings & Quick Actions */}
          <div className="space-y-8 lg:col-span-5">
            <div className="border border-[#4A3028]/15 bg-white/85 p-6 sm:p-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
                Account Settings
              </p>
              <h2 className="mt-1 font-editorial text-3xl text-[#4A3028]">
                Preferences
              </h2>

              <div className="mt-6 space-y-4">
                <label className="flex cursor-pointer items-start justify-between gap-4 border-b border-[#4A3028]/10 pb-4">
                  <div>
                    <span className="block text-sm font-medium text-[#4A3028]">
                      WhatsApp Order Updates
                    </span>
                    <span className="mt-0.5 block text-xs text-[#81766F]">
                      Allow order confirmation messages via WhatsApp.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(user?.preferences?.whatsappUpdates)}
                    onChange={() => handleTogglePreference("whatsappUpdates")}
                    className="mt-1 h-4 w-4 accent-[#4A3028]"
                  />
                </label>

                <label className="flex cursor-pointer items-start justify-between gap-4">
                  <div>
                    <span className="block text-sm font-medium text-[#4A3028]">
                      New Creation Announcements
                    </span>
                    <span className="mt-0.5 block text-xs text-[#81766F]">
                      Receive occasional notes when new handmade pieces launch.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(user?.preferences?.editorialNotes)}
                    onChange={() => handleTogglePreference("editorialNotes")}
                    className="mt-1 h-4 w-4 accent-[#4A3028]"
                  />
                </label>
              </div>
            </div>

            <div className="border border-[#B99A62]/40 bg-[#EFE5D8]/70 p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#B99A62]" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4A3028]">
                    {user?.isMockProfile
                      ? "Mock Session Notice"
                      : "Authenticated Session"}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#81766F]">
                    {user?.isMockProfile
                      ? "You are viewing a frontend mock account session (backend API offline). No passwords are stored in browser storage, and your shopping bag stays intact across sign-in and logout."
                      : "Signed in via FastAPI JWT authentication. Your shopping bag remains intact across sessions."}
                  </p>
                </div>
              </div>
            </div>

            {!user?.isMockProfile && (
              <div className="border border-[#4A3028]/15 bg-white/85 p-6 sm:p-8">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
                  Order History
                </p>
                <h2 className="mt-1 font-editorial text-2xl text-[#4A3028]">
                  Recent Enquiries &amp; Orders
                </h2>
                {orders.length === 0 ? (
                  <p className="mt-4 text-xs text-[#81766F]">
                    No submitted orders or WhatsApp enquiries yet.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#4A3028]/12 text-xs">
                    {orders.slice(0, 5).map((ord) => (
                      <li key={ord.id} className="py-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#4A3028]">
                            Enquiry #{ord.id}
                          </span>
                          <span className="uppercase tracking-[0.14em] text-[#B99A62]">
                            {ord.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[#81766F]">
                          {ord.items?.length || 0} item(s) ·{" "}
                          {ord.subtotal !== null
                            ? formatProductPrice(Number(ord.subtotal))
                            : "Price confirmation pending"}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
