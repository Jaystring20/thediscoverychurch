import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  History, 
  CheckCircle2, 
  XCircle, 
  RefreshCw,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface CronJobRun {
  runid: number;
  jobid: number;
  job_name: string;
  status: string;
  start_time: string;
  end_time: string;
  return_message: string;
  reminder_type: string;
}

interface CronJob {
  jobid: number;
  jobname: string;
  schedule: string;
  active: boolean;
}

export function CronJobHistoryWidget() {
  const [runs, setRuns] = useState<CronJobRun[]>([]);
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const fetchCronHistory = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: fnError } = await supabase.functions.invoke('get-cron-history');
      
      if (fnError) {
        throw fnError;
      }

      if (data?.success) {
        setJobs(data.jobs || []);
        setRuns(data.runs || []);
      } else {
        throw new Error(data?.error || 'Failed to fetch cron history');
      }
    } catch (err) {
      console.error('Error fetching cron history:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch cron history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCronHistory();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case "succeeded":
        return (
          <Badge className="bg-green-500 hover:bg-green-600 gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Success
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Failed
          </Badge>
        );
      case "running":
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3 animate-spin" />
            Running
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1">
            <AlertTriangle className="h-3 w-3" />
            {status || "Unknown"}
          </Badge>
        );
    }
  };

  const getReminderTypeBadge = (type: string) => {
    const typeMap: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
      "7d": { label: "7-Day", variant: "default" },
      "3d": { label: "3-Day", variant: "secondary" },
      "1d": { label: "1-Day", variant: "outline" },
    };
    const config = typeMap[type] || { label: type, variant: "outline" as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const parseReminderType = (command: string): string => {
    const match = command.match(/"reminderType":\s*"(\w+)"/);
    return match ? match[1] : "unknown";
  };

  // Group runs by date
  const groupedRuns = runs.reduce((acc, run) => {
    const date = format(new Date(run.start_time), "yyyy-MM-dd");
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(run);
    return acc;
  }, {} as Record<string, CronJobRun[]>);

  const sortedDates = Object.keys(groupedRuns).sort((a, b) => b.localeCompare(a));
  const recentRuns = runs.slice(0, 6);
  const successCount = runs.filter(r => r.status === "succeeded").length;
  const failedCount = runs.filter(r => r.status === "failed").length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Cron Job Execution History
            </CardTitle>
            <CardDescription>
              View past reminder job executions and their status
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchCronHistory}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {error ? (
          <div className="flex items-center gap-2 p-4 rounded-lg bg-destructive/10 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            <p>{error}</p>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-muted/50 text-center">
                <p className="text-2xl font-bold">{runs.length}</p>
                <p className="text-sm text-muted-foreground">Total Runs</p>
              </div>
              <div className="p-4 rounded-lg bg-green-500/10 text-center">
                <p className="text-2xl font-bold text-green-600">{successCount}</p>
                <p className="text-sm text-muted-foreground">Successful</p>
              </div>
              <div className="p-4 rounded-lg bg-destructive/10 text-center">
                <p className="text-2xl font-bold text-destructive">{failedCount}</p>
                <p className="text-sm text-muted-foreground">Failed</p>
              </div>
            </div>

            {/* Recent Executions */}
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Reminder</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Duration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentRuns.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        No cron job executions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentRuns.map((run) => {
                      const reminderType = parseReminderType(run.return_message || "");
                      const startTime = new Date(run.start_time);
                      const endTime = new Date(run.end_time);
                      const durationMs = endTime.getTime() - startTime.getTime();
                      
                      return (
                        <TableRow key={run.runid}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{format(startTime, "MMM d, h:mm a")}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(startTime, { addSuffix: true })}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>{getReminderTypeBadge(reminderType)}</TableCell>
                          <TableCell>{getStatusBadge(run.status)}</TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {durationMs}ms
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Expandable Full History */}
            {runs.length > 6 && (
              <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="w-full gap-2">
                    {isExpanded ? (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        Show Less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        Show All {runs.length} Executions
                      </>
                    )}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="space-y-4 mt-4">
                    {sortedDates.map((date) => (
                      <div key={date} className="space-y-2">
                        <h4 className="text-sm font-medium text-muted-foreground">
                          {format(new Date(date), "EEEE, MMMM d, yyyy")}
                        </h4>
                        <div className="space-y-1">
                          {groupedRuns[date].map((run) => {
                            const reminderType = parseReminderType(run.return_message || "");
                            const startTime = new Date(run.start_time);
                            
                            return (
                              <div
                                key={run.runid}
                                className="flex items-center justify-between p-2 rounded-lg bg-muted/30 text-sm"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="text-muted-foreground">
                                    {format(startTime, "h:mm:ss a")}
                                  </span>
                                  {getReminderTypeBadge(reminderType)}
                                </div>
                                {getStatusBadge(run.status)}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
