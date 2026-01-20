import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Clock, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  RefreshCw,
  Timer
} from "lucide-react";
import { format, differenceInDays, addDays } from "date-fns";

interface ReminderSchedule {
  id: string;
  name: string;
  type: "7d" | "3d" | "1d";
  description: string;
  cronSchedule: string;
  sendDate: Date | null;
  status: "pending" | "ready" | "sent" | "passed";
}

const EVENT_DATE = new Date("2025-01-24T09:00:00+01:00");

export function ScheduledRemindersWidget() {
  const [reminders, setReminders] = useState<ReminderSchedule[]>([]);
  const [daysUntilEvent, setDaysUntilEvent] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const calculateReminders = () => {
    setLoading(true);
    const now = new Date();
    const daysUntil = differenceInDays(EVENT_DATE, now);
    setDaysUntilEvent(daysUntil);

    // Calculate send dates and statuses
    const sevenDayDate = addDays(EVENT_DATE, -7);
    const threeDayDate = addDays(EVENT_DATE, -3);
    const oneDayDate = addDays(EVENT_DATE, -1);

    const getStatus = (sendDate: Date, reminderDays: number): ReminderSchedule["status"] => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const sendDay = new Date(sendDate);
      sendDay.setHours(0, 0, 0, 0);

      if (daysUntil < 0) return "passed";
      if (daysUntil <= reminderDays - 1) return "sent"; // Assume sent if we're past the window
      if (daysUntil >= reminderDays - 1 && daysUntil <= reminderDays + 1) return "ready";
      return "pending";
    };

    const scheduledReminders: ReminderSchedule[] = [
      {
        id: "7d",
        name: "7-Day Reminder",
        type: "7d",
        description: "One week before the event",
        cronSchedule: "Daily at 8:00 AM WAT",
        sendDate: sevenDayDate,
        status: getStatus(sevenDayDate, 7),
      },
      {
        id: "3d",
        name: "3-Day Reminder",
        type: "3d",
        description: "Three days before the event",
        cronSchedule: "Daily at 8:00 AM WAT",
        sendDate: threeDayDate,
        status: getStatus(threeDayDate, 3),
      },
      {
        id: "1d",
        name: "1-Day Reminder",
        type: "1d",
        description: "Day before the event (tomorrow!)",
        cronSchedule: "Daily at 8:00 AM WAT",
        sendDate: oneDayDate,
        status: getStatus(oneDayDate, 1),
      },
    ];

    setReminders(scheduledReminders);
    setLoading(false);
  };

  useEffect(() => {
    calculateReminders();
    // Refresh every minute
    const interval = setInterval(calculateReminders, 60000);
    return () => clearInterval(interval);
  }, []);

  const getStatusBadge = (status: ReminderSchedule["status"]) => {
    switch (status) {
      case "ready":
        return (
          <Badge className="bg-green-500 hover:bg-green-600 gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Ready to Send
          </Badge>
        );
      case "sent":
        return (
          <Badge variant="secondary" className="gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Completed
          </Badge>
        );
      case "passed":
        return (
          <Badge variant="outline" className="text-muted-foreground gap-1">
            <XCircle className="h-3 w-3" />
            Event Passed
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" />
            Scheduled
          </Badge>
        );
    }
  };

  const getEventStatusMessage = () => {
    if (daysUntilEvent < 0) {
      return {
        icon: <CheckCircle2 className="h-5 w-5 text-muted-foreground" />,
        message: `Event completed ${Math.abs(daysUntilEvent)} days ago`,
        color: "text-muted-foreground",
      };
    }
    if (daysUntilEvent === 0) {
      return {
        icon: <AlertCircle className="h-5 w-5 text-green-500" />,
        message: "🎉 Event is TODAY!",
        color: "text-green-500",
      };
    }
    if (daysUntilEvent === 1) {
      return {
        icon: <AlertCircle className="h-5 w-5 text-orange-500" />,
        message: "Event is TOMORROW!",
        color: "text-orange-500",
      };
    }
    return {
      icon: <Timer className="h-5 w-5 text-primary" />,
      message: `${daysUntilEvent} days until event`,
      color: "text-primary",
    };
  };

  const eventStatus = getEventStatusMessage();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Automated Reminder Schedule
            </CardTitle>
            <CardDescription>
              Cron jobs run daily at 8:00 AM WAT and send reminders when timing is appropriate
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={calculateReminders}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Event Countdown */}
        <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
          {eventStatus.icon}
          <div>
            <p className={`font-semibold ${eventStatus.color}`}>{eventStatus.message}</p>
            <p className="text-sm text-muted-foreground">
              Future Force: Marketplace Impact • January 24-25, 2025
            </p>
          </div>
        </div>

        {/* Reminder Schedule Table */}
        <div className="space-y-3">
          {reminders.map((reminder) => (
            <div
              key={reminder.id}
              className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-full bg-primary/10">
                  <Calendar className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">{reminder.name}</h4>
                  <p className="text-sm text-muted-foreground">{reminder.description}</p>
                  {reminder.sendDate && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Scheduled for: {format(reminder.sendDate, "EEEE, MMMM d, yyyy")}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                {getStatusBadge(reminder.status)}
                <span className="text-xs text-muted-foreground">{reminder.cronSchedule}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Info Box */}
        <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-600 dark:text-blue-400">How it works</p>
              <p className="text-muted-foreground mt-1">
                The cron job runs every day at 8:00 AM Nigerian time. It checks the event date
                and only sends reminders when the timing is appropriate (e.g., 7-day reminder
                only sends when the event is 6-8 days away). This prevents accidental early or
                late reminders.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
