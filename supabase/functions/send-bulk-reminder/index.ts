import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type ReminderType = "7d" | "3d" | "1d" | "custom";

interface BulkEmailRequest {
  reminderType: ReminderType;
  customSubject?: string;
  customMessage?: string;
  emails?: string[]; // Optional: send to specific emails only
  skipDateValidation?: boolean; // Optional: skip date validation for manual sends
}

const EVENT_DETAILS = {
  name: "Future Force: Marketplace Impact",
  dates: "January 24-25, 2025",
  location: "Ikorodu Road (after Maryland BRT Terminal), Maryland Lagos",
  eventDate: new Date("2025-01-24T09:00:00+01:00"), // Nigerian timezone (WAT = UTC+1)
};

// Calculate days until event (in Nigerian timezone)
function getDaysUntilEvent(): number {
  const now = new Date();
  const eventDate = EVENT_DETAILS.eventDate;
  const diffTime = eventDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

// Check if it's appropriate to send a specific reminder type based on event date
function shouldSendReminder(reminderType: ReminderType): { canSend: boolean; reason: string } {
  const daysUntil = getDaysUntilEvent();
  
  console.log(`Days until event: ${daysUntil}`);
  
  // Event has already passed
  if (daysUntil < 0) {
    return { canSend: false, reason: `Event has already passed (${Math.abs(daysUntil)} days ago)` };
  }
  
  // Event is today
  if (daysUntil === 0) {
    return { canSend: false, reason: "Event is today - no reminders needed" };
  }
  
  switch (reminderType) {
    case "7d":
      // Send 7-day reminder when event is 6-8 days away
      if (daysUntil >= 6 && daysUntil <= 8) {
        return { canSend: true, reason: `Event is ${daysUntil} days away - OK for 7-day reminder` };
      }
      return { canSend: false, reason: `Event is ${daysUntil} days away - not appropriate for 7-day reminder (should be 6-8 days away)` };
      
    case "3d":
      // Send 3-day reminder when event is 2-4 days away
      if (daysUntil >= 2 && daysUntil <= 4) {
        return { canSend: true, reason: `Event is ${daysUntil} days away - OK for 3-day reminder` };
      }
      return { canSend: false, reason: `Event is ${daysUntil} days away - not appropriate for 3-day reminder (should be 2-4 days away)` };
      
    case "1d":
      // Send 1-day reminder when event is 1 day away (tomorrow)
      if (daysUntil === 1) {
        return { canSend: true, reason: `Event is tomorrow - OK for 1-day reminder` };
      }
      return { canSend: false, reason: `Event is ${daysUntil} days away - not appropriate for 1-day reminder (should be 1 day away)` };
      
    case "custom":
      // Custom reminders can always be sent (as long as event hasn't passed)
      return { canSend: true, reason: "Custom reminder - no date restrictions" };
      
    default:
      return { canSend: false, reason: "Unknown reminder type" };
  }
}

function getEmailTemplate(
  reminderType: ReminderType,
  recipientName: string,
  customSubject?: string,
  customMessage?: string
): { subject: string; html: string } {
  const templates: Record<string, { subject: string; html: string }> = {
    "7d": {
      subject: `🚀 One Week to Go! - ${EVENT_DETAILS.name}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #6B21A8, #4338CA); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .highlight { background: #e9d5ff; padding: 15px; border-radius: 8px; margin: 15px 0; }
            .countdown { font-size: 48px; text-align: center; color: #6B21A8; font-weight: bold; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            h1 { margin: 0; font-size: 24px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚀 One Week to Go!</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${EVENT_DETAILS.name}</p>
            </div>
            <div class="content">
              <p>Dear <strong>${recipientName}</strong>,</p>
              
              <div class="countdown">7 DAYS</div>
              
              <p>We're just <strong>one week away</strong> from ${EVENT_DETAILS.name}! The excitement is building, and we can't wait to see you there.</p>
              
              <div class="highlight">
                <h2>📋 What to Expect</h2>
                <ul>
                  <li>Powerful sessions on marketplace leadership</li>
                  <li>Networking with like-minded professionals</li>
                  <li>Practical insights for your career journey</li>
                  <li>Inspiring worship and fellowship</li>
                </ul>
              </div>
              
              <div class="highlight">
                <h2>📅 Event Details</h2>
                <p><strong>Dates:</strong> ${EVENT_DETAILS.dates}</p>
                <p><strong>Location:</strong> ${EVENT_DETAILS.location}</p>
              </div>
              
              <p>Mark your calendar and get ready for an impactful experience!</p>
              
              <p>See you soon,<br><strong>The Discovery Church Maryland</strong></p>
            </div>
            <div class="footer">
              <p>The Discovery Church Maryland</p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
    "3d": {
      subject: `⚡ 3 Days Until ${EVENT_DETAILS.name}!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #6B21A8, #4338CA); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .highlight { background: #e9d5ff; padding: 15px; border-radius: 8px; margin: 15px 0; }
            .countdown { font-size: 48px; text-align: center; color: #6B21A8; font-weight: bold; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            h1 { margin: 0; font-size: 24px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⚡ 3 Days to Go!</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${EVENT_DETAILS.name}</p>
            </div>
            <div class="content">
              <p>Dear <strong>${recipientName}</strong>,</p>
              
              <div class="countdown">3 DAYS</div>
              
              <p>The countdown is on! In just <strong>3 days</strong>, we'll be gathering for ${EVENT_DETAILS.name}.</p>
              
              <div class="highlight">
                <h2>📍 Venue & Logistics</h2>
                <p><strong>Dates:</strong> ${EVENT_DETAILS.dates}</p>
                <p><strong>Location:</strong> ${EVENT_DETAILS.location}</p>
                <p><strong>Tip:</strong> Plan to arrive 15-30 minutes early to get settled.</p>
              </div>
              
              <div class="highlight">
                <h2>📝 Quick Checklist</h2>
                <ul>
                  <li>✅ Confirm your schedule is blocked</li>
                  <li>✅ Plan your transportation</li>
                  <li>✅ Bring a notebook for insights</li>
                  <li>✅ Come with an open heart!</li>
                </ul>
              </div>
              
              <p>We're praying for you and looking forward to an amazing time together!</p>
              
              <p>See you there,<br><strong>The Discovery Church Maryland</strong></p>
            </div>
            <div class="footer">
              <p>The Discovery Church Maryland</p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
    "1d": {
      subject: `🎉 See You Tomorrow! - ${EVENT_DETAILS.name}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #6B21A8, #4338CA); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .highlight { background: #e9d5ff; padding: 15px; border-radius: 8px; margin: 15px 0; }
            .countdown { font-size: 48px; text-align: center; color: #6B21A8; font-weight: bold; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            h1 { margin: 0; font-size: 24px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 See You Tomorrow!</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${EVENT_DETAILS.name}</p>
            </div>
            <div class="content">
              <p>Dear <strong>${recipientName}</strong>,</p>
              
              <div class="countdown">TOMORROW!</div>
              
              <p>The moment is here! <strong>Tomorrow</strong> is the day we've been waiting for.</p>
              
              <div class="highlight">
                <h2>📅 Final Details</h2>
                <p><strong>Dates:</strong> ${EVENT_DETAILS.dates}</p>
                <p><strong>Location:</strong> ${EVENT_DETAILS.location}</p>
                <p><strong>Arrive by:</strong> 8:30 AM for registration</p>
              </div>
              
              <div class="highlight">
                <h2>🎒 What to Bring</h2>
                <ul>
                  <li>Your registration confirmation (this email)</li>
                  <li>Notebook and pen</li>
                  <li>An expectant heart</li>
                  <li>Invite a friend if you can!</li>
                </ul>
              </div>
              
              <p style="text-align: center; font-size: 18px; margin: 20px 0;">
                <strong>We can't wait to see you! 🙌</strong>
              </p>
              
              <p>With excitement,<br><strong>The Discovery Church Maryland</strong></p>
            </div>
            <div class="footer">
              <p>The Discovery Church Maryland</p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
    custom: {
      subject: customSubject || `Update - ${EVENT_DETAILS.name}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #6B21A8, #4338CA); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            h1 { margin: 0; font-size: 24px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>${customSubject || "Important Update"}</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${EVENT_DETAILS.name}</p>
            </div>
            <div class="content">
              <p>Dear <strong>${recipientName}</strong>,</p>
              
              <p>${customMessage || "We have an update for you regarding the upcoming event."}</p>
              
              <p>Best regards,<br><strong>The Discovery Church Maryland</strong></p>
            </div>
            <div class="footer">
              <p>The Discovery Church Maryland</p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
  };

  return templates[reminderType] || templates.custom;
}

async function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase configuration");
    }

    if (!resendApiKey) {
      throw new Error("Missing RESEND_API_KEY");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const resend = new Resend(resendApiKey);

    const { reminderType, customSubject, customMessage, emails, skipDateValidation }: BulkEmailRequest = await req.json();

    if (!reminderType) {
      return new Response(
        JSON.stringify({ error: "reminderType is required (7d, 3d, 1d, or custom)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Starting bulk reminder: ${reminderType}`);

    // VALIDATE: Check if the reminder is appropriate based on event date
    if (!skipDateValidation) {
      const validation = shouldSendReminder(reminderType);
      console.log(`Date validation: ${validation.reason}`);
      
      if (!validation.canSend) {
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: "Reminder timing not appropriate",
            reason: validation.reason,
            daysUntilEvent: getDaysUntilEvent(),
            sent: 0 
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else {
      console.log("Date validation skipped (manual override)");
    }

    // Get registrants who haven't received this reminder yet
    let query = supabase.from("event_registrations").select("*");

    if (emails && emails.length > 0) {
      // Send to specific emails only
      query = query.in("email", emails);
    } else {
      // Filter by reminder status
      switch (reminderType) {
        case "7d":
          query = query.eq("reminder_sent_7d", false);
          break;
        case "3d":
          query = query.eq("reminder_sent_3d", false);
          break;
        case "1d":
          query = query.eq("reminder_sent_1d", false);
          break;
      }
    }

    const { data: registrants, error: fetchError } = await query;

    if (fetchError) {
      throw new Error(`Failed to fetch registrants: ${fetchError.message}`);
    }

    if (!registrants || registrants.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No registrants to send reminders to", sent: 0 }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Found ${registrants.length} registrants to send ${reminderType} reminder`);

    const results = {
      sent: 0,
      failed: 0,
      errors: [] as string[],
    };

    // Send emails with rate limiting (1 per second for Resend free tier)
    for (const registrant of registrants) {
      try {
        const template = getEmailTemplate(
          reminderType,
          registrant.full_name || "Friend",
          customSubject,
          customMessage
        );

        await resend.emails.send({
          from: "The Discovery Church <admin@thediscoverylagos.org>",
          to: [registrant.email],
          subject: template.subject,
          html: template.html,
        });

        // Update reminder status
        const updateField = reminderType === "custom" ? {} : { [`reminder_sent_${reminderType}`]: true };
        
        if (Object.keys(updateField).length > 0) {
          await supabase
            .from("event_registrations")
            .update(updateField)
            .eq("id", registrant.id);
        }

        results.sent++;
        console.log(`Sent ${reminderType} reminder to ${registrant.email}`);

        // Rate limit: wait 1 second between emails
        await delay(1000);
      } catch (emailError) {
        results.failed++;
        const errorMsg = `Failed to send to ${registrant.email}: ${emailError instanceof Error ? emailError.message : "Unknown error"}`;
        results.errors.push(errorMsg);
        console.error(errorMsg);
      }
    }

    console.log(`Bulk reminder complete: ${results.sent} sent, ${results.failed} failed`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Sent ${results.sent} reminders, ${results.failed} failed`,
        daysUntilEvent: getDaysUntilEvent(),
        ...results,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Bulk reminder error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
