import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, isPending } = await req.json();
    if (!email) {
      return new Response(JSON.stringify({ error: "Email required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      return new Response(JSON.stringify({ error: "RESEND_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resend = new Resend(resendApiKey);
    const appUrl = "https://thediscoverychurch.lovable.app";

    const ctaUrl = isPending ? `${appUrl}/auth` : `${appUrl}/admin`;
    const ctaLabel = isPending ? "Create Account →" : "Sign in to Admin Dashboard →";
    const mainMessage = isPending
      ? "You've been invited as a <strong>Camp Coordinator</strong> for The Discovery Church Camp Meeting. Create your account first, and your coordinator access will be activated automatically."
      : "You've been added as a <strong>Camp Coordinator</strong> for The Discovery Church Camp Meeting. You can now manage registrations, dorm assignments, and activity teams.";

    const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #6B21A8, #4338CA); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
    .cta { display: inline-block; background: #6B21A8; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 20px; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
    h1 { margin: 0; font-size: 24px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 Camp Coordinator Access</h1>
      <p style="margin: 10px 0 0 0; opacity: 0.9;">The Discovery Church Camp Meeting</p>
    </div>
    <div class="content">
      <p>Hello,</p>
      <p>${mainMessage}</p>
      <p style="text-align: center;">
        <a href="${ctaUrl}" class="cta">${ctaLabel}</a>
      </p>
      ${isPending ? '<p style="color: #666; font-size: 13px;">Once you create your account with this email address, your coordinator access will be granted automatically.</p>' : ''}
      <p>Best regards,<br><strong>The Discovery Church</strong></p>
    </div>
    <div class="footer">
      <p>The Discovery Church</p>
    </div>
  </div>
</body>
</html>`;

    const emailResponse = await resend.emails.send({
      from: "The Discovery Church <admin@thediscoverylagos.org>",
      to: [email],
      subject: "You've been added as a Camp Coordinator",
      html,
    });

    console.log("Coordinator notification sent:", emailResponse);

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error sending coordinator notification:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
