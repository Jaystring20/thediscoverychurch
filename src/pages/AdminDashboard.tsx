import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Users, CalendarCheck, Calendar, Loader2, Mail, FileText, Video, Tent, UsersRound, ClipboardList, HeartHandshake, Contact, Radio, Flame, HeartPulse, Sparkles } from "lucide-react";
import { UserManagement } from "@/components/admin/UserManagement";
import { RegistrationsManagement } from "@/components/admin/RegistrationsManagement";
import { EventsManagement } from "@/components/admin/EventsManagement";
import { NewsletterSubscribersManagement } from "@/components/admin/NewsletterSubscribersManagement";
import { ContentManagement } from "@/components/admin/ContentManagement";
import { SermonsManagement } from "@/components/admin/SermonsManagement";
import { CampManagement } from "@/components/admin/CampManagement";
import { CommunitiesManagement } from "@/components/admin/CommunitiesManagement";
import { ServicesManagement } from "@/components/admin/ServicesManagement";
import { FollowUpManagement } from "@/components/admin/FollowUpManagement";
import { ContactsManagement } from "@/components/admin/ContactsManagement";
import { ServiceDayHub } from "@/components/admin/ServiceDayHub";
import { PeopleToCare } from "@/components/admin/PeopleToCare";
import { TalentPoolManagement } from "@/components/admin/TalentPoolManagement";
import { TalentOpportunitiesManagement } from "@/components/admin/TalentOpportunitiesManagement";
import { PrayerDaysManagement } from "@/components/admin/PrayerDaysManagement";

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isCampCoordinator, setIsCampCoordinator] = useState(false);
  const [isLeaderOnly, setIsLeaderOnly] = useState(false);

  // Check admin, camp_coordinator, and leader roles
  useEffect(() => {
    const checkRoles = async () => {
      if (!user) {
        setIsAdmin(false);
        return;
      }

      const [adminRes, coordRes, leaderRes] = await Promise.all([
        supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' }),
        supabase.rpc('has_role', { _user_id: user.id, _role: 'camp_coordinator' as any }),
        supabase.rpc('has_role', { _user_id: user.id, _role: 'leader' as any }),
      ]);

      const admin = adminRes.data === true;
      const coord = coordRes.data === true;
      const leader = leaderRes.data === true;
      setIsAdmin(admin || coord || leader);
      setIsCampCoordinator(coord && !admin);
      setIsLeaderOnly(leader && !admin && !coord);
    };

    if (!authLoading) {
      checkRoles();
    }
  }, [user, authLoading]);

  // Auth loading state
  if (authLoading || isAdmin === null) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  // Not authenticated
  if (!user) {
    return (
      <MainLayout>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <Shield className="h-16 w-16 text-muted-foreground" />
          <h1 className="text-2xl font-bold">Authentication Required</h1>
          <p className="text-muted-foreground">Please sign in to access the admin dashboard.</p>
          <Button onClick={() => navigate('/auth')}>Sign In</Button>
        </div>
      </MainLayout>
    );
  }

  // Not admin
  if (!isAdmin) {
    return (
      <MainLayout>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <Shield className="h-16 w-16 text-destructive" />
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </MainLayout>
    );
  }

  // Leaders see only the follow-up cases assigned to them.
  if (isLeaderOnly) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-24 space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">My follow-up</h1>
            <p className="text-muted-foreground">The people assigned to you</p>
          </div>
          <FollowUpManagement isAdmin={false} />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-24">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, roles, and event registrations</p>
        </div>

        <Tabs defaultValue={isCampCoordinator ? "camp" : "users"} className="space-y-6">
          {!isCampCoordinator && (
            <TabsList className="flex w-full max-w-5xl overflow-x-auto [&>*]:shrink-0">
              <TabsTrigger value="users" className="gap-2">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Users</span>
              </TabsTrigger>
              <TabsTrigger value="content" className="gap-2">
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">Content</span>
              </TabsTrigger>
              <TabsTrigger value="sermons" className="gap-2">
                <Video className="h-4 w-4" />
                <span className="hidden sm:inline">Sermons</span>
              </TabsTrigger>
              <TabsTrigger value="events" className="gap-2">
                <Calendar className="h-4 w-4" />
                <span className="hidden sm:inline">Events</span>
              </TabsTrigger>
              <TabsTrigger value="registrations" className="gap-2">
                <CalendarCheck className="h-4 w-4" />
                <span className="hidden sm:inline">Reg.</span>
              </TabsTrigger>
              <TabsTrigger value="newsletter" className="gap-2">
                <Mail className="h-4 w-4" />
                <span className="hidden sm:inline">Newsletter</span>
              </TabsTrigger>
              <TabsTrigger value="communities" className="gap-2">
                <UsersRound className="h-4 w-4" />
                <span className="hidden sm:inline">Communities</span>
              </TabsTrigger>
              <TabsTrigger value="serviceday" className="gap-2">
                <Radio className="h-4 w-4" />
                <span className="hidden sm:inline">Service Day</span>
              </TabsTrigger>
              <TabsTrigger value="care" className="gap-2">
                <HeartPulse className="h-4 w-4" />
                <span className="hidden sm:inline">Care</span>
              </TabsTrigger>
              <TabsTrigger value="talent" className="gap-2">
                <Sparkles className="h-4 w-4" />
                <span className="hidden sm:inline">Talent Pool</span>
              </TabsTrigger>
              <TabsTrigger value="prayer21" className="gap-2">
                <Flame className="h-4 w-4" />
                <span className="hidden sm:inline">21 Days</span>
              </TabsTrigger>
              <TabsTrigger value="services" className="gap-2">
                <ClipboardList className="h-4 w-4" />
                <span className="hidden sm:inline">Services</span>
              </TabsTrigger>
              <TabsTrigger value="followup" className="gap-2">
                <HeartHandshake className="h-4 w-4" />
                <span className="hidden sm:inline">Follow-up</span>
              </TabsTrigger>
              <TabsTrigger value="contacts" className="gap-2">
                <Contact className="h-4 w-4" />
                <span className="hidden sm:inline">Contacts</span>
              </TabsTrigger>
              <TabsTrigger value="camp" className="gap-2">
                <Tent className="h-4 w-4" />
                <span className="hidden sm:inline">Camp</span>
              </TabsTrigger>
            </TabsList>
          )}

          {!isCampCoordinator && (
            <>
              <TabsContent value="users">
                <UserManagement />
              </TabsContent>
              <TabsContent value="content">
                <ContentManagement />
              </TabsContent>
              <TabsContent value="sermons">
                <SermonsManagement />
              </TabsContent>
              <TabsContent value="events">
                <EventsManagement />
              </TabsContent>
              <TabsContent value="registrations">
                <RegistrationsManagement />
              </TabsContent>
              <TabsContent value="newsletter">
                <NewsletterSubscribersManagement />
              </TabsContent>
              <TabsContent value="communities">
                <CommunitiesManagement />
              </TabsContent>
              <TabsContent value="serviceday">
                <ServiceDayHub />
              </TabsContent>
              <TabsContent value="care">
                <PeopleToCare />
              </TabsContent>
              <TabsContent value="talent">
                <Tabs defaultValue="people" className="space-y-4">
                  <TabsList>
                    <TabsTrigger value="people">People</TabsTrigger>
                    <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
                  </TabsList>
                  <TabsContent value="people">
                    <TalentPoolManagement />
                  </TabsContent>
                  <TabsContent value="opportunities">
                    <TalentOpportunitiesManagement />
                  </TabsContent>
                </Tabs>
              </TabsContent>
              <TabsContent value="prayer21">
                <PrayerDaysManagement />
              </TabsContent>
              <TabsContent value="services">
                <ServicesManagement />
              </TabsContent>
              <TabsContent value="followup">
                <FollowUpManagement isAdmin={true} />
              </TabsContent>
              <TabsContent value="contacts">
                <ContactsManagement />
              </TabsContent>
            </>
          )}

          <TabsContent value="camp">
            <CampManagement isAdmin={!isCampCoordinator} />
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
