import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RegistrationData {
  fullName: string;
  email: string;
  phone: string;
  ageRange: string;
  careerStage: string;
  industry: string;
  attendingDays: string[];
  interests?: string[];
  heardFrom: string;
  eventName: string;
  registrationDate: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: RegistrationData = await req.json();
    console.log("Received registration data:", JSON.stringify(data));

    // Validate required fields
    if (!data.fullName || !data.email || !data.phone || !data.ageRange || 
        !data.careerStage || !data.industry || !data.attendingDays?.length || !data.heardFrom) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { 
          status: 400, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    // Sanitize and prepare data
    const sanitizedData = {
      fullName: data.fullName.trim().substring(0, 100),
      email: data.email.trim().toLowerCase().substring(0, 255),
      phone: data.phone.trim().substring(0, 15),
      ageRange: data.ageRange,
      careerStage: data.careerStage,
      industry: data.industry.trim().substring(0, 100),
      attendingDays: data.attendingDays.join(", "),
      interests: data.interests?.join(", ") || "None selected",
      heardFrom: data.heardFrom,
      eventName: data.eventName || "Future Force: Marketplace Impact",
      registrationDate: data.registrationDate,
    };

    // Send confirmation email via Resend
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    
    if (resendApiKey) {
      const resend = new Resend(resendApiKey);
      
      const htmlBody = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #6B21A8, #4338CA); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .highlight { background: #e9d5ff; padding: 15px; border-radius: 8px; margin: 15px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            h1 { margin: 0; font-size: 24px; }
            h2 { color: #6B21A8; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Registration Confirmed!</h1>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${sanitizedData.eventName}</p>
            </div>
            <div class="content">
              <p>Dear <strong>${sanitizedData.fullName}</strong>,</p>
              
              <p>Thank you for registering for <strong>${sanitizedData.eventName}</strong>! We're excited to have you join us.</p>
              
              <div class="highlight">
                <h2>📋 Your Registration Details</h2>
                <p><strong>Name:</strong> ${sanitizedData.fullName}</p>
                <p><strong>Email:</strong> ${sanitizedData.email}</p>
                <p><strong>Phone:</strong> ${sanitizedData.phone}</p>
                <p><strong>Industry:</strong> ${sanitizedData.industry}</p>
                <p><strong>Attending Days:</strong> ${sanitizedData.attendingDays}</p>
                <p><strong>Interests:</strong> ${sanitizedData.interests}</p>
              </div>
              
              <h2>📅 Event Details</h2>
              <p><strong>Event:</strong> ${sanitizedData.eventName}</p>
              <p><strong>Dates:</strong> January 24-25, 2025</p>
              <p><strong>Location:</strong> Ikorodu Road (after Maryland BRT Terminal), Maryland Lagos</p>
              
              <p>We look forward to seeing you there!</p>
              
              <p>Best regards,<br><strong>The Discovery Church Maryland</strong></p>
            </div>
            <div class="footer">
              <p>The Discovery Church Maryland</p>
              <p>This email was sent because you registered for ${sanitizedData.eventName}</p>
            </div>
          </div>
        </body>
        </html>
      `;

      try {
        const emailResponse = await resend.emails.send({
          from: "The Discovery Church <admin@thediscoverylagos.org>",
          to: [sanitizedData.email],
          subject: `Registration Confirmed - ${sanitizedData.eventName}`,
          html: htmlBody,
        });

        console.log("Confirmation email sent successfully:", emailResponse);
      } catch (emailError) {
        console.error("Failed to send confirmation email:", emailError);
        // Don't fail the registration if email fails
      }
    } else {
      console.log("RESEND_API_KEY not configured, skipping email");
    }

    // Save to Supabase database for reminder system
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (supabaseUrl && supabaseServiceKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        
        const { error: dbError } = await supabase
          .from("event_registrations")
          .insert({
            full_name: sanitizedData.fullName,
            email: sanitizedData.email,
            phone: sanitizedData.phone,
            age_range: sanitizedData.ageRange,
            career_stage: sanitizedData.careerStage,
            industry: sanitizedData.industry,
            attending_days: data.attendingDays,
            interests: data.interests || [],
            heard_from: sanitizedData.heardFrom,
            event_name: sanitizedData.eventName,
            confirmation_sent: true,
          });
        
        if (dbError) {
          console.error("Failed to save to database:", dbError);
        } else {
          console.log("Registration saved to database successfully");
        }
      } catch (dbSaveError) {
        console.error("Database save error:", dbSaveError);
      }
    }

    // Optionally still send to Google Apps Script for spreadsheet logging
    const googleScriptUrl = Deno.env.get("GOOGLE_APPS_SCRIPT_URL");
    
    if (googleScriptUrl) {
      try {
        const response = await fetch(googleScriptUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...sanitizedData, sendConfirmationEmail: false }),
        });
        console.log("Data sent to Google Sheets, status:", response.status);
      } catch (sheetError) {
        console.error("Failed to log to Google Sheets:", sheetError);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Registration submitted successfully",
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );

  } catch (error) {
    console.error("Registration error:", error);
    
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    
    return new Response(
      JSON.stringify({ 
        error: "Failed to process registration",
        details: errorMessage 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});
