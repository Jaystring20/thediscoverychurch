import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// 19 Google Form registrants extracted from spreadsheet
const FORM_REGISTRANTS = [
  { name: "Chisom Onebunne", email: "onebunne.chisom@gmail.com", phone: "08067094083", gender: "female", campus_slug: "lagos", expectations: "None for now", receipt_url: "https://drive.google.com/open?id=1G3gNylm73zJleWXDe37fF5s7ZJpYb5zp" },
  { name: "Victor Ogunsesan", email: "contact.ogunsesan@gmail.com", phone: "+2348108536041", gender: "male", campus_slug: "lagos", expectations: "Word & Prayer. To interact with the brethren from other campuses", receipt_url: "https://drive.google.com/open?id=1ziE7rlhiOxMp_jnPhvyCgmneDgmGaMdR" },
  { name: "Deborah Ogunnowo", email: "ogunnowooluwabunmi@gmail.com", phone: "08025599750", gender: "female", campus_slug: "lagos", expectations: "", receipt_url: "https://drive.google.com/open?id=17kgMQ63OzQ0C4Owd7vjoRAiepmCWkmKX" },
  { name: "Elijah Samuel", email: "ayodelee564@gmail.com", phone: "07032684293", gender: "male", campus_slug: "lagos", expectations: "Supernatural encounter and awesome presence of God", receipt_url: "https://drive.google.com/open?id=1Mx9I6b4CI7NxlsGhzu2ngZ-WGdr7F1Mk" },
  { name: "Oluwamayowa Ayodele-samuel", email: "asafamayowa@gmail.com", phone: "08160388818", gender: "female", campus_slug: "lagos", expectations: "Enjoy God", receipt_url: "https://drive.google.com/open?id=1kqgzDPE7ZANDPl4l3NdWi8VpnlI5wG2B" },
  { name: "Jeremiah Adeyemi", email: "jerryadeyemi20@gmail.com", phone: "08038838094", gender: "male", campus_slug: "lagos", expectations: "Encounter", receipt_url: "https://drive.google.com/open?id=1UZsKWs9Es9bjM-80MMTN0QCW2ptwxH94" },
  { name: "Oluwaseyifunmi Ogunyemi", email: "meetseyifunmi@gmail.com", phone: "07073655365", gender: "female", campus_slug: "ui", expectations: "To connect with other members of the Discovery family and to learn from the various sessions", receipt_url: "https://drive.google.com/open?id=1I36-Ed8q6sqaJePqZOJJhfKD-AdJvI06" },
  { name: "Titilayo Tanimola", email: "tanimolattlayo@gmail.com", phone: "08183220068", gender: "female", campus_slug: "lagos", expectations: "Network and retreat", receipt_url: "https://drive.google.com/open?id=1GnbhT6nZcUQzm_SbDLmyyaH2oOFRifkF" },
  { name: "Doyinsola Ogunwusi", email: "ogunwusivic2017@gmail.com", phone: "08032146569", gender: "female", campus_slug: "ring-road", expectations: "Fun, Godly experience", receipt_url: "https://drive.google.com/open?id=127rFILId4pLyodZM5VPfEUOlnolXTWVB" },
  { name: "Ajibola Alexander Ojo", email: "ojoajibolaalexander@gmail.com", phone: "07069301513", gender: "male", campus_slug: "ring-road", expectations: "Fellowship", receipt_url: "https://drive.google.com/open?id=1vZlsf4_Tc4cko8vFp9ZjFxl54gyP6jNa" },
  { name: "Folakemi Komolafe", email: "ayotomiwakomolafe@yahoo.com", phone: "08157574534", gender: "female", campus_slug: "ring-road", expectations: "Quality time with Jesus. Quality time with believers", receipt_url: "https://drive.google.com/open?id=1CCCUMeHLY8JGNqiNp_giIMfAaJpgr1nT" },
  { name: "Ipintemidara Adebayo", email: "ipintemidaraa@gmail.com", phone: "07081971780", gender: "female", campus_slug: "ring-road", expectations: "Fun", receipt_url: "https://drive.google.com/open?id=1XsoYSHj3GxyVhXkuy6th_rRdAV1wVnq8" },
  { name: "Isaac Oyediran", email: "isaacoyediran57@gmail.com", phone: "08142588464", gender: "male", campus_slug: "ring-road", expectations: "The people and the word", receipt_url: "https://drive.google.com/open?id=1q9TAJn2ufmHSfaRXUQs9GmmCF9e8a9de" },
  { name: "Kehinde Oso", email: "olukola17@gmail.com", phone: "08167026022", gender: "male", campus_slug: "ring-road", expectations: "Community. Fresh Fire", receipt_url: "https://drive.google.com/open?id=1lHoC8ZvSOPpxQpOneQ8GmmrYX4bswsg4" },
  { name: "Aderonke Adesanwo", email: "bigbabyadex168@gmail.com", phone: "09055254061", gender: "female", campus_slug: "ago-iwoye", expectations: "To know God's alignment for me. To get to know my brethren", receipt_url: "https://drive.google.com/open?id=1l7nLBIEabG9wy0DaTQCgWqlV4_Kxh5h9" },
  { name: "Gloria Nsima", email: "gloriannansima02@gmail.com", phone: "08141730497", gender: "female", campus_slug: "lagos", expectations: "To know God more", receipt_url: "https://drive.google.com/open?id=16grT-ik8teoqJiv1GwSX48gpn-9Ea6Cr" },
  { name: "Temitope Adekanmi", email: "adekanmitemitope45@gmail.com", phone: "08061296796", gender: "male", campus_slug: "ui", expectations: "Spiritual Advancement and to connect with others Discovery members from different branches", receipt_url: "https://drive.google.com/open?id=1oICQYNuqzdEMozzVln6LXESiTb8Q7iqi" },
  { name: "Chiemezie Ugwu", email: "emeziejohnson@gmail.com", phone: "09017265846", gender: "male", campus_slug: "lagos", expectations: "Connecting with God and getting to know more people", receipt_url: "https://drive.google.com/open?id=1enbhHG0LCYrvMuCgWH_bF4BsG46RXi7M" },
  { name: "Oluwatunmise Oloruntoogun", email: "oluwatunmiseoloruntoogun@gmail.com", phone: "2349070000000", gender: "female", campus_slug: "bodija", expectations: "Spiritual growth. Deeper encounter with God. Fellowship and connection. Personal transformation", receipt_url: "" },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Fetch branches for mapping campus_slug → branch_id
    const { data: branches } = await supabase.from("branches").select("id, slug");
    const branchMap = new Map((branches || []).map((b: any) => [b.slug, b.id]));

    const results: { email: string; status: string; error?: string }[] = [];

    for (const reg of FORM_REGISTRANTS) {
      // Check if already exists
      const { data: existing } = await supabase
        .from("camp_registrants")
        .select("id")
        .eq("email", reg.email)
        .maybeSingle();

      if (existing) {
        results.push({ email: reg.email, status: "skipped" });
        continue;
      }

      // Insert
      const { data: inserted, error: insertErr } = await supabase
        .from("camp_registrants")
        .insert({
          name: reg.name,
          email: reg.email,
          phone: reg.phone || null,
          gender: reg.gender,
          campus_slug: reg.campus_slug,
          branch_id: branchMap.get(reg.campus_slug) || null,
          expectations: reg.expectations || null,
          receipt_url: reg.receipt_url || null,
          industry: null,
        })
        .select("id")
        .single();

      if (insertErr) {
        results.push({ email: reg.email, status: "error", error: insertErr.message });
        continue;
      }

      // Auto-assign dorm + team using the same logic as auto-assign-camper
      const registrantId = inserted.id;

      // Fetch assignment data
      const [roomsRes, dormAssRes, teamsRes, teamAssRes, allRegsRes] = await Promise.all([
        supabase.from("camp_dorm_rooms").select("*").eq("is_reserved", false).order("name"),
        supabase.from("camp_dorm_assignments").select("registrant_id, room_id"),
        supabase.from("camp_activity_teams").select("*").order("name"),
        supabase.from("camp_activity_assignments").select("registrant_id, team_id"),
        supabase.from("camp_registrants").select("id, gender, campus_slug"),
      ]);

      const rooms = roomsRes.data || [];
      const dormAssignments = dormAssRes.data || [];
      const teams = teamsRes.data || [];
      const teamAssignments = teamAssRes.data || [];
      const regMap = new Map((allRegsRes.data || []).map((r: any) => [r.id, r]));

      // Dorm assignment
      const genderRooms = rooms.filter((r: any) => r.gender === reg.gender);
      let bestRoom: any = null;
      let bestScore = Infinity;

      for (const room of genderRooms) {
        const occupants = dormAssignments.filter((a: any) => a.room_id === room.id);
        if (occupants.length >= room.capacity) continue;
        const sameCampusCount = occupants.filter((a: any) => {
          const r = regMap.get(a.registrant_id);
          return r && r.campus_slug === reg.campus_slug;
        }).length;
        const score = sameCampusCount * 1000 + occupants.length;
        if (score < bestScore) { bestScore = score; bestRoom = room; }
      }

      if (bestRoom) {
        await supabase.from("camp_dorm_assignments").insert({ registrant_id: registrantId, room_id: bestRoom.id });
      }

      // Activity team assignment
      let bestTeam: any = null;
      let bestTeamScore = Infinity;

      for (const team of teams) {
        const members = teamAssignments.filter((a: any) => a.team_id === team.id);
        const sameCampusGender = members.filter((a: any) => {
          const r = regMap.get(a.registrant_id);
          return r && r.campus_slug === reg.campus_slug && r.gender === reg.gender;
        }).length;
        const score = members.length * 100 + sameCampusGender;
        if (score < bestTeamScore) { bestTeamScore = score; bestTeam = team; }
      }

      if (bestTeam) {
        await supabase.from("camp_activity_assignments").insert({ registrant_id: registrantId, team_id: bestTeam.id });
      }

      results.push({
        email: reg.email,
        status: "inserted",
      });
    }

    const inserted = results.filter((r) => r.status === "inserted").length;
    const skipped = results.filter((r) => r.status === "skipped").length;
    const errors = results.filter((r) => r.status === "error").length;

    return new Response(
      JSON.stringify({ summary: { inserted, skipped, errors }, details: results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
