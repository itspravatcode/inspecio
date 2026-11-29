import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { AuthProvider } from "./auth/AuthContext";
import { RequireAuth } from "./auth/RequireAuth";
import { FullPageSpinner } from "./components/Feedback";
import { AppLayout } from "./layouts/AppLayout";
import { PublicLayout } from "./layouts/PublicLayout";
import HomePage from "./pages/public/HomePage";
import LoginPage from "./pages/public/LoginPage";
import NotFoundPage from "./pages/public/NotFoundPage";
import RegisterPage from "./pages/public/RegisterPage";
import { ThemeProvider } from "./theme/ThemeProvider";

// Authenticated pages are split into their own chunks.
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const MyJobsPage = lazy(() => import("./pages/jobs/MyJobsPage"));
const NewJobPage = lazy(() => import("./pages/client/NewJobPage"));
const AvailableJobsPage = lazy(() => import("./pages/inspector/AvailableJobsPage"));
const JobDetailPage = lazy(() => import("./pages/jobs/JobDetailPage"));
const CheckPage = lazy(() => import("./pages/jobs/CheckPage"));
const ReportPage = lazy(() => import("./pages/jobs/ReportPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      refetchOnWindowFocus: true,
      // Don't retry client errors such as 403/404; they won't succeed on a retry.
      retry: (count, error) => {
        const status = axios.isAxiosError(error) ? error.response?.status : undefined;
        return (status === undefined || status >= 500) && count < 2;
      },
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <Suspense fallback={<FullPageSpinner />}>
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route index element={<HomePage />} />
                </Route>
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />

                <Route path="app" element={<RequireAuth />}>
                  <Route element={<AppLayout />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="jobs" element={<MyJobsPage />} />
                    <Route element={<RequireAuth roles={["CLIENT"]} />}>
                      <Route path="jobs/new" element={<NewJobPage />} />
                    </Route>
                    <Route element={<RequireAuth roles={["INSPECTOR"]} />}>
                      <Route path="jobs/available" element={<AvailableJobsPage />} />
                    </Route>
                    <Route path="jobs/:jobId" element={<JobDetailPage />} />
                    <Route path="jobs/:jobId/checks/:checkType" element={<CheckPage />} />
                    <Route path="jobs/:jobId/report" element={<ReportPage />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
