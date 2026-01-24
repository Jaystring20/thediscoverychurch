import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ThankYouEmailRequest {
  testMode?: boolean;
  testEmail?: string;
  sendToAll?: boolean;
}

const getEmailTemplate = (recipientName: string) => {
  const subject = "Thank You + Join Us Tomorrow for Enthronement Sunday! 👑";
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f4f5;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.1);">
          
          <!-- Header with gradient -->
          <tr>
            <td style="background: linear-gradient(135deg, #533EE5 0%, #FF5A9D 50%, #C0E1FF 100%); padding: 48px 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">
                FUTURE FORCE
              </h1>
              <p style="margin: 8px 0 0; color: rgba(255,255,255,0.95); font-size: 16px; font-weight: 500;">
                Marketplace Impact 2026
              </p>
            </td>
          </tr>
          
          <!-- Main content -->
          <tr>
            <td style="padding: 48px 40px;">
              <p style="margin: 0 0 24px; color: #18181b; font-size: 18px; line-height: 1.6;">
                Dear ${recipientName},
              </p>
              
              <p style="margin: 0 0 24px; color: #3f3f46; font-size: 16px; line-height: 1.7;">
                Thank you for being part of <strong>Future Force: Marketplace Impact 2026</strong>! Whether you joined us in person or are catching up with the content, we're thrilled to have you as part of this transformational journey.
              </p>
              
              <p style="margin: 0 0 16px; color: #3f3f46; font-size: 16px; line-height: 1.7;">
                <strong style="color: #533EE5;">The Joshua Generation has risen!</strong>
              </p>
              
              <!-- Enthronement Sunday Invitation - PRIORITY -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 32px;">
                <tr>
                  <td style="background: linear-gradient(135deg, #78350f 0%, #b45309 50%, #d97706 100%); border-radius: 16px; padding: 32px 24px; text-align: center;">
                    <p style="margin: 0 0 8px; color: #fef3c7; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 2px;">
                      ✨ But We're Not Done Yet! ✨
                    </p>
                    <h2 style="margin: 0 0 16px; color: #ffffff; font-size: 24px; font-weight: 700;">
                      Join Us Tomorrow for DAY 2!
                    </h2>
                    
                    <!-- Enthronement Flier -->
                    <img src="https://www.thediscoverylagos.org/assets/enthronement-sunday-flier.png" 
                         alt="Enthronement Sunday - The Joshua Generation" 
                         style="width: 100%; max-width: 500px; height: auto; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 8px 24px rgba(0,0,0,0.3);" />
                    
                    <h3 style="margin: 0 0 8px; color: #fef3c7; font-size: 20px; font-weight: 700;">
                      👑 ENTHRONEMENT SUNDAY 👑
                    </h3>
                    <p style="margin: 0 0 16px; color: #ffffff; font-size: 16px; font-style: italic;">
                      "The Joshua Generation"
                    </p>
                    
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 16px;">
                      <tr>
                        <td style="text-align: center; color: #fef3c7; font-size: 14px; line-height: 1.8;">
                          📅 <strong>Sunday, January 25, 2026</strong><br>
                          🕐 <strong>2:00 PM</strong><br>
                          📍 378 Ikorodu Road, Maryland, Lagos
                        </td>
                      </tr>
                    </table>
                    
                    <p style="margin: 0 0 8px; color: rgba(255,255,255,0.9); font-size: 13px;">
                      <strong>Ministering:</strong>
                    </p>
                    <p style="margin: 0 0 20px; color: rgba(255,255,255,0.85); font-size: 12px; line-height: 1.6;">
                      Pastor Emmanuel Aihevba (Guest Minister)<br>
                      Pastor Dotun Oyawoye (National Lead Pastor)<br>
                      Minister Seundede (Worship Leader)<br>
                      Pastor Elijah Samuel (Host)
                    </p>
                    
                    <a href="https://www.thediscoverylagos.org/enthronement-sunday" 
                       style="display: inline-block; background-color: #ffffff; color: #b45309; padding: 16px 40px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);">
                      Join Us Tomorrow →
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 0 0 24px; color: #3f3f46; font-size: 16px; line-height: 1.7;">
                Meanwhile, here are resources from today's conference:
              </p>
              
              <!-- CTA Button 1: Download Manual -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="background: linear-gradient(135deg, #533EE5, #7c3aed); border-radius: 12px; padding: 24px; text-align: center;">
                    <p style="margin: 0 0 12px; color: #ffffff; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
                      📖 Your Marketplace Manual
                    </p>
                    <p style="margin: 0 0 16px; color: rgba(255,255,255,0.9); font-size: 14px;">
                      Download the complete Marketplace Impact Manifesto & Manual
                    </p>
                    <a href="https://www.thediscoverylagos.org/anniversary#manifesto" 
                       style="display: inline-block; background-color: #ffffff; color: #533EE5; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">
                      Get the Marketplace Manual →
                    </a>
                  </td>
                </tr>
              </table>
              
              <!-- CTA Button 2: YouTube Replay -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="background: linear-gradient(135deg, #FF5A9D, #ec4899); border-radius: 12px; padding: 24px; text-align: center;">
                    <p style="margin: 0 0 12px; color: #ffffff; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
                      🎬 Watch the Replay
                    </p>
                    <p style="margin: 0 0 16px; color: rgba(255,255,255,0.9); font-size: 14px;">
                      Missed something? Catch the full conference on YouTube
                    </p>
                    <a href="https://www.youtube.com/live/MazrcWArltk?si=gUIZ3QL8Ne29jSYA" 
                       style="display: inline-block; background-color: #ffffff; color: #FF5A9D; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">
                      Watch on YouTube →
                    </a>
                  </td>
                </tr>
              </table>
              
              <!-- CTA Button 3: Newsletter -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 32px;">
                <tr>
                  <td style="background: linear-gradient(135deg, #0ea5e9, #C0E1FF); border-radius: 12px; padding: 24px; text-align: center;">
                    <p style="margin: 0 0 12px; color: #0c4a6e; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
                      📬 Stay Connected
                    </p>
                    <p style="margin: 0 0 16px; color: #0c4a6e; font-size: 14px;">
                      Subscribe to our newsletter for updates, teachings & more
                    </p>
                    <a href="https://www.thediscoverylagos.org" 
                       style="display: inline-block; background-color: #ffffff; color: #0ea5e9; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">
                      Visit Our Website →
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 0 0 24px; color: #3f3f46; font-size: 16px; line-height: 1.7;">
                We believe God is raising marketplace leaders who will shape industries, transform economies, and bring Kingdom influence to every sphere of society. <strong>You are part of this movement!</strong>
              </p>
              
              <p style="margin: 0; color: #3f3f46; font-size: 16px; line-height: 1.7;">
                With love and prayers,<br>
                <strong style="color: #18181b;">Pastor Elijah Samuel</strong><br>
                <span style="color: #71717a;">& The Discovery Lagos Team</span>
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #18181b; padding: 32px 40px; text-align: center;">
              <p style="margin: 0 0 8px; color: #ffffff; font-size: 16px; font-weight: 600;">
                The Discovery Church
              </p>
              <p style="margin: 0 0 16px; color: #a1a1aa; font-size: 14px;">
                Maryland, Lagos, Nigeria
              </p>
              <p style="margin: 0; color: #71717a; font-size: 12px;">
                <a href="https://www.thediscoverylagos.org" style="color: #C0E1FF; text-decoration: none;">www.thediscoverylagos.org</a>
              </p>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
  
  return { subject, html };
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const resend = new Resend(resendApiKey);
    const { testMode, testEmail, sendToAll }: ThankYouEmailRequest = await req.json();

    console.log("Request received:", { testMode, testEmail, sendToAll });

    // Test mode: send to single email
    if (testMode && testEmail) {
      console.log(`Sending test email to: ${testEmail}`);
      
      const { subject, html } = getEmailTemplate("Discovery Team");
      
      const emailResponse = await resend.emails.send({
        from: "The Discovery Church <admin@thediscoverylagos.org>",
        to: [testEmail],
        subject,
        html,
      });

      console.log("Test email sent:", emailResponse);

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: `Test email sent to ${testEmail}`,
          response: emailResponse 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Send to all registrants
    if (sendToAll) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL");
      const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      
      if (!supabaseUrl || !supabaseServiceKey) {
        throw new Error("Supabase credentials not configured");
      }

      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Fetch registrants who haven't received thank you email yet
      const { data: registrants, error: fetchError } = await supabase
        .from("event_registrations")
        .select("id, full_name, email")
        .eq("thankyou_email_sent", false)
        .order("created_at", { ascending: false });

      if (fetchError) {
        throw new Error(`Failed to fetch registrants: ${fetchError.message}`);
      }

      if (!registrants || registrants.length === 0) {
        return new Response(
          JSON.stringify({ success: true, message: "No new registrants to email (all have already received thank you emails)", sent: 0, failed: 0 }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log(`Sending thank you emails to ${registrants.length} registrants`);

      let sent = 0;
      let failed = 0;
      const errors: string[] = [];

      for (const registrant of registrants) {
        try {
          const { subject, html } = getEmailTemplate(registrant.full_name || "Friend");
          
          await resend.emails.send({
            from: "The Discovery Church <admin@thediscoverylagos.org>",
            to: [registrant.email],
            subject,
            html,
          });

          // Mark as sent in database
          await supabase
            .from("event_registrations")
            .update({ thankyou_email_sent: true })
            .eq("id", registrant.id);

          sent++;
          console.log(`Email sent to: ${registrant.email}`);

          // Rate limiting: 1 second between emails
          await delay(1000);
        } catch (emailError: any) {
          failed++;
          errors.push(`${registrant.email}: ${emailError.message}`);
          console.error(`Failed to send to ${registrant.email}:`, emailError);
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: `Bulk send complete`,
          sent,
          failed,
          total: registrants.length,
          errors: errors.length > 0 ? errors : undefined
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // No valid action specified
    return new Response(
      JSON.stringify({ 
        error: "Please specify either testMode with testEmail, or sendToAll" 
      }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error in send-thankyou-email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
