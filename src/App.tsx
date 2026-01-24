import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { BranchProvider } from "@/contexts/BranchContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AnimatedRoutes } from "@/components/AnimatedRoutes";
import { SplashScreen } from "@/components/SplashScreen";
import { CookieConsent } from "@/components/CookieConsent";
import { MetaPixelProvider } from "@/components/MetaPixelProvider";

const queryClient = new QueryClient();

const App = () => {
  const [showSplash, setShowSplash] = useState(false);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    // Check multiple conditions for skipping splash
    const hasAcceptedCookies = localStorage.getItem("cookieConsent") === "accepted";
    const hasDeclinedCookies = localStorage.getItem("cookieConsent") === "declined";
    const hasSeenSplashEver = localStorage.getItem("hasSeenSplash") === "true"; // Persistent!
    const hasHashAnchor = window.location.hash.length > 0; // e.g., #manifesto, #register
    
    // Skip splash for:
    // 1. Returning users who accepted OR declined cookies (they've interacted before)
    // 2. Users who have EVER seen the splash (persistent localStorage)
    // 3. Direct anchor links (they have specific intent from email/shared links)
    if (hasAcceptedCookies || hasDeclinedCookies || hasSeenSplashEver || hasHashAnchor) {
      setAppReady(true);
      
      // If there's a hash anchor, ensure we scroll to it after React renders
      if (hasHashAnchor) {
        localStorage.setItem("hasSeenSplash", "true"); // Mark as seen permanently
        setTimeout(() => {
          const element = document.getElementById(window.location.hash.slice(1));
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }, 100); // Small delay to ensure DOM is ready
      }
    } else {
      setShowSplash(true);
    }
  }, []);

  const handleSplashComplete = () => {
    localStorage.setItem("hasSeenSplash", "true"); // Persistent - won't show again
    setShowSplash(false);
    setAppReady(true);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
        {appReady && (
          <AuthProvider>
            <BranchProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <BrowserRouter>
                  <MetaPixelProvider>
                    <AnimatedRoutes />
                    <CookieConsent />
                  </MetaPixelProvider>
                </BrowserRouter>
              </TooltipProvider>
            </BranchProvider>
          </AuthProvider>
        )}
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
