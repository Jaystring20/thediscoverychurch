import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Users, CalendarCheck, Calendar, Loader2, Mail, FileText, Video, Tent, UsersRound, ClipboardList, HeartHandshake, Contact, Radio, Flame, HeartPulse, Sparkles, ChevronDown } from "lucide-react";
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

const NAV_GROUPS = [
  {
    label: "People",
    items: [
      { value: "users", label: "Users & roles", icon: Users },
      { value: "contacts", label: "Contacts", icon: Contact },
      { value: "followup", label: "Follow-up", icon: HeartHandshake },
      { value: "care", label: "Care", icon: HeartPulse },
      { value: "communities", label: "Communities", icon: UsersRound },
    ],
  },
  {
    label: "Sundays",
    items: [
      { value: "serviceday", label: "Service Day", icon: Radio },
      { value: "services", label: "Services", icon: ClipboardList },
    ],
  },
  {
    label: "Events",
    items: [
      { value: "events", label: "Events", icon: Calendar },
      { value: "registrations", label: "Registrations", icon: CalendarCheck },
      { value: "camp", label: "Camp", icon: Tent },
    ],
  },
  {
    label: "Content",
    items: [
      { value: "content", label: "Site content", icon: FileText },
      { value: "sermons", label: "Sermons", icon: Video },
      { value: "newsletter", label: "Newsletter", icon: Mail },
    ],
  },
  {
    label: "Programmes",
    items: [
      { value: "talent", label: "Talent Pool", icon: Sparkles },
      { value: "prayer21", label: "21 Days", icon: Flame },
    ],
  },
];
const ALL_TABS = NAV_GROUPS.flatMap((g) => g.items);

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isCampCoordinator, setIsCampCoordinator] = useState(false);
  const [isLeaderOnly, setIsLeaderOnly] = useState(false);
  // The open section lives in the URL (?tab=care) so reloads and shared links land in the same place.
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab") ?? "";
  const tab = isCampCoordinator ? "camp" : ALL_TABS.some((t) => t.value === requested) ? requested : "users";
  const current = ALL_TABS.find((t) => t.value === tab);
  const setTab = (value: string) => {
    setParams((p) => {
      const next = new URLSearchParams(p);
      next.set("tab", value);
      return next;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
      <div className="container mx-auto max-w-7xl px-4 py-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold mb-1">Admin Dashboard</h1>
            <p className="text-muted-foreground">Everything for running The Discovery, in one place</p>
          </div>
        </div>

        <Tabs value={tab} onValueChange={setTab} orientation="vertical" className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
          {!isCampCoordinator && (
            <>
              {/* Phones and tablets: one picker instead of a row of cut-off tabs */}
              <div className="sticky top-16 z-20 -mx-4 mb-6 border-b bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
                <label htmlFor="admin-section" className="sr-only">Section</label>
                <div className="relative">
                  {current && <current.icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />}
                  <select
                    id="admin-section"
                    value={tab}
                    onChange={(e) => setTab(e.target.value)}
                    className="h-11 w-full appearance-none rounded-lg border border-input bg-card pl-10 pr-10 text-sm font-medium"
                  >
                    {NAV_GROUPS.map((g) => (
                      <optgroup key={g.label} label={g.label}>
                        {g.items.map((i) => (
                          <option key={i.value} value={i.value}>
                            {i.label}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>

              {/* Desktop: grouped side menu */}
              <aside className="hidden lg:block">
                <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 pr-1">
                  <TabsList className="flex h-auto w-full flex-col items-stretch gap-5 bg-transparent p-0">
                    {NAV_GROUPS.map((g) => (
                      <div key={g.label} className="space-y-1">
                        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{g.label}</p>
                        {g.items.map((i) => (
                          <TabsTrigger
                            key={i.value}
                            value={i.value}
                            className="w-full justify-start gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none"
                          >
                            <i.icon className="h-4 w-4 shrink-0" />
                            {i.label}
                          </TabsTrigger>
                        ))}
                      </div>
                    ))}
                  </TabsList>
                </div>
              </aside>
            </>
          )}

          <div className={`min-w-0 ${isCampCoordinator ? "lg:col-span-2" : ""}`}>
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
          </div>
        </Tabs>
      </div>
    </MainLayout>
  );
}
