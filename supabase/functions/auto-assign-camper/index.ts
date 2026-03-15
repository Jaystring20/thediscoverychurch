import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { registrant_id } = await req.json();
    if (!registrant_id) {
      return new Response(JSON.stringify({ error: "registrant_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Fetch the registrant
    const { data: registrant, error: regError } = await supabase
      .from("camp_registrants")
      .select("*")
      .eq("id", registrant_id)
      .single();

    if (regError || !registrant) {
      return new Response(JSON.stringify({ error: "Registrant not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch all data in parallel
    const [roomsRes, dormAssRes, teamsRes, teamAssRes] = await Promise.all([
      supabase.from("camp_dorm_rooms").select("*").order("name"),
      supabase.from("camp_dorm_assignments").select("registrant_id, room_id"),
      supabase.from("camp_activity_teams").select("*").order("name"),
      supabase.from("camp_activity_assignments").select("registrant_id, team_id"),
    ]);

    // Filter out reserved rooms from auto-assignment
    const rooms = (roomsRes.data || []).filter((r: any) => !r.is_reserved);
    const dormAssignments = dormAssRes.data || [];
    const teams = teamsRes.data || [];
    const teamAssignments = teamAssRes.data || [];

    // Also fetch all registrants to know campus info for existing assignments
    const { data: allRegistrants } = await supabase
      .from("camp_registrants")
      .select("id, gender, campus_slug");

    const regMap = new Map((allRegistrants || []).map((r: any) => [r.id, r]));

    let dormRoomName: string | null = null;
    let activityTeamName: string | null = null;

    // --- DORM ASSIGNMENT ---
    // Check if already assigned
    const existingDorm = dormAssignments.find((a: any) => a.registrant_id === registrant_id);
    if (existingDorm) {
      dormRoomName = rooms.find((r: any) => r.id === existingDorm.room_id)?.name || null;
    } else if (rooms.length > 0) {
      // Find matching gender rooms with capacity
      const genderRooms = rooms.filter((r: any) => r.gender === registrant.gender);

      // Score each room: prefer rooms with no same-campus occupants, then least filled
      let bestRoom: any = null;
      let bestScore = Infinity;

      for (const room of genderRooms) {
        const occupants = dormAssignments.filter((a: any) => a.room_id === room.id);
        if (occupants.length >= room.capacity) continue; // full

        const sameCampusCount = occupants.filter((a: any) => {
          const r = regMap.get(a.registrant_id);
          return r && r.campus_slug === registrant.campus_slug;
        }).length;

        // Ring Road: allow max 2 per room; all others: max 1
        const maxPerRoom = registrant.campus_slug === "ring-road" ? 2 : 1;
        if (sameCampusCount >= maxPerRoom) continue;

        // Score: total occupants (lower is better, spread evenly)
        const score = occupants.length;
        if (score < bestScore) {
          bestScore = score;
          bestRoom = room;
        }
      }

      if (bestRoom) {
        const { error: insertErr } = await supabase
          .from("camp_dorm_assignments")
          .insert({ registrant_id, room_id: bestRoom.id });

        if (!insertErr) {
          dormRoomName = bestRoom.name;
        }
      }
    }

    // --- ACTIVITY TEAM ASSIGNMENT ---
    const existingTeam = teamAssignments.find((a: any) => a.registrant_id === registrant_id);
    if (existingTeam) {
      activityTeamName = teams.find((t: any) => t.id === existingTeam.team_id)?.name || null;
    } else if (teams.length > 0) {
      // Find team with fewest members, breaking ties by fewest same-campus + same-gender
      let bestTeam: any = null;
      let bestScore = Infinity;

      for (const team of teams) {
        const members = teamAssignments.filter((a: any) => a.team_id === team.id);
        const sameCampusGender = members.filter((a: any) => {
          const r = regMap.get(a.registrant_id);
          return r && r.campus_slug === registrant.campus_slug && r.gender === registrant.gender;
        }).length;

        const score = members.length * 100 + sameCampusGender;
        if (score < bestScore) {
          bestScore = score;
          bestTeam = team;
        }
      }

      if (bestTeam) {
        const { error: insertErr } = await supabase
          .from("camp_activity_assignments")
          .insert({ registrant_id, team_id: bestTeam.id });

        if (!insertErr) {
          activityTeamName = bestTeam.name;
        }
      }
    }

    // --- SYNC TO GOOGLE SHEETS ---
    const googleScriptUrl = Deno.env.get("GOOGLE_APPS_SCRIPT_URL");
    if (googleScriptUrl) {
      try {
        const nameParts = (registrant.name || "").trim().split(/\s+/);
        const firstName = nameParts[0] || "";
        const lastName = nameParts.slice(1).join(" ") || "";

        // Generate signed URL for receipt so Apps Script can fetch from private bucket
        let signedReceiptUrl = "";
        if (registrant.receipt_url) {
          const { data: signedData } = await supabase.storage
            .from("camp-receipts")
            .createSignedUrl(registrant.receipt_url, 3600);
          signedReceiptUrl = signedData?.signedUrl || "";
        }

        const sheetPayload = {
          timestamp: new Date().toISOString(),
          email: registrant.email,
          first_name: firstName,
          last_name: lastName,
          whatsapp: registrant.phone || "",
          gender: registrant.gender,
          campus: registrant.campus_slug
            ? registrant.campus_slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())
            : "",
          receipt_url: signedReceiptUrl,
          expectations: registrant.expectations || "",
          dorm_room: dormRoomName || "",
          activity_team: activityTeamName || "",
          industry: registrant.industry || "",
        };
        const sheetRes = await fetch(googleScriptUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify(sheetPayload),
        });
        const sheetBody = await sheetRes.text();
        console.log("Camp data sent to Google Sheets, status:", sheetRes.status, "body:", sheetBody.substring(0, 500));
      } catch (sheetError) {
        console.error("Failed to sync camp registration to Google Sheets:", sheetError);
      }
    }

    // --- SEND CONFIRMATION EMAIL ---
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (resendApiKey && registrant.email) {
      try {
        const resend = new Resend(resendApiKey);
        const siteUrl = "https://thediscoverychurch.lovable.app";
        const campusLabel = registrant.campus_slug
          ? registrant.campus_slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())
          : "N/A";

        const htmlBody = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;"><tr><td align="center" style="padding:20px 0;">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

<!-- Header -->
<tr><td style="background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);padding:32px 24px;text-align:center;">
  <h1 style="margin:0;color:#c8a951;font-size:24px;font-weight:700;letter-spacing:1px;">ADVANCE Camp Meeting 2026</h1>
  <p style="margin:8px 0 0;color:#e0e0e0;font-size:14px;">The Discovery Global</p>
</td></tr>

<!-- Greeting -->
<tr><td style="padding:28px 24px 12px;">
  <p style="margin:0;font-size:16px;color:#333;">Hi <strong>${registrant.name}</strong>,</p>
  <p style="margin:12px 0 0;font-size:15px;color:#555;line-height:1.6;">Your registration for ADVANCE Camp Meeting is confirmed! Here are your assignments:</p>
</td></tr>

<!-- Assignment Cards -->
<tr><td style="padding:8px 24px;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td style="padding:8px 6px 8px 0;width:33%;vertical-align:top;">
        <div style="background:#f0f4ff;border-radius:10px;padding:16px;text-align:center;border:1px solid #dce3f5;">
          <p style="margin:0;font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;">Dorm Room</p>
          <p style="margin:8px 0 0;font-size:18px;font-weight:700;color:#1a1a2e;">${dormRoomName || "Pending"}</p>
        </div>
      </td>
      <td style="padding:8px 3px;width:33%;vertical-align:top;">
        <div style="background:#f0f9f4;border-radius:10px;padding:16px;text-align:center;border:1px solid #d0e8d8;">
          <p style="margin:0;font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;">Activity Team</p>
          <p style="margin:8px 0 0;font-size:18px;font-weight:700;color:#1a1a2e;">${activityTeamName || "Pending"}</p>
        </div>
      </td>
      <td style="padding:8px 0 8px 6px;width:33%;vertical-align:top;">
        <div style="background:#fef9ee;border-radius:10px;padding:16px;text-align:center;border:1px solid #f0e4c8;">
          <p style="margin:0;font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;">Industry Group</p>
          <p style="margin:8px 0 0;font-size:16px;font-weight:700;color:#1a1a2e;">${registrant.industry || "N/A"}</p>
        </div>
      </td>
    </tr>
  </table>
</td></tr>

<!-- Camp Details -->
<tr><td style="padding:16px 24px;">
  <div style="background:#fafafa;border-radius:10px;padding:16px 20px;border:1px solid #eee;">
    <p style="margin:0 0 6px;font-size:13px;font-weight:600;color:#333;">📍 Camp Details</p>
    <p style="margin:0;font-size:14px;color:#555;line-height:1.7;">
      <strong>Dates:</strong> March 20 – 22, 2026<br/>
      <strong>Venue:</strong> Faith Foundation, Ibadan<br/>
      <strong>Campus:</strong> ${campusLabel}<br/>
      <strong>Gender:</strong> ${registrant.gender}
    </p>
  </div>
</td></tr>

<!-- CTA Button -->
<tr><td style="padding:8px 24px 24px;text-align:center;">
  <a href="${siteUrl}/camp-meeting" style="display:inline-block;background:#c8a951;color:#1a1a2e;font-weight:700;font-size:14px;padding:12px 28px;border-radius:8px;text-decoration:none;letter-spacing:0.5px;">Check Your Assignments</a>
</td></tr>

<!-- Footer -->
<tr><td style="background:#f5f5f5;padding:20px 24px;text-align:center;border-top:1px solid #eee;">
  <p style="margin:0;font-size:12px;color:#999;">The Discovery Church &bull; thediscoverychurch.lovable.app</p>
  <p style="margin:6px 0 0;font-size:11px;color:#bbb;">You're receiving this because you registered for ADVANCE Camp Meeting 2026.</p>
</td></tr>

</table>
</td></tr></table>
</body></html>`;

        await resend.emails.send({
          from: "The Discovery Church <admin@thediscoverylagos.org>",
          to: [registrant.email],
          subject: `✅ ADVANCE Camp – Your Assignments Are Ready, ${registrant.name.split(" ")[0]}!`,
          html: htmlBody,
        });
        console.log("Camp confirmation email sent to:", registrant.email);
      } catch (emailError) {
        console.error("Failed to send camp confirmation email:", emailError);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        dorm_room: dormRoomName,
        activity_team: activityTeamName,
        industry: registrant.industry || null,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
