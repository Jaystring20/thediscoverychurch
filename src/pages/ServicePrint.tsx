import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Loader2, Printer } from "lucide-react";
import { format } from "date-fns";

interface Service {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
}

const BLANK_ROWS = 40;

// Printable check-in sheet for one service: a QR code to scan, plus a blank list
// for greeters to fill in by hand when the phone or the internet is not available.
export default function ServicePrint() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!serviceId) return;
      const { data } = await supabase
        .from("services")
        .select("id, title, starts_at, ends_at")
        .eq("id", serviceId)
        .maybeSingle();
      setService(data as Service | null);
      setLoading(false);
    };
    load();
  }, [serviceId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center text-muted-foreground">
        This service could not be loaded. Sign in as an admin and try again.
      </div>
    );
  }

  const checkInUrl = `${window.location.origin}/check-in/${service.id}`;

  return (
    <div className="min-h-screen bg-white p-6 text-black print:p-0">
      <div className="mb-4 flex justify-end print:hidden">
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4 mr-2" />
          Print
        </Button>
      </div>

      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-6 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold">{service.title}</h1>
            <p className="text-sm">
              {format(new Date(service.starts_at), "EEEE, MMMM d, yyyy")} •{" "}
              {format(new Date(service.starts_at), "HH:mm")} to {format(new Date(service.ends_at), "HH:mm")}
            </p>
            <p className="mt-2 text-sm font-semibold">Scan to check in</p>
            <p className="break-all text-xs">{checkInUrl}</p>
          </div>
          <QRCodeSVG value={checkInUrl} size={160} />
        </div>

        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-black text-left">
              <th className="w-10 py-2">#</th>
              <th className="py-2">Full name</th>
              <th className="py-2">Phone</th>
              <th className="w-24 py-2">Member / New</th>
              <th className="w-32 py-2">Signature</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: BLANK_ROWS }, (_, i) => (
              <tr key={i} className="h-8 border-b border-gray-300">
                <td className="py-1 text-gray-500">{i + 1}</td>
                <td />
                <td />
                <td />
                <td />
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-4 text-xs text-gray-600">
          Enter manual check-ins on the Services tab in the admin dashboard within 48 hours of the service.
        </p>
      </div>
    </div>
  );
}
