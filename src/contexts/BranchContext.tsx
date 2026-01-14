import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";
import type { Tables } from "@/integrations/supabase/types";

// Use the public view type which excludes contact_email for security
type Branch = Tables<"branches_public">;

interface BranchContextType {
  userBranch: Branch | null;
  allBranches: Branch[];
  loading: boolean;
  updateUserBranch: (branchId: string) => Promise<{ error: Error | null }>;
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

export function BranchProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [userBranch, setUserBranch] = useState<Branch | null>(null);
  const [allBranches, setAllBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch all branches on mount
  useEffect(() => {
    const fetchBranches = async () => {
      // Use the public view that excludes sensitive contact information
      const { data } = await supabase
        .from("branches_public")
        .select("*")
        .order("name");
      
      if (data) {
        setAllBranches(data);
      }
    };

    fetchBranches();
  }, []);

  // Fetch user's branch when user changes
  useEffect(() => {
    const fetchUserBranch = async () => {
      if (!user) {
        setUserBranch(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      
      // Get user's profile to find their branch_id
      const { data: profile } = await supabase
        .from("profiles")
        .select("branch_id")
        .eq("id", user.id)
        .single();

      if (profile?.branch_id) {
        // Use the public view that excludes sensitive contact information
        const { data: branch } = await supabase
          .from("branches_public")
          .select("*")
          .eq("id", profile.branch_id)
          .maybeSingle();
        
        setUserBranch(branch);
      } else {
        setUserBranch(null);
      }

      setLoading(false);
    };

    fetchUserBranch();
  }, [user]);

  const updateUserBranch = async (branchId: string) => {
    if (!user) {
      return { error: new Error("User not authenticated") };
    }

    const { error } = await supabase
      .from("profiles")
      .update({ branch_id: branchId })
      .eq("id", user.id);

    if (!error) {
      // Fetch the updated branch using public view
      const { data: branch } = await supabase
        .from("branches_public")
        .select("*")
        .eq("id", branchId)
        .maybeSingle();
      
      setUserBranch(branch);
    }

    return { error: error as Error | null };
  };

  return (
    <BranchContext.Provider value={{ userBranch, allBranches, loading, updateUserBranch }}>
      {children}
    </BranchContext.Provider>
  );
}

export function useBranch() {
  const context = useContext(BranchContext);
  if (context === undefined) {
    throw new Error("useBranch must be used within a BranchProvider");
  }
  return context;
}
