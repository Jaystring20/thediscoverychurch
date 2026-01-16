import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface NotifyAllUsersParams {
  title: string;
  message: string;
  type?: "general" | "event" | "sermon" | "content" | "announcement";
  link?: string;
}

export function useNotifications() {
  const notifyAllUsers = async ({
    title,
    message,
    type = "general",
    link,
  }: NotifyAllUsersParams) => {
    try {
      const { error } = await supabase.rpc("create_notification_for_all_users", {
        _title: title,
        _message: message,
        _type: type,
        _link: link || null,
      });

      if (error) {
        console.error("Error sending notifications:", error);
        throw error;
      }

      toast({
        title: "Notifications sent",
        description: "All users have been notified.",
      });

      return { success: true };
    } catch (error) {
      console.error("Failed to send notifications:", error);
      toast({
        title: "Error",
        description: "Failed to send notifications.",
        variant: "destructive",
      });
      return { success: false, error };
    }
  };

  return { notifyAllUsers };
}
