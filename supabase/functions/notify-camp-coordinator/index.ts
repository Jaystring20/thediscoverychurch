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
    const ctaLabel = isPending ? "Create Account →" : "Sign in to Camp Dashboard →";

    const stepsHtml = isPending
      ? `
      <div style="background: #f3f0ff; border-radius: 10px; padding: 24px; margin: 20px 0;">
        <h3 style="margin: 0 0 16px 0; color: #6B21A8; font-size: 16px;">🚀 Getting Started</h3>
        <table cellpadding="0" cellspacing="0" border="0" width="100%">
          <tr><td style="padding: 8px 0; vertical-align: top; width: 32px;"><span style="background: #6B21A8; color: white; border-radius: 50%; width: 24px; height: 24px; display: inline-block; text-align: center; line-height: 24px; font-size: 13px; font-weight: bold;">1</span></td><td style="padding: 8px 0 8px 12px;"><strong>Create your account</strong> using this exact email address (<em>${email}</em>)</td></tr>
          <tr><td style="padding: 8px 0; vertical-align: top;"><span style="background: #6B21A8; color: white; border-radius: 50%; width: 24px; height: 24px; display: inline-block; text-align: center; line-height: 24px; font-size: 13px; font-weight: bold;">2</span></td><td style="padding: 8px 0 8px 12px;">Your <strong>Camp Coordinator access activates automatically</strong> once you sign up</td></tr>
          <tr><td style="padding: 8px 0; vertical-align: top;"><span style="background: #6B21A8; color: white; border-radius: 50%; width: 24px; height: 24px; display: inline-block; text-align: center; line-height: 24px; font-size: 13px; font-weight: bold;">3</span></td><td style="padding: 8px 0 8px 12px;">Click your <strong>profile avatar</strong> (top-right corner) and select <strong>"Camp Dashboard"</strong></td></tr>
          <tr><td style="padding: 8px 0; vertical-align: top;"><span style="background: #6B21A8; color: white; border-radius: 50%; width: 24px; height: 24px; display: inline-block; text-align: center; line-height: 24px; font-size: 13px; font-weight: bold;">4</span></td><td style="padding: 8px 0 8px 12px;">A <strong>guided tour</strong> will walk you through every section on your first visit</td></tr>
        </table>
      </div>`
      : `
      <div style="background: #f3f0ff; border-radius: 10px; padding: 24px; margin: 20px 0;">
        <h3 style="margin: 0 0 16px 0; color: #6B21A8; font-size: 16px;">🚀 Getting Started</h3>
        <table cellpadding="0" cellspacing="0" border="0" width="100%">
          <tr><td style="padding: 8px 0; vertical-align: top; width: 32px;"><span style="background: #6B21A8; color: white; border-radius: 50%; width: 24px; height: 24px; display: inline-block; text-align: center; line-height: 24px; font-size: 13px; font-weight: bold;">1</span></td><td style="padding: 8px 0 8px 12px;"><strong>Sign in</strong> using the button below</td></tr>
          <tr><td style="padding: 8px 0; vertical-align: top;"><span style="background: #6B21A8; color: white; border-radius: 50%; width: 24px; height: 24px; display: inline-block; text-align: center; line-height: 24px; font-size: 13px; font-weight: bold;">2</span></td><td style="padding: 8px 0 8px 12px;">Click your <strong>profile avatar</strong> (top-right corner) and select <strong>"Camp Dashboard"</strong></td></tr>
          <tr><td style="padding: 8px 0; vertical-align: top;"><span style="background: #6B21A8; color: white; border-radius: 50%; width: 24px; height: 24px; display: inline-block; text-align: center; line-height: 24px; font-size: 13px; font-weight: bold;">3</span></td><td style="padding: 8px 0 8px 12px;">A <strong>guided tour</strong> will walk you through every section on your first visit</td></tr>
        </table>
      </div>`;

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
    .tab-card { background: white; border-radius: 8px; padding: 14px 16px; margin: 8px 0; border-left: 4px solid #6B21A8; }
    .tab-card h4 { margin: 0 0 4px 0; color: #6B21A8; font-size: 14px; }
    .tab-card p { margin: 0; font-size: 13px; color: #555; }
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
      <p>${isPending
        ? "You've been invited as a <strong>Camp Coordinator</strong> for The Discovery Church Camp Meeting. Follow the steps below to get started."
        : "You've been added as a <strong>Camp Coordinator</strong> for The Discovery Church Camp Meeting. You can now manage camp logistics from your dashboard."
      }</p>

      ${stepsHtml}

      <p style="text-align: center;">
        <a href="${ctaUrl}" class="cta">${ctaLabel}</a>
      </p>

      <div style="margin: 28px 0 16px 0;">
        <h3 style="margin: 0 0 12px 0; color: #333; font-size: 16px;">📋 What You Can Do</h3>
        <div class="tab-card">
          <h4>👥 Registrants</h4>
          <p>View and export all camp registrants. Filter by gender, campus, or industry.</p>
        </div>
        <div class="tab-card">
          <h4>🛏️ Dorms</h4>
          <p>Manage dorm room assignments. Use Auto-Assign to place campers ensuring no same-campus roommates.</p>
        </div>
        <div class="tab-card">
          <h4>⚔️ Teams</h4>
          <p>Manage activity team assignments balanced by gender and campus. Auto-assign or manually adjust.</p>
        </div>
        <div class="tab-card">
          <h4>💼 Industry</h4>
          <p>View industry-based networking groups connecting campers in similar professional fields.</p>
        </div>
      </div>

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
