import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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

    const rooms = roomsRes.data || [];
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

        // Score: same-campus count * 1000 + total occupants (lower is better)
        const score = sameCampusCount * 1000 + occupants.length;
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
        const sheetPayload = {
          name: registrant.name,
          email: registrant.email,
          phone: registrant.phone || "",
          gender: registrant.gender,
          campus_slug: registrant.campus_slug || "",
          industry: registrant.industry || "",
          expectations: registrant.expectations || "",
          dorm_room: dormRoomName || "",
          activity_team: activityTeamName || "",
          receipt_url: registrant.receipt_url || "",
          registered_at: registrant.created_at,
        };
        const sheetRes = await fetch(googleScriptUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sheetPayload),
        });
        console.log("Camp data sent to Google Sheets, status:", sheetRes.status);
      } catch (sheetError) {
        console.error("Failed to sync camp registration to Google Sheets:", sheetError);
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
