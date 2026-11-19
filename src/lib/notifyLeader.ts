import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Emails a leader after people are assigned to them. The assignment itself has
// already been saved, so a failure here is reported but never undoes it.
export async function notifyLeaderOfAssignment(leaderId: string, caseIds: string[]): Promise<void> {
  if (caseIds.length === 0) return;
  const { data, error } = await supabase.functions.invoke("notify-leader-assignment", {
    body: { leader_id: leaderId, case_ids: caseIds },
  });
  if (error || data?.error) {
    toast.error(`Assigned, but the leader could not be emailed: ${data?.error ?? "please tell them directly"}`);
    return;
  }
  if (data?.sent) toast.success("The leader has been emailed");
}

// Sends a sample assignment email, with made-up people, to the address given.
export async function sendAssignmentSample(to: string, many: boolean): Promise<boolean> {
  const { data, error } = await supabase.functions.invoke("notify-leader-assignment", {
    body: { test_to: to, sample: many ? 2 : 1 },
  });
  if (error || data?.error) {
    toast.error(data?.error ?? "Could not send the sample");
    return false;
  }
  toast.success(`Sample sent to ${to}`);
  return true;
}
