import { useAuth } from "../contexts/AuthContext";
import { useGetUserProfile } from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { LandingPage } from "./pages/LandingPage";
import { ProfileCreationPage } from "./pages/ProfileCreationPage";
import { DashboardLayout } from "./layouts/DashboardLayout";

export function AppRouter() {
  const { isAuthenticated, hasCompletedProfile } = useAuth();
  const { loginStatus } = useInternetIdentity();
  const { data: userProfile, isLoading: isProfileLoading } =
    useGetUserProfile();

  // Show landing page if not authenticated
  if (!isAuthenticated || loginStatus !== "success") {
    return <LandingPage />;
  }

  // Show profile creation if authenticated but no profile
  if (!isProfileLoading && !userProfile) {
    return <ProfileCreationPage />;
  }

  // Show dashboard if authenticated and has profile
  return <DashboardLayout />;
}
