import { useEffect, useState } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { PageTransition } from "./PageTransition";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Index from "@/pages/Index";
import Auth from "@/pages/Auth";
import ResetPassword from "@/pages/ResetPassword";
import About from "@/pages/About";
import Communities from "@/pages/Communities";
import Events from "@/pages/Events";
import EventDetail from "@/pages/EventDetail";
import Worship from "@/pages/Worship";
import Feed from "@/pages/Feed";
import ResourceDetail from "@/pages/ResourceDetail";
import Profile from "@/pages/Profile";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import Anniversary from "@/pages/Anniversary";
import EnthronementSunday from "@/pages/EnthronementSunday";
import ProgramAgenda from "@/pages/ProgramAgenda";
import CampMeeting from "@/pages/CampMeeting";
import CampFeedback from "@/pages/CampFeedback";
import AdminDashboard from "@/pages/AdminDashboard";
import OnboardingCommunities from "@/pages/OnboardingCommunities";
import CheckIn from "@/pages/CheckIn";
import ServicePrint from "@/pages/ServicePrint";
import ConsentConfirm from "@/pages/ConsentConfirm";
import LeaderPortal from "@/pages/LeaderPortal";
import TwentyOneDays from "@/pages/TwentyOneDays";
import TalentPool from "@/pages/TalentPool";
import TalentOpportunities from "@/pages/TalentOpportunities";
import ConsentUnsubscribe from "@/pages/ConsentUnsubscribe";
import NotFound from "@/pages/NotFound";

export const AnimatedRoutes = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [roleChecked, setRoleChecked] = useState(false);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Auto-redirect coordinators/admins to /admin when they land on / or /auth
  useEffect(() => {
    if (loading || !user) {
      setRoleChecked(false);
      return;
    }
    if (location.pathname !== "/" && location.pathname !== "/auth") return;

    const checkRole = async () => {
      const [adminRes, coordRes] = await Promise.all([
        supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' }),
        supabase.rpc('has_role', { _user_id: user.id, _role: 'camp_coordinator' as any }),
      ]);
      if (adminRes.data || coordRes.data) {
        navigate("/admin", { replace: true });
      }
      setRoleChecked(true);
    };
    checkRole();
  }, [user, loading, location.pathname, navigate]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <Index />
            </PageTransition>
          }
        />
        <Route
          path="/auth"
          element={
            <PageTransition>
              <Auth />
            </PageTransition>
          }
        />
        <Route
          path="/reset-password"
          element={
            <PageTransition>
              <ResetPassword />
            </PageTransition>
          }
        />
        <Route
          path="/about"
          element={
            <PageTransition>
              <About />
            </PageTransition>
          }
        />
        <Route
          path="/communities"
          element={
            <PageTransition>
              <Communities />
            </PageTransition>
          }
        />
        <Route
          path="/events"
          element={
            <PageTransition>
              <Events />
            </PageTransition>
          }
        />
        <Route
          path="/events/:id"
          element={
            <PageTransition>
              <EventDetail />
            </PageTransition>
          }
        />
        <Route
          path="/worship"
          element={
            <PageTransition>
              <Worship />
            </PageTransition>
          }
        />
        <Route
          path="/feed"
          element={
            <PageTransition>
              <Feed />
            </PageTransition>
          }
        />
        <Route
          path="/feed/:id"
          element={
            <PageTransition>
              <ResourceDetail />
            </PageTransition>
          }
        />
        <Route
          path="/profile"
          element={
            <PageTransition>
              <Profile />
            </PageTransition>
          }
        />
        <Route
          path="/privacy"
          element={
            <PageTransition>
              <PrivacyPolicy />
            </PageTransition>
          }
        />
        <Route
          path="/privacy-policy"
          element={
            <PageTransition>
              <PrivacyPolicy />
            </PageTransition>
          }
        />
        <Route
          path="/anniversary"
          element={
            <PageTransition>
              <Anniversary />
            </PageTransition>
          }
        />
        <Route
          path="/enthronement-sunday"
          element={
            <PageTransition>
              <EnthronementSunday />
            </PageTransition>
          }
        />
        <Route
          path="/program-agenda"
          element={
            <PageTransition>
              <ProgramAgenda />
            </PageTransition>
          }
        />
        <Route
          path="/camp-meeting"
          element={
            <PageTransition>
              <CampMeeting />
            </PageTransition>
          }
        />
        <Route
          path="/camp-feedback"
          element={
            <PageTransition>
              <CampFeedback />
            </PageTransition>
          }
        />
        <Route
          path="/onboarding/communities"
          element={
            <PageTransition>
              <OnboardingCommunities />
            </PageTransition>
          }
        />
        <Route
          path="/check-in/:serviceId"
          element={
            <PageTransition>
              <CheckIn />
            </PageTransition>
          }
        />
        <Route
          path="/21-days"
          element={
            <PageTransition>
              <TwentyOneDays />
            </PageTransition>
          }
        />
        <Route
          path="/talent-pool"
          element={
            <PageTransition>
              <TalentPool />
            </PageTransition>
          }
        />
        <Route
          path="/talent-pool/opportunities"
          element={
            <PageTransition>
              <TalentOpportunities />
            </PageTransition>
          }
        />
        <Route
          path="/talent-pool/opportunities/:id"
          element={
            <PageTransition>
              <TalentOpportunities />
            </PageTransition>
          }
        />
        <Route
          path="/leader/:token"
          element={
            <PageTransition>
              <LeaderPortal />
            </PageTransition>
          }
        />
        <Route
          path="/confirm/:token"
          element={
            <PageTransition>
              <ConsentConfirm />
            </PageTransition>
          }
        />
        <Route
          path="/unsubscribe/:token"
          element={
            <PageTransition>
              <ConsentUnsubscribe />
            </PageTransition>
          }
        />
        <Route
          path="/admin/print/:serviceId"
          element={
            <PageTransition>
              <ServicePrint />
            </PageTransition>
          }
        />
        <Route
          path="/admin"
          element={
            <PageTransition>
              <AdminDashboard />
            </PageTransition>
          }
        />
        <Route
          path="*"
          element={
            <PageTransition>
              <NotFound />
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
  );
};
