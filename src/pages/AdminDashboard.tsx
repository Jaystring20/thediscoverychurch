import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Mail, 
  RefreshCw, 
  Search, 
  Send, 
  Users, 
  CheckCircle2, 
  Clock,
  Shield,
  Loader2
} from "lucide-react";
import { format } from "date-fns";

interface Registration {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  event_name: string | null;
  age_range: string | null;
  career_stage: string | null;
  attending_days: string[] | null;
  reminder_sent_7d: boolean | null;
  reminder_sent_3d: boolean | null;
  reminder_sent_1d: boolean | null;
  confirmation_sent: boolean | null;
  created_at: string | null;
}

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sendingReminder, setSendingReminder] = useState<string | null>(null);

  // Check admin role
  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user) {
        setIsAdmin(false);
        return;
      }

      const { data, error } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      if (error) {
        console.error('Error checking admin role:', error);
        setIsAdmin(false);
      } else {
        setIsAdmin(data);
      }
    };

    if (!authLoading) {
      checkAdminRole();
    }
  }, [user, authLoading]);

  // Fetch registrations
  useEffect(() => {
    const fetchRegistrations = async () => {
      if (!isAdmin) return;

      setLoading(true);
      const { data, error } = await supabase
        .from('event_registrations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching registrations:', error);
        toast({
          title: "Error",
          description: "Failed to fetch registrations",
          variant: "destructive",
        });
      } else {
        setRegistrations(data || []);
      }
      setLoading(false);
    };

    if (isAdmin) {
      fetchRegistrations();
    }
  }, [isAdmin, toast]);

  // Send bulk reminder
  const sendBulkReminder = async (reminderType: string) => {
    setSendingReminder(reminderType);
    
    try {
      const { data, error } = await supabase.functions.invoke('send-bulk-reminder', {
        body: { reminderType }
      });

      if (error) throw error;

      toast({
        title: "Reminders Sent",
        description: `Successfully sent ${data.sent} ${reminderType} reminders. ${data.failed} failed.`,
      });

      // Refresh registrations to show updated status
      const { data: refreshedData } = await supabase
        .from('event_registrations')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (refreshedData) {
        setRegistrations(refreshedData);
      }
    } catch (error: any) {
      console.error('Error sending reminders:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to send reminders",
        variant: "destructive",
      });
    } finally {
      setSendingReminder(null);
    }
  };

  // Filter registrations by search term
  const filteredRegistrations = registrations.filter(reg => 
    reg.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    reg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (reg.event_name && reg.event_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Stats
  const totalRegistrations = registrations.length;
  const remindersSent7d = registrations.filter(r => r.reminder_sent_7d).length;
  const remindersSent3d = registrations.filter(r => r.reminder_sent_3d).length;
  const remindersSent1d = registrations.filter(r => r.reminder_sent_1d).length;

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

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-24">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage event registrations and send reminder emails</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Registrations</CardDescription>
              <CardTitle className="text-3xl flex items-center gap-2">
                <Users className="h-6 w-6 text-primary" />
                {totalRegistrations}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>7-Day Reminders Sent</CardDescription>
              <CardTitle className="text-3xl flex items-center gap-2">
                <Mail className="h-6 w-6 text-blue-500" />
                {remindersSent7d}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>3-Day Reminders Sent</CardDescription>
              <CardTitle className="text-3xl flex items-center gap-2">
                <Mail className="h-6 w-6 text-orange-500" />
                {remindersSent3d}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>1-Day Reminders Sent</CardDescription>
              <CardTitle className="text-3xl flex items-center gap-2">
                <Mail className="h-6 w-6 text-green-500" />
                {remindersSent1d}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Manual Reminder Triggers */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              Send Reminder Emails
            </CardTitle>
            <CardDescription>
              Manually trigger reminder emails for all eligible registrants
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button
                onClick={() => sendBulkReminder('7d')}
                disabled={sendingReminder !== null}
                variant="outline"
                className="gap-2"
              >
                {sendingReminder === '7d' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
                Send 7-Day Reminders
              </Button>
              <Button
                onClick={() => sendBulkReminder('3d')}
                disabled={sendingReminder !== null}
                variant="outline"
                className="gap-2"
              >
                {sendingReminder === '3d' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
                Send 3-Day Reminders
              </Button>
              <Button
                onClick={() => sendBulkReminder('1d')}
                disabled={sendingReminder !== null}
                variant="outline"
                className="gap-2"
              >
                {sendingReminder === '1d' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
                Send 1-Day Reminders
              </Button>
              <Button
                onClick={() => sendBulkReminder('custom')}
                disabled={sendingReminder !== null}
                className="gap-2"
              >
                {sendingReminder === 'custom' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Send Custom Reminder to All
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Registrations Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Event Registrations</CardTitle>
                <CardDescription>View and manage all event registrations</CardDescription>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search registrations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredRegistrations.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                {searchTerm ? "No registrations found matching your search." : "No registrations yet."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Event</TableHead>
                      <TableHead>Registered</TableHead>
                      <TableHead className="text-center">7d</TableHead>
                      <TableHead className="text-center">3d</TableHead>
                      <TableHead className="text-center">1d</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRegistrations.map((reg) => (
                      <TableRow key={reg.id}>
                        <TableCell className="font-medium">{reg.full_name}</TableCell>
                        <TableCell>{reg.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{reg.event_name || 'N/A'}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {reg.created_at ? format(new Date(reg.created_at), 'MMM d, yyyy') : 'N/A'}
                        </TableCell>
                        <TableCell className="text-center">
                          {reg.reminder_sent_7d ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500 mx-auto" />
                          ) : (
                            <Clock className="h-4 w-4 text-muted-foreground mx-auto" />
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {reg.reminder_sent_3d ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500 mx-auto" />
                          ) : (
                            <Clock className="h-4 w-4 text-muted-foreground mx-auto" />
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {reg.reminder_sent_1d ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500 mx-auto" />
                          ) : (
                            <Clock className="h-4 w-4 text-muted-foreground mx-auto" />
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
