import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect, Suspense, lazy, useRef, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { settingsApi } from "./lib/api";
import { usePublicSettings } from "@/hooks/usePublicSettings";
import { LazyMotion, domAnimation } from "framer-motion";
import AppSplash from "@/components/ui/AppSplash";

// Lazy Load Pages for Production Performance
const Index = lazy(() => import("./pages/Index"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const EventDetails = lazy(() => import("./pages/EventDetails"));
const AllEvents = lazy(() => import("./pages/AllEvents"));
const PaymentPage = lazy(() => import("./pages/PaymentPage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AdminEvents = lazy(() => import("./pages/AdminEvents"));
const AdminCheckIn = lazy(() => import("./pages/AdminCheckIn"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));
const AdminSettings = lazy(() => import("./pages/AdminSettings"));
const AdminEmailTemplates = lazy(() => import("./pages/AdminEmailTemplates"));
const AdminCustomMail = lazy(() => import("./pages/AdminCustomMail"));
const AdminGallery = lazy(() => import("./pages/AdminGallery"));
const AdminCoordinators = lazy(() => import("./pages/AdminCoordinators"));
const AdminAttendees = lazy(() => import("./pages/AdminAttendees"));
const AdminAllRegistrations = lazy(() => import("./pages/AdminAllRegistrations"));
const AdminStudentExport = lazy(() => import("./pages/AdminStudentExport"));
const AdminDeletedRegistrations = lazy(() => import("./pages/AdminDeletedRegistrations"));
const AdminRazorpay = lazy(() => import("./pages/AdminRazorpay"));
const AdminDeveloperSettings = lazy(() => import("./pages/AdminDeveloperSettings"));
const AdminHeroSettings = lazy(() => import("./pages/AdminHeroSettings"));
const AdminFeedback = lazy(() => import("./pages/AdminFeedback"));
const AdminSponsors = lazy(() => import("./pages/AdminSponsors"));
const AdminAccounts = lazy(() => import("./pages/AdminAccounts"));
const AdminTrafficLogs = lazy(() => import("./pages/AdminTrafficLogs"));
const AdminEmailManagement = lazy(() => import("./pages/AdminEmailManagement"));
const Maintenance = lazy(() => import("./pages/Maintenance"));

// Prefetch all lazy chunks in the background once the browser is idle.
// This means the very first navigation to any page is already in the JS
// module cache, so the Suspense fallback almost never appears.
const prefetchRoutes = () => {
  const chunks = [
    () => import("./pages/Index"),
    () => import("./pages/GalleryPage"),
    () => import("./pages/Login"),
    () => import("./pages/Register"),
    () => import("./pages/AllEvents"),
    () => import("./pages/EventDetails"),
    () => import("./pages/Dashboard"),
    () => import("./pages/PaymentPage"),
    () => import("./pages/NotFound"),
    () => import("./pages/AdminDashboard"),
    () => import("./pages/AdminEvents"),
    () => import("./pages/AdminCheckIn"),
    () => import("./pages/AdminUsers"),
    () => import("./pages/AdminSettings"),
    () => import("./pages/AdminGallery"),
    () => import("./pages/AdminCoordinators"),
    () => import("./pages/AdminAttendees"),
    () => import("./pages/AdminAllRegistrations"),
    () => import("./pages/AdminStudentExport"),
    () => import("./pages/AdminDeletedRegistrations"),
    () => import("./pages/AdminRazorpay"),
    () => import("./pages/AdminDeveloperSettings"),
    () => import("./pages/AdminHeroSettings"),
    () => import("./pages/AdminFeedback"),
    () => import("./pages/AdminSponsors"),
    () => import("./pages/AdminAccounts"),
    () => import("./pages/AdminTrafficLogs"),
    () => import("./pages/AdminEmailTemplates"),
    () => import("./pages/AdminCustomMail"),
    () => import("./pages/AdminEmailManagement"),
    () => import("./pages/Maintenance"),
  ];

  // Schedule each chunk import one-by-one to avoid blocking the main thread
  const idle: (cb: () => void, opts?: { timeout: number }) => void =
    (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback
    ?? ((_cb: () => void) => setTimeout(_cb, 200));
  let i = 0;
  const next = () => {
    if (i < chunks.length) {
      idle(() => { chunks[i++]().catch(() => {}); next(); }, { timeout: 4000 });
    }
  };
  next();
};


// Slim top progress bar – feels instant, never blocks the screen
const PageLoading = () => (
  <div className="fixed inset-x-0 top-0 z-[9999] h-[3px] bg-transparent overflow-hidden">
    <div
      className="h-full bg-primary"
      style={{
        animation: "page-bar 1.2s ease-in-out infinite",
        transformOrigin: "left center",
      }}
    />
    <style>{`
      @keyframes page-bar {
        0%   { transform: scaleX(0);   opacity: 1; }
        60%  { transform: scaleX(0.85); opacity: 1; }
        100% { transform: scaleX(1);   opacity: 0; }
      }
    `}</style>
  </div>
);

const ScrollToHash = () => {
  const { hash, pathname } = useLocation();
  const { user } = useAuth();
  const prevPathRef = useRef("");
  const prefetchedRef = useRef(false);

  useEffect(() => {
    // Kick off background prefetching once, after the first render
    if (!prefetchedRef.current) {
      prefetchedRef.current = true;
      prefetchRoutes();
    }

    // Track visit on route change
    // Normalize dynamic payment routes to just /payment
    const trackPath = pathname.startsWith('/payment/') ? '/payment' : pathname;

    // Determine the internal referrer
    const internalReferrer = prevPathRef.current || document.referrer;

    // Defer tracking — reduced to 300 ms so it doesn't feel slow
    const trackTimer = setTimeout(() => {
      settingsApi.trackVisit({
        path: trackPath,
        referrer: internalReferrer,
        userId: user?.id
      }).catch(err => console.error("Tracking error:", err));
    }, 300);

    if (hash) {
      const element = document.getElementById(hash.replace("#", ""));
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    } else {
      window.scrollTo(0, 0);
    }

    // Update the ref AFTER tracking has been triggered/scheduled
    prevPathRef.current = pathname;

    return () => clearTimeout(trackTimer);
  }, [hash, pathname, user?.id]);

  return null;
};

const MaintenanceGuard = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const isAdmin = user && (user.role === 'super_admin' || user.role === 'event_admin' || user.role === 'accounts' || user.role === 'coordinator' || user.role === 'developer');

  const { data: maintenanceData, isLoading } = usePublicSettings();

  if (isLoading) return <AppSplash visible />;

  const isMaintenanceMode = maintenanceData?.maintenance_mode === "true";

  if (isMaintenanceMode && !isAdmin) {
    return (
      <Suspense fallback={<PageLoading />}>
        <Maintenance />
      </Suspense>
    );
  }

  return <>{children}</>;
};

const ProtectedRoute = ({ children, roles }: { children: React.ReactNode, roles?: string[] }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <AppSplash visible />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return <>{children}</>;
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes – avoids re-fetching on every navigation
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LazyMotion features={domAnimation} strict>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter basename="/krivvas26/" future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <MaintenanceGuard>
            <ScrollToHash />
            <Suspense fallback={<PageLoading />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } />

                <Route path="/admin" element={
                  <ProtectedRoute roles={['super_admin', 'event_admin', 'accounts', 'developer']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />

                <Route path="/admin/events" element={
                  <ProtectedRoute roles={['super_admin', 'event_admin']}>
                    <AdminEvents />
                  </ProtectedRoute>
                } />

                <Route path="/admin/registrations" element={
                  <ProtectedRoute roles={['super_admin', 'accounts']}>
                    <AdminAllRegistrations />
                  </ProtectedRoute>
                } />

                <Route path="/admin/export-students" element={
                  <ProtectedRoute roles={['super_admin', 'accounts', 'event_admin', 'coordinator']}>
                    <AdminStudentExport />
                  </ProtectedRoute>
                } />

                <Route path="/admin/archives" element={
                  <ProtectedRoute roles={['super_admin', 'accounts']}>
                    <AdminDeletedRegistrations />
                  </ProtectedRoute>
                } />

                <Route path="/admin/check-in" element={
                  <ProtectedRoute roles={['super_admin', 'event_admin', 'coordinator']}>
                    <AdminCheckIn />
                  </ProtectedRoute>
                } />

                <Route path="/admin/attendees" element={
                  <ProtectedRoute roles={['super_admin', 'event_admin', 'coordinator']}>
                    <AdminAttendees />
                  </ProtectedRoute>
                } />

                <Route path="/admin/gallery" element={
                  <ProtectedRoute roles={['super_admin', 'event_admin']}>
                    <AdminGallery />
                  </ProtectedRoute>
                } />
                <Route path="/admin/coordinators" element={
                  <ProtectedRoute roles={['super_admin']}>
                    <AdminCoordinators />
                  </ProtectedRoute>
                } />
                <Route path="/admin/users" element={
                  <ProtectedRoute roles={['super_admin']}>
                    <AdminUsers />
                  </ProtectedRoute>
                } />
                <Route path="/admin/traffic" element={
                  <ProtectedRoute roles={['super_admin', 'developer']}>
                    <AdminTrafficLogs />
                  </ProtectedRoute>
                } />

                <Route path="/admin/settings" element={
                  <ProtectedRoute roles={['super_admin', 'developer']}>
                    <AdminSettings />
                  </ProtectedRoute>
                } />
                <Route path="/admin/developer" element={
                  <ProtectedRoute roles={['super_admin', 'developer']}>
                    <AdminDeveloperSettings />
                  </ProtectedRoute>
                } />

                <Route path="/admin/hero" element={
                  <ProtectedRoute roles={['super_admin']}>
                    <AdminHeroSettings />
                  </ProtectedRoute>
                } />

                <Route path="/admin/feedback" element={
                  <ProtectedRoute roles={['super_admin']}>
                    <AdminFeedback />
                  </ProtectedRoute>
                } />

                <Route path="/admin/sponsors" element={
                  <ProtectedRoute roles={['super_admin']}>
                    <AdminSponsors />
                  </ProtectedRoute>
                } />

                <Route path="/admin/email-templates" element={
                  <ProtectedRoute roles={['super_admin']}>
                    <AdminEmailTemplates />
                  </ProtectedRoute>
                } />

                <Route path="/admin/custom-mail" element={
                  <ProtectedRoute roles={['super_admin']}>
                    <AdminCustomMail />
                  </ProtectedRoute>
                } />

                <Route path="/admin/email-management" element={
                  <ProtectedRoute roles={['super_admin', 'event_admin', 'accounts', 'developer']}>
                    <AdminEmailManagement />
                  </ProtectedRoute>
                } />


                <Route path="/admin/razorpay" element={
                  <ProtectedRoute roles={['super_admin', 'accounts']}>
                    <AdminRazorpay />
                  </ProtectedRoute>
                } />

                <Route path="/admin/accounts" element={
                  <ProtectedRoute roles={['super_admin', 'accounts', 'developer']}>
                    <AdminAccounts />
                  </ProtectedRoute>
                } />

                <Route path="/events" element={<AllEvents />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route path="/payment/:registrationId" element={<PaymentPage />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </MaintenanceGuard>
        </BrowserRouter>
      </TooltipProvider>
    </LazyMotion>
  </QueryClientProvider>
);

export default App;
