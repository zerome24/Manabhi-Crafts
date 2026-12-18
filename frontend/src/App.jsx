import { Suspense, lazy, useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useOutlet,
} from "react-router-dom";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "./components/animations/variants";
import { AuthProvider } from "./context/AuthContext";
import { AdminAuthProvider } from "./context/AdminAuthContext";
import { CartProvider } from "./context/CartContext";
import { StoreSettingsProvider } from "./context/StoreSettingsContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AdminProtectedRoute } from "./components/admin/AdminProtectedRoute";
import { MainLayout } from "./layouts/MainLayout";
import Home from "./pages/Home";

const About = lazy(() => import("./pages/About"));
const Products = lazy(() => import("./pages/Products"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Cart = lazy(() => import("./pages/Cart"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Account = lazy(() => import("./pages/Account"));

// Admin Pages
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts"));
const AdminProductFormPage = lazy(() =>
  import("./pages/admin/AdminProductFormPage")
);
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
const AdminOrderDetailPage = lazy(() =>
  import("./pages/admin/AdminOrderDetailPage")
);
const AdminCustomers = lazy(() => import("./pages/admin/AdminCustomers"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));

function RouteFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-[#F7F1E9] px-4 py-20">
      <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#81766F]">
        Loading...
      </p>
    </div>
  );
}

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace("#", "");
      const frame = window.requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
    return undefined;
  }, [pathname, hash]);

  return null;
}

const ROUTE_META = {
  "/": {
    title: "Manabhi Crafts — Handmade With Love",
    description:
      "Thoughtfully handcrafted floral creations, handmade bouquets, cute accessories, and thoughtful gifts. Handmade with love.",
  },
  "/about": {
    title: "Our Story — Manabhi Crafts",
    description:
      "Discover the story and gentle craftsmanship behind Manabhi Crafts handmade floral creations, bouquets, and keepsakes.",
  },
  "/products": {
    title: "Objects of Affection — Shop Manabhi Crafts",
    description:
      "Explore handmade floral creations, bouquets, cute accessories, and thoughtful gifts crafted with care.",
  },
  "/cart": {
    title: "Your Bag & Order Enquiry — Manabhi Crafts",
    description:
      "Review your selected handmade creations and prepare your WhatsApp order enquiry.",
    noindex: true,
  },
  "/login": {
    title: "Sign In — Manabhi Crafts",
    description: "Sign in to your Manabhi Crafts customer account.",
    noindex: true,
  },
  "/signup": {
    title: "Create Account — Manabhi Crafts",
    description: "Create a Manabhi Crafts account to save your delivery details and orders.",
    noindex: true,
  },
  "/account": {
    title: "My Account — Manabhi Crafts",
    description: "Manage your profile, delivery address, and order enquiries.",
    noindex: true,
  },
};

function RouteMetadataManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isAdmin = pathname.startsWith("/admin");
    const entry = isAdmin
      ? {
          title: "Admin Dashboard — Manabhi Crafts",
          description: "Manabhi Crafts store management dashboard.",
          noindex: true,
        }
      : ROUTE_META[pathname] || ROUTE_META["/"];

    if (!pathname.startsWith("/products/")) {
      document.title = entry.title;
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) descMeta.setAttribute("content", entry.description);
    }

    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (entry.noindex) {
      if (!robotsMeta) {
        robotsMeta = document.createElement("meta");
        robotsMeta.setAttribute("name", "robots");
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute("content", "noindex, nofollow");
    } else if (robotsMeta) {
      robotsMeta.remove();
    }
  }, [pathname]);

  return null;
}

function StorefrontShell() {
  const location = useLocation();
  const outlet = useOutlet();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <MainLayout>
        <Suspense fallback={<RouteFallback />}>{outlet}</Suspense>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
        >
          <Suspense fallback={<RouteFallback />}>{outlet}</Suspense>
        </motion.div>
      </AnimatePresence>
    </MainLayout>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreSettingsProvider>
        <AuthProvider>
          <AdminAuthProvider>
            <CartProvider>
              <BrowserRouter>
                <ScrollToTopOnRouteChange />
                <RouteMetadataManager />
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    {/* Admin Routes (isolated from customer storefront layout) */}
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route
                      path="/admin"
                      element={<Navigate to="/admin/dashboard" replace />}
                    />
                    <Route
                      path="/admin/dashboard"
                      element={
                        <AdminProtectedRoute>
                          <AdminDashboard />
                        </AdminProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/products"
                      element={
                        <AdminProtectedRoute>
                          <AdminProducts />
                        </AdminProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/products/add"
                      element={
                        <AdminProtectedRoute>
                          <AdminProductFormPage />
                        </AdminProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/products/edit/:id"
                      element={
                        <AdminProtectedRoute>
                          <AdminProductFormPage />
                        </AdminProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/categories"
                      element={
                        <AdminProtectedRoute>
                          <AdminCategories />
                        </AdminProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/orders"
                      element={
                        <AdminProtectedRoute>
                          <AdminOrders />
                        </AdminProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/orders/:id"
                      element={
                        <AdminProtectedRoute>
                          <AdminOrderDetailPage />
                        </AdminProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/customers"
                      element={
                        <AdminProtectedRoute>
                          <AdminCustomers />
                        </AdminProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/settings"
                      element={
                        <AdminProtectedRoute>
                          <AdminSettings />
                        </AdminProtectedRoute>
                      }
                    />

                    {/* Customer Storefront Routes */}
                    <Route element={<StorefrontShell />}>
                      <Route path="/" element={<Home />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/products" element={<Products />} />
                      <Route path="/products/:slug" element={<ProductDetail />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/signup" element={<Signup />} />
                      <Route
                        path="/account"
                        element={
                          <ProtectedRoute>
                            <Account />
                          </ProtectedRoute>
                        }
                      />
                      <Route path="*" element={<Home />} />
                    </Route>
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </CartProvider>
          </AdminAuthProvider>
        </AuthProvider>
      </StoreSettingsProvider>
    </MotionConfig>
  );
}
