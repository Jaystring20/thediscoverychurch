import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin, Phone, Mail, Users, Star, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MainLayout } from "@/components/layout/MainLayout";
import type { Tables } from "@/integrations/supabase/types";

type Branch = Tables<"branches">;

const Branches = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mapboxToken, setMapboxToken] = useState("");
  const [isMapReady, setIsMapReady] = useState(false);

  useEffect(() => {
    const fetchBranches = async () => {
      const { data } = await supabase.from("branches").select("*").order("name");
      if (data) setBranches(data);
    };
    fetchBranches();
  }, []);

  useEffect(() => {
    if (!mapContainer.current || !mapboxToken || isMapReady) return;

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [3.3792, 6.5244], // Lagos
      zoom: 10,
      pitch: 45,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    map.current.on("load", () => {
      setIsMapReady(true);
    });

    return () => {
      map.current?.remove();
    };
  }, [mapboxToken]);

  useEffect(() => {
    if (!map.current || !isMapReady || branches.length === 0) return;

    // Clear existing markers
    const markers = document.querySelectorAll(".mapboxgl-marker");
    markers.forEach((marker) => marker.remove());

    // Add markers for each branch
    branches.forEach((branch) => {
      const el = document.createElement("div");
      el.className = "cursor-pointer";
      el.innerHTML = `
        <div class="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-lg border-2 border-white transform hover:scale-110 transition-transform">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
          </svg>
        </div>
      `;

      el.addEventListener("click", () => {
        setSelectedBranch(branch);
        map.current?.flyTo({
          center: [Number(branch.longitude), Number(branch.latitude)],
          zoom: 14,
        });
      });

      new mapboxgl.Marker(el)
        .setLngLat([Number(branch.longitude), Number(branch.latitude)])
        .addTo(map.current!);
    });
  }, [branches, isMapReady]);

  const filteredBranches = branches.filter(
    (branch) =>
      branch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      branch.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBranchClick = (branch: Branch) => {
    setSelectedBranch(branch);
    if (map.current) {
      map.current.flyTo({
        center: [Number(branch.longitude), Number(branch.latitude)],
        zoom: 14,
      });
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <section className="py-12 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                Find Your <span className="gradient-text">Branch</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Discover a Discovery branch near you and become part of our growing family
              </p>
            </motion.div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Branch List */}
            <div className="lg:col-span-1 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search branches..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {filteredBranches.map((branch, index) => (
                  <motion.div
                    key={branch.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleBranchClick(branch)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md ${
                      selectedBranch?.id === branch.id
                        ? "border-primary bg-primary/5 shadow-md"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display font-semibold">{branch.name}</h3>
                          {branch.is_pilot && (
                            <Badge variant="secondary" className="text-xs">
                              <Star className="h-3 w-3 mr-1" />
                              Pilot
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3" />
                          {branch.location}
                        </p>
                      </div>
                    </div>
                    {branch.leader_name && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Led by {branch.leader_name}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Map */}
            <div className="lg:col-span-2">
              {!mapboxToken ? (
                <div className="h-[600px] rounded-2xl border border-border bg-muted/50 flex items-center justify-center">
                  <div className="text-center p-8 max-w-md">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Enter Mapbox Token</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      To view the interactive map, please enter your Mapbox public token.
                      Get one at{" "}
                      <a
                        href="https://mapbox.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        mapbox.com
                      </a>
                    </p>
                    <Input
                      placeholder="pk.your_mapbox_token..."
                      value={mapboxToken}
                      onChange={(e) => setMapboxToken(e.target.value)}
                      className="mb-3"
                    />
                    <p className="text-xs text-muted-foreground">
                      Your token is stored locally and not sent to our servers.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative h-[600px] rounded-2xl overflow-hidden border border-border shadow-lg">
                  <div ref={mapContainer} className="absolute inset-0" />

                  {/* Selected Branch Card */}
                  {selectedBranch && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 glass-card rounded-xl p-4"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-display font-bold text-lg">
                            {selectedBranch.name}
                          </h3>
                          {selectedBranch.is_pilot && (
                            <Badge variant="secondary" className="text-xs mt-1">
                              <Star className="h-3 w-3 mr-1" />
                              Pilot Branch
                            </Badge>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedBranch(null)}
                        >
                          ×
                        </Button>
                      </div>

                      <p className="text-sm text-muted-foreground mb-3">
                        {selectedBranch.description || "Join us for worship and fellowship"}
                      </p>

                      <div className="space-y-2 text-sm">
                        <p className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-primary" />
                          {selectedBranch.location}
                        </p>
                        {selectedBranch.leader_name && (
                          <p className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-primary" />
                            {selectedBranch.leader_name}
                          </p>
                        )}
                        {selectedBranch.contact_email && (
                          <p className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-primary" />
                            {selectedBranch.contact_email}
                          </p>
                        )}
                      </div>

                      <Button className="w-full mt-4" size="sm">
                        View Communities
                      </Button>
                    </motion.div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Branches;
