import { motion } from "framer-motion";
import { Users, Linkedin, Twitter, Mail } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import revVictorImg from "@/assets/rev-victor-adeyemi.jpg";
import pastorJumokeImg from "@/assets/pastor-jumoke-adeyemi.jpg";
import pastorDotunImg from "@/assets/pastor-dotun-oyawoye.jpg";
import pastorElijahImg from "@/assets/pastor-elijah-samuel.jpg";

const globalLeaders = [
  {
    name: "Rev. Victor Adeyemi",
    role: "Global Lead Pastor, Global Harvest & The Discovery",
    bio: "Leading with vision and passion to raise a generation of world-changers across the nations.",
    image: revVictorImg,
  },
  {
    name: "Pastor Jumoke Adeyemi",
    role: "Vice President, Global Harvest Church & The Discovery",
    bio: "Dedicated to nurturing disciples and building a community of purpose-driven believers.",
    image: pastorJumokeImg,
  },
  {
    name: "Pastor Dotun Oyawoye",
    role: "National Lead Pastor, The Discovery",
    bio: "Committed to equipping and empowering the next generation for kingdom impact.",
    image: pastorDotunImg,
  },
  {
    name: "Pastor Elijah Ayodele Samuel",
    role: "Lead Pastor, The Discovery Lagos",
    bio: "Passionate about authentic worship and transforming lives through the power of the Gospel.",
    image: pastorElijahImg,
  },
];

export const LeadershipTeam = () => {
  const { data: branches } = useQuery({
    queryKey: ["branches-pastors"],
    queryFn: async () => {
      // Use public view that excludes sensitive contact information
      const { data, error } = await supabase
        .from("branches_public")
        .select("id, name, pastor_name, pastor_image_url, pastor_bio")
        .not("pastor_name", "is", null);
      if (error) throw error;
      return data;
    },
  });

  // Convert branch pastors to leader format, excluding Lagos (already in global leaders)
  const branchPastors = (branches || [])
    .filter(branch => branch.name !== "Lagos" && branch.pastor_name)
    .map(branch => ({
      name: branch.pastor_name!,
      role: `Lead Pastor, The Discovery ${branch.name}`,
      bio: branch.pastor_bio || "Serving faithfully to build disciples and transform communities.",
      image: branch.pastor_image_url || null,
    }));

  const allLeaders = [...globalLeaders, ...branchPastors];

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/5 to-background" />
      <motion.div 
        className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div 
        className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl"
        animate={{ scale: [1.2, 1, 1.2] }}
        transition={{ duration: 10, repeat: Infinity }}
      />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20 text-secondary mb-6"
            whileHover={{ scale: 1.05 }}
          >
            <Users className="h-4 w-4" />
            <span className="text-sm font-medium">Our Leaders</span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Meet The <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary via-primary to-accent">Team</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Passionate leaders committed to raising a generation that discovers and lives out their God-given purpose
          </p>
        </motion.div>

        {/* Leaders Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {allLeaders.map((leader, index) => (
            <motion.div
              key={leader.name}
              initial={{ opacity: 0, y: 50, scale: 0.9, rotateY: -10 }}
              whileInView={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15, duration: 0.6, type: "spring", stiffness: 100 }}
            >
              <motion.div
                className="group relative cursor-pointer"
                whileHover={{ 
                  y: -15, 
                  rotateY: 5,
                  z: 50,
                }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                {/* Image Container */}
                <div className="relative mb-6 rounded-2xl overflow-hidden">
                  <div className="aspect-[3/4] relative">
                    {leader.image ? (
                      <img 
                        src={leader.image} 
                        alt={leader.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-secondary/20 to-accent/20 flex items-center justify-center">
                        <Users className="h-16 w-16 text-muted-foreground/50" />
                      </div>
                    )}
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                    
                    {/* Decorative border */}
                    <div className="absolute inset-0 rounded-2xl border-2 border-primary/0 group-hover:border-primary/30 transition-colors" />
                  </div>

                  {/* Social links overlay */}
                  <motion.div 
                    className="absolute bottom-4 left-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    initial={{ y: 20 }}
                    whileHover={{ y: 0 }}
                  >
                    <a 
                      href="#" 
                      className="p-2 bg-background/80 backdrop-blur-sm rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                    <a 
                      href="#" 
                      className="p-2 bg-background/80 backdrop-blur-sm rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      <Twitter className="h-4 w-4" />
                    </a>
                    <a 
                      href="#" 
                      className="p-2 bg-background/80 backdrop-blur-sm rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      <Mail className="h-4 w-4" />
                    </a>
                  </motion.div>
                </div>

                {/* Info */}
                <div className="text-center">
                  <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">
                    {leader.name}
                  </h3>
                  <p className="text-sm font-medium text-primary/80 mb-3">{leader.role}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{leader.bio}</p>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
