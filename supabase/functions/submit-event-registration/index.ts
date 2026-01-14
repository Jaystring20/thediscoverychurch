import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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

    // Sanitize and prepare data for Google Apps Script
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
      eventName: data.eventName,
      registrationDate: data.registrationDate,
      sendConfirmationEmail: true, // Flag to trigger email confirmation
    };

    // Get Google Apps Script URL from environment
    const googleScriptUrl = Deno.env.get("GOOGLE_APPS_SCRIPT_URL");
    
    if (!googleScriptUrl) {
      console.log("Google Apps Script URL not configured. Logging registration data:");
      console.log(JSON.stringify(sanitizedData, null, 2));
      
      // Return success even without Google Script (for development)
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Registration received (Google Script not configured)",
          data: sanitizedData 
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    // Submit to Google Apps Script
    const response = await fetch(googleScriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(sanitizedData),
    });

    if (!response.ok) {
      throw new Error(`Google Script responded with status: ${response.status}`);
    }

    const result = await response.json();

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Registration submitted successfully",
        result 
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
