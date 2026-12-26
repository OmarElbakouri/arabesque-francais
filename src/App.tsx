import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Navbar } from "./components/Navbar";
import Landing from "./pages/landing/Landing";
import LanguageChooser from "./pages/landing/LanguageChooser";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { CommercialRoute } from "./components/CommercialRoute";

// Every page except the landing loads on demand, so first-time visitors only download the landing page.
const Chatbot = lazy(() => import("./components/Chatbot").then(m => ({ default: m.Chatbot })));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const OrientationTest = lazy(() => import("./pages/OrientationTest"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Documents = lazy(() => import("./pages/Documents"));
const Courses = lazy(() => import("./pages/Courses"));
const CourseDetail = lazy(() => import("./pages/CourseDetail"));
const StudentCourseDetail = lazy(() => import("./pages/StudentCourseDetail"));
const Profile = lazy(() => import("./pages/Profile"));
const Messages = lazy(() => import("./pages/Messages"));
const Blog = lazy(() => import("./pages/Blog"));
const FAQ = lazy(() => import("./pages/FAQ"));
const PremiumPlans = lazy(() => import("./pages/PremiumPlans"));
const DevicesPage = lazy(() => import("./pages/Devices"));
const FreeLesson = lazy(() => import("./pages/FreeLesson"));
const Install = lazy(() => import("./pages/Install"));
const AppStart = lazy(() => import("./pages/AppStart"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const CommercialLayout = lazy(() => import("./pages/commercial/CommercialLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const CommercialDashboard = lazy(() => import("./pages/commercial/CommercialDashboard"));
const CreateUser = lazy(() => import("./pages/commercial/CreateUser"));
const MyUsers = lazy(() => import("./pages/commercial/MyUsers"));
const CommercialSettings = lazy(() => import("./pages/commercial/Settings"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminSales = lazy(() => import("./pages/admin/AdminSales"));
const AdminCourses = lazy(() => import("./pages/admin/AdminCourses"));
const AdminChapters = lazy(() => import("./pages/admin/AdminChapters"));
const AdminDocuments = lazy(() => import("./pages/admin/AdminDocuments"));
const AdminPayments = lazy(() => import("./pages/admin/AdminPayments"));
const AdminDirectPayments = lazy(() => import("./pages/admin/AdminDirectPayments"));
const AdminAICredits = lazy(() => import("./pages/admin/AdminAICredits"));
const AdminNotifications = lazy(() => import("./pages/admin/AdminNotifications"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminPasswordReset = lazy(() => import("./pages/admin/AdminPasswordReset"));

const PageFallback = () => (
  <div className="flex min-h-screen items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
  </div>
);

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ErrorBoundary>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        {/* Global Chatbot - appears on all pages for authenticated users */}
        <Suspense fallback={null}><Chatbot /></Suspense>
        <Suspense fallback={<PageFallback />}>
        <Routes>
          {/* Entry point: pick English or French, then that language's landing */}
          <Route path="/" element={<LanguageChooser />} />
          <Route path="/english" element={<Landing key="en" track="en" />} />
          <Route path="/french" element={<Landing key="fr" track="fr" />} />

          {/* Public routes with Navbar */}
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/landing-preview" element={<Navigate to="/" replace />} />
          <Route path="/install" element={<Install />} />
          <Route path="/free-lesson" element={<FreeLesson />} />
          <Route path="/app" element={<AppStart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/orientation-test" element={<ProtectedRoute><OrientationTest /></ProtectedRoute>} />
          <Route path="/documents" element={<ProtectedRoute><Navbar /><Documents /></ProtectedRoute>} />
          <Route path="/courses" element={<ProtectedRoute><Navbar /><Courses /></ProtectedRoute>} />
          <Route path="/courses/:id" element={<ProtectedRoute><Navbar /><CourseDetail /></ProtectedRoute>} />
          <Route path="/course/:id" element={<ProtectedRoute><Navbar /><CourseDetail /></ProtectedRoute>} />
          <Route path="/learn/:courseId" element={<ProtectedRoute><Navbar /><StudentCourseDetail /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Navbar /><Profile /></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute><Navbar /><Messages /></ProtectedRoute>} />
          <Route path="/devices" element={<ProtectedRoute><Navbar /><DevicesPage /></ProtectedRoute>} />
          <Route path="/blog" element={<><Navbar /><Blog /></>} />
          <Route path="/faq" element={<><Navbar /><FAQ /></>} />
          <Route path="/premium-plans" element={<ProtectedRoute><Navbar /><PremiumPlans /></ProtectedRoute>} />

          {/* Admin routes with separate layout */}
          <Route path="/admin" element={<ErrorBoundary><AdminLayout /></ErrorBoundary>}>
            <Route index element={<ErrorBoundary><AdminDashboard /></ErrorBoundary>} />
            <Route path="users" element={<ErrorBoundary><AdminUsers /></ErrorBoundary>} />
            <Route path="password-reset" element={<ErrorBoundary><AdminPasswordReset /></ErrorBoundary>} />
            <Route path="sales" element={<ErrorBoundary><AdminSales /></ErrorBoundary>} />
            <Route path="courses" element={<ErrorBoundary><AdminCourses /></ErrorBoundary>} />
            <Route path="courses/:courseId/chapters" element={<ErrorBoundary><AdminChapters /></ErrorBoundary>} />
            <Route path="chapters" element={<ErrorBoundary><AdminChapters /></ErrorBoundary>} />
            <Route path="documents" element={<ErrorBoundary><AdminDocuments /></ErrorBoundary>} />
            <Route path="payments" element={<ErrorBoundary><AdminPayments /></ErrorBoundary>} />
            <Route path="direct-payments" element={<ErrorBoundary><AdminDirectPayments /></ErrorBoundary>} />
            <Route path="ai-credits" element={<ErrorBoundary><AdminAICredits /></ErrorBoundary>} />
            <Route path="notifications" element={<ErrorBoundary><AdminNotifications /></ErrorBoundary>} />
            <Route path="settings" element={<ErrorBoundary><AdminSettings /></ErrorBoundary>} />
          </Route>

          {/* Commercial routes with separate layout */}
          <Route path="/commercial" element={<CommercialRoute><ErrorBoundary><CommercialLayout /></ErrorBoundary></CommercialRoute>}>
            <Route index element={<ErrorBoundary><CommercialDashboard /></ErrorBoundary>} />
            <Route path="create-user" element={<ErrorBoundary><CreateUser /></ErrorBoundary>} />
            <Route path="my-users" element={<ErrorBoundary><MyUsers /></ErrorBoundary>} />
            <Route path="settings" element={<ErrorBoundary><CommercialSettings /></ErrorBoundary>} />
          </Route>

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
    </ErrorBoundary>
  </QueryClientProvider>
);

export default App;
