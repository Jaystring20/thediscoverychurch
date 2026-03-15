import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RSSItem {
  title: string;
  description: string;
  link: string;
  pubDate: string;
  creator?: string;
  thumbnail?: string;
  fullContent?: string;
}

function parseRSSItem(itemText: string): RSSItem | null {
  try {
    const getTagContent = (tag: string, text: string): string => {
      const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
      const match = text.match(regex);
      if (match) {
        return match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
      }
      return "";
    };

    // Special extractor for content:encoded which contains large CDATA blocks
    const getEncodedContent = (text: string): string => {
      const startTag = "<content:encoded>";
      const startTagCdata = "<content:encoded><![CDATA[";
      const endTagCdata = "]]></content:encoded>";
      const endTag = "</content:encoded>";
      
      let startIdx = text.indexOf(startTagCdata);
      if (startIdx !== -1) {
        const contentStart = startIdx + startTagCdata.length;
        const endIdx = text.indexOf(endTagCdata, contentStart);
        if (endIdx !== -1) {
          return text.substring(contentStart, endIdx).trim();
        }
      }
      
      // Fallback: try without CDATA
      startIdx = text.indexOf(startTag);
      if (startIdx !== -1) {
        const contentStart = startIdx + startTag.length;
        const endIdx = text.indexOf(endTag, contentStart);
        if (endIdx !== -1) {
          return text.substring(contentStart, endIdx).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
        }
      }
      
      return "";
    };

    const title = getTagContent("title", itemText);
    const description = getTagContent("description", itemText);
    const link = getTagContent("link", itemText);
    const pubDate = getTagContent("pubDate", itemText);
    const creator = getTagContent("dc:creator", itemText) || getTagContent("author", itemText);

    // Get full article content from content:encoded (Substack includes this)
    const fullContent = getEncodedContent(itemText);

    // Try to extract thumbnail from content or enclosure
    let thumbnail = "";
    const enclosureMatch = itemText.match(/<enclosure[^>]*url="([^"]+)"[^>]*type="image/);
    if (enclosureMatch) {
      thumbnail = enclosureMatch[1];
    } else {
      const contentToSearch = fullContent || description;
      const imgMatch = contentToSearch.match(/<img[^>]*src="([^"]+)"/);
      if (imgMatch) {
        thumbnail = imgMatch[1];
      }
    }

    if (!title || !link) {
      return null;
    }

    return {
      title,
      description: description.replace(/<[^>]*>/g, "").substring(0, 500),
      link,
      pubDate,
      creator,
      thumbnail,
      fullContent: fullContent || "",
    };
  } catch (error) {
    console.error("Error parsing RSS item:", error);
    return null;
  }
}

function parseRSSFeed(xmlText: string): RSSItem[] {
  const items: RSSItem[] = [];
  
  // Extract all <item> elements
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match;
  
  while ((match = itemRegex.exec(xmlText)) !== null) {
    const item = parseRSSItem(match[1]);
    if (item) {
      items.push(item);
    }
  }
  
  return items;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { substackUrl } = await req.json();
    
    if (!substackUrl) {
      return new Response(
        JSON.stringify({ error: "Substack URL is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Fetching Substack RSS feed:", substackUrl);

    // Fetch the RSS feed
    const feedResponse = await fetch(substackUrl);
    if (!feedResponse.ok) {
      throw new Error(`Failed to fetch RSS feed: ${feedResponse.statusText}`);
    }

    const feedText = await feedResponse.text();
    console.log("RSS feed fetched, length:", feedText.length);

    // Parse the RSS feed
    const items = parseRSSFeed(feedText);
    console.log("Parsed items count:", items.length);
    if (items.length > 0) {
      console.log("First item fullContent length:", items[0].fullContent?.length || 0);
      console.log("Has content:encoded in feed:", feedText.includes("content:encoded"));
      // Log a small snippet to debug
      const ceIdx = feedText.indexOf("content:encoded");
      if (ceIdx !== -1) {
        console.log("content:encoded context:", feedText.substring(ceIdx, ceIdx + 100));
      }
    }

    if (items.length === 0) {
      return new Response(
        JSON.stringify({ imported: 0, message: "No items found in feed" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get existing newsletter links and their content_body status
    const { data: existingResources } = await supabase
      .from("resources")
      .select("id, external_link, content_body")
      .eq("content_type", "newsletter");

    const existingMap = new Map(
      existingResources?.map((r) => [r.external_link, r]) || []
    );

    // Separate new items from items needing content backfill
    const newItems = items.filter((item) => !existingMap.has(item.link));
    const backfillItems = items.filter((item) => {
      const existing = existingMap.get(item.link);
      return existing && !existing.content_body && item.fullContent;
    });
    
    console.log("New items to import:", newItems.length);
    console.log("Items to backfill content:", backfillItems.length);

    // Backfill existing newsletters with full content
    for (const item of backfillItems) {
      const existing = existingMap.get(item.link);
      if (existing) {
        await supabase
          .from("resources")
          .update({ content_body: item.fullContent })
          .eq("id", existing.id);
      }
    }

    if (newItems.length === 0) {
      return new Response(
        JSON.stringify({ 
          imported: 0, 
          backfilled: backfillItems.length,
          message: backfillItems.length > 0 
            ? `Backfilled ${backfillItems.length} newsletters with full content` 
            : "All items already exist" 
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Insert new newsletters
    const resourcesToInsert = newItems.map((item) => ({
      title: item.title,
      description: item.description,
      content_type: "newsletter",
      content_body: item.fullContent || null,
      external_link: item.link,
      thumbnail_url: item.thumbnail || null,
      published_at: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
      is_published: true,
      category: "newsletter",
    }));

    const { error: insertError } = await supabase
      .from("resources")
      .insert(resourcesToInsert);

    if (insertError) {
      console.error("Insert error:", insertError);
      throw new Error(`Failed to insert resources: ${insertError.message}`);
    }

    console.log("Successfully imported", newItems.length, "newsletters");

    return new Response(
      JSON.stringify({ 
        imported: newItems.length, 
        message: `Successfully imported ${newItems.length} newsletters` 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error syncing Substack:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
