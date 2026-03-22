import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/twilio";
const FEEDBACK_URL = "https://thediscoverychurch.lovable.app/camp-feedback";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) {
    return new Response(JSON.stringify({ error: "LOVABLE_API_KEY is not configured" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const TWILIO_API_KEY = Deno.env.get("TWILIO_API_KEY");
  if (!TWILIO_API_KEY) {
    return new Response(
      JSON.stringify({ error: "Twilio is not connected. Please link the Twilio connector first." }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const TWILIO_WHATSAPP_FROM = Deno.env.get("TWILIO_WHATSAPP_FROM");
  if (!TWILIO_WHATSAPP_FROM) {
    return new Response(
      JSON.stringify({ error: "TWILIO_WHATSAPP_FROM secret is not set. Add your WhatsApp sender number." }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const { registrants } = await req.json();

    if (!Array.isArray(registrants) || registrants.length === 0) {
      return new Response(JSON.stringify({ error: "No registrants provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let sent = 0;
    let failed = 0;

    for (const reg of registrants) {
      if (!reg.phone) {
        failed++;
        continue;
      }

      // Normalize phone number - ensure it starts with +
      let phone = reg.phone.replace(/\s+/g, "");
      if (!phone.startsWith("+")) {
        // Assume Nigerian number if no country code
        phone = phone.startsWith("0") ? `+234${phone.slice(1)}` : `+234${phone}`;
      }

      const message = `Hi ${reg.name} 👋,\n\nThank you for attending Camp Meeting! We'd love to hear your feedback — it only takes 2 minutes:\n\n${FEEDBACK_URL}\n\nYour input helps us make the next one even better! 🙏`;

      try {
        const response = await fetch(`${GATEWAY_URL}/Messages.json`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "X-Connection-Api-Key": TWILIO_API_KEY,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            To: `whatsapp:${phone}`,
            From: `whatsapp:${TWILIO_WHATSAPP_FROM}`,
            Body: message,
          }),
        });

        if (response.ok) {
          sent++;
        } else {
          const errData = await response.json();
          console.error(`Failed to send to ${phone}:`, errData);
          failed++;
        }
      } catch (e) {
        console.error(`Error sending to ${phone}:`, e);
        failed++;
      }
    }

    return new Response(JSON.stringify({ sent, failed, total: registrants.length }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
