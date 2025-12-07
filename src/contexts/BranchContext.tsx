import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";
import type { Tables } from "@/integrations/supabase/types";

type Branch = Tables<"branches">;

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
      const { data } = await supabase
        .from("branches")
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
        const { data: branch } = await supabase
          .from("branches")
          .select("*")
          .eq("id", profile.branch_id)
          .single();
        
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
      // Fetch the updated branch
      const { data: branch } = await supabase
        .from("branches")
        .select("*")
        .eq("id", branchId)
        .single();
      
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
