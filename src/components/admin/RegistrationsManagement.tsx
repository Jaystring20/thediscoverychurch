import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Mail, 
  Search, 
  Send, 
  Users, 
  CheckCircle2, 
  Clock,
  Loader2,
  Heart
} from "lucide-react";
import { format } from "date-fns";
import { ScheduledRemindersWidget } from "./ScheduledRemindersWidget";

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
  thankyou_email_sent: boolean | null;
  created_at: string | null;
}

export function RegistrationsManagement() {
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sendingReminder, setSendingReminder] = useState<string | null>(null);
  const [sendingThankYou, setSendingThankYou] = useState(false);

  const fetchRegistrations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("event_registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching registrations:", error);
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

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const sendBulkReminder = async (reminderType: string) => {
    setSendingReminder(reminderType);

    try {
      const { data, error } = await supabase.functions.invoke("send-bulk-reminder", {
        body: { reminderType },
      });

      if (error) throw error;

      toast({
        title: "Reminders Sent",
        description: `Successfully sent ${data.sent} ${reminderType} reminders. ${data.failed} failed.`,
      });

      // Refresh registrations
      await fetchRegistrations();
    } catch (error: any) {
      console.error("Error sending reminders:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send reminders",
        variant: "destructive",
      });
    } finally {
      setSendingReminder(null);
    }
  };

  const sendThankYouEmail = async () => {
    setSendingThankYou(true);

    try {
      const { data, error } = await supabase.functions.invoke("send-thankyou-email", {
        body: { sendToAll: true },
      });

      if (error) throw error;

      toast({
        title: "Thank You Emails Sent",
        description: `Successfully sent ${data.sent} thank you emails. ${data.failed} failed.`,
      });

      // Refresh registrations to update tracking status
      await fetchRegistrations();
    } catch (error: any) {
      console.error("Error sending thank you emails:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send thank you emails",
        variant: "destructive",
      });
    } finally {
      setSendingThankYou(false);
    }
  };

  const filteredRegistrations = registrations.filter(
    (reg) =>
      reg.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (reg.event_name && reg.event_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Stats
  const totalRegistrations = registrations.length;
  const remindersSent7d = registrations.filter((r) => r.reminder_sent_7d).length;
  const remindersSent3d = registrations.filter((r) => r.reminder_sent_3d).length;
  const remindersSent1d = registrations.filter((r) => r.reminder_sent_1d).length;
  const thankYouSent = registrations.filter((r) => r.thankyou_email_sent).length;
  const thankYouPending = totalRegistrations - thankYouSent;

  return (
    <div className="space-y-6">
      {/* Scheduled Reminders Widget */}
      <ScheduledRemindersWidget />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
        <Card className="border-amber-200 dark:border-amber-800">
          <CardHeader className="pb-2">
            <CardDescription>Thank You Emails Sent</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              <Heart className="h-6 w-6 text-amber-500" />
              {thankYouSent}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Manual Reminder Triggers */}
      <Card>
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
              onClick={() => sendBulkReminder("7d")}
              disabled={sendingReminder !== null}
              variant="outline"
              className="gap-2"
            >
              {sendingReminder === "7d" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Clock className="h-4 w-4" />
              )}
              Send 7-Day Reminders
            </Button>
            <Button
              onClick={() => sendBulkReminder("3d")}
              disabled={sendingReminder !== null}
              variant="outline"
              className="gap-2"
            >
              {sendingReminder === "3d" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Clock className="h-4 w-4" />
              )}
              Send 3-Day Reminders
            </Button>
            <Button
              onClick={() => sendBulkReminder("1d")}
              disabled={sendingReminder !== null}
              variant="outline"
              className="gap-2"
            >
              {sendingReminder === "1d" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Clock className="h-4 w-4" />
              )}
              Send 1-Day Reminders
            </Button>
            <Button
              onClick={() => sendBulkReminder("custom")}
              disabled={sendingReminder !== null}
              className="gap-2"
            >
              {sendingReminder === "custom" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send Custom Reminder to All
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Post-Event Communications */}
      <Card className="border-amber-200 dark:border-amber-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-amber-500" />
            Post-Event Communications
          </CardTitle>
          <CardDescription>
          Send thank you emails to all event registrants after the event
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-center">
            <Button
              onClick={sendThankYouEmail}
              disabled={sendingThankYou || sendingReminder !== null || thankYouPending === 0}
              className="gap-2 bg-amber-600 hover:bg-amber-700 text-white"
            >
              {sendingThankYou ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Heart className="h-4 w-4" />
              )}
              Send Thank You Email to All
            </Button>
            {thankYouPending > 0 ? (
              <Badge variant="secondary" className="text-amber-600">
                {thankYouPending} pending
              </Badge>
            ) : (
              <Badge variant="outline" className="text-green-600">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                All sent
              </Badge>
            )}
            <p className="text-sm text-muted-foreground">
              Sends personalized thank you emails with Enthronement Sunday invite, Marketplace Manual link, and conference replay.
            </p>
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
              {searchTerm
                ? "No registrations found matching your search."
                : "No registrations yet."}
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
                    <TableHead className="text-center">TY</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrations.map((reg) => (
                    <TableRow key={reg.id}>
                      <TableCell className="font-medium">{reg.full_name}</TableCell>
                      <TableCell>{reg.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{reg.event_name || "N/A"}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {reg.created_at
                          ? format(new Date(reg.created_at), "MMM d, yyyy")
                          : "N/A"}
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
                      <TableCell className="text-center">
                        {reg.thankyou_email_sent ? (
                          <CheckCircle2 className="h-4 w-4 text-amber-500 mx-auto" />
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
  );
}
