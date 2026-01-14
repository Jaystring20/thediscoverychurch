import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { supabase } from "@/integrations/supabase/client";
import { MapPin, ChevronRight, Star } from "lucide-react";

interface Branch {
  id: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  is_pilot?: boolean;
  leader_name?: string;
}

export function BranchesMapSection() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [mapboxToken, setMapboxToken] = useState<string>("");
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);

  const handleBranchClick = (branch: Branch) => {
    setSelectedBranch(branch.id);
    if (map.current) {
      map.current.flyTo({
        center: [branch.longitude, branch.latitude],
        zoom: 10,
        duration: 1500,
      });
    }
  };

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const { data } = await supabase.functions.invoke("get-mapbox-token");
        if (data?.token) {
          setMapboxToken(data.token);
        }
      } catch (error) {
        console.error("Error fetching Mapbox token:", error);
      }
    };

    const fetchBranches = async () => {
      // Use the public view that excludes sensitive contact information
      const { data, error } = await supabase.from("branches_public").select("*");
      if (!error && data) {
        setBranches(data);
      }
    };

    fetchToken();
    fetchBranches();
  }, []);

  useEffect(() => {
    if (!mapContainer.current || !mapboxToken || branches.length === 0) return;

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [8.6753, 9.082], // Center of Nigeria
      zoom: 5.5,
      pitch: 0,
      interactive: true,
    });

    map.current.addControl(
      new mapboxgl.NavigationControl({ visualizePitch: false }),
      "top-right"
    );

    // Disable scroll zoom for smoother page scrolling
    map.current.scrollZoom.disable();

    // Add markers for each branch
    branches.forEach((branch) => {
      // Create custom marker element
      const markerEl = document.createElement("div");
      markerEl.className = "branch-marker";
      markerEl.style.cssText = "cursor: pointer; position: relative;";
      markerEl.innerHTML = `
        <div style="position: relative; cursor: pointer;">
          <div style="width: 20px; height: 20px; border-radius: 50%; background: hsl(75, 100%, 46%); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite; position: absolute; opacity: 0.75;"></div>
          <div style="width: 20px; height: 20px; border-radius: 50%; background: hsl(75, 100%, 46%); position: relative; z-index: 10; border: 3px solid white; box-shadow: 0 4px 14px rgba(0,0,0,0.3);"></div>
        </div>
      `;

      // Create popup
      const popup = new mapboxgl.Popup({
        offset: 25,
        closeButton: false,
        closeOnClick: false,
        className: "branch-popup",
      }).setHTML(`
        <div class="p-3 min-w-[200px]">
          <div class="flex items-center gap-2 mb-1">
            ${branch.is_pilot ? '<span class="px-2 py-0.5 text-xs font-semibold bg-primary/20 text-primary rounded-full">PILOT</span>' : ''}
          </div>
          <h3 class="font-bold text-foreground text-base">${branch.name}</h3>
          <p class="text-muted-foreground text-sm flex items-center gap-1 mt-1">
            <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
            ${branch.location}
          </p>
          ${branch.leader_name ? `<p class="text-xs text-muted-foreground mt-1">Led by ${branch.leader_name}</p>` : ''}
        </div>
      `);

      const marker = new mapboxgl.Marker(markerEl)
        .setLngLat([branch.longitude, branch.latitude])
        .addTo(map.current!);

      // Show popup on hover
      markerEl.addEventListener("mouseenter", () => {
        popup.setLngLat([branch.longitude, branch.latitude]).addTo(map.current!);
      });

      markerEl.addEventListener("mouseleave", () => {
        popup.remove();
      });

      // Click to fly to location
      markerEl.addEventListener("click", () => {
        map.current?.flyTo({
          center: [branch.longitude, branch.latitude],
          zoom: 10,
          duration: 1500,
        });
      });
    });

    return () => {
      map.current?.remove();
    };
  }, [mapboxToken, branches]);

  return (
    <section id="branches" className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-wider mb-4 block">
            Find Us Across Nigeria
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
            Your Home, <span className="gradient-text">Everywhere</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From Lagos to UI, Bodija to Ekiti, The Discovery is a growing network 
            of young believers united by faith and purpose.
          </p>
        </motion.div>

        <motion.div
          className="relative rounded-3xl overflow-hidden shadow-2xl border border-border"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          {/* Map container */}
          <div ref={mapContainer} className="w-full h-[500px] md:h-[600px]" />

          {/* Overlay gradient */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background/20 via-transparent to-background/10 rounded-3xl" />

          {/* Branch count badge */}
          <div className="absolute bottom-6 left-6 glass-card px-4 py-3 rounded-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <MapPin className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{branches.length}</p>
              <p className="text-xs text-muted-foreground">Branches Nationwide</p>
            </div>
          </div>

          {/* Legend */}
          <div className="absolute top-6 left-6 glass-card px-4 py-3 rounded-xl">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
              <span className="text-muted-foreground">Discovery Branch</span>
            </div>
          </div>
        </motion.div>

        {/* Branch List */}
        <motion.div
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          {branches.map((branch, index) => (
            <motion.button
              key={branch.id}
              onClick={() => handleBranchClick(branch)}
              className={`group relative p-4 rounded-2xl border text-left transition-all duration-300 ${
                selectedBranch === branch.id
                  ? "bg-primary/10 border-primary shadow-lg shadow-primary/10"
                  : "bg-card/50 border-border hover:bg-card hover:border-primary/50 hover:shadow-md"
              }`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -2 }}
            >
              {branch.is_pilot && (
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                  <Star className="w-3 h-3 text-primary-foreground fill-current" />
                </div>
              )}
              
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className={`font-semibold truncate transition-colors ${
                    selectedBranch === branch.id ? "text-primary" : "group-hover:text-primary"
                  }`}>
                    {branch.name}
                  </h4>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{branch.location}</span>
                  </p>
                </div>
                <ChevronRight className={`w-4 h-4 flex-shrink-0 mt-1 transition-all ${
                  selectedBranch === branch.id 
                    ? "text-primary translate-x-0" 
                    : "text-muted-foreground group-hover:text-primary group-hover:translate-x-1"
                }`} />
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Custom styles for map markers */}
      <style>{`
        @keyframes ping {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
        .branch-marker {
          cursor: pointer;
        }
        .branch-popup .mapboxgl-popup-content {
          background: hsl(var(--card));
          border: 1px solid hsl(var(--border));
          border-radius: 12px;
          padding: 0;
          box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.3);
        }
        .branch-popup .mapboxgl-popup-tip {
          border-top-color: hsl(var(--card));
        }
        .mapboxgl-ctrl-group {
          background: hsl(var(--card)) !important;
          border: 1px solid hsl(var(--border)) !important;
          border-radius: 8px !important;
        }
        .mapboxgl-ctrl-group button {
          background: transparent !important;
        }
        .mapboxgl-ctrl-group button:hover {
          background: hsl(var(--muted)) !important;
        }
      `}</style>
    </section>
  );
}
