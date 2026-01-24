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
    // Check if user has already accepted cookies (persistent) or seen splash this session
    const hasAcceptedCookies = localStorage.getItem("cookieConsent") === "accepted";
    const hasSeenSplashSession = sessionStorage.getItem("hasSeenSplash");
    
    // Skip splash for returning users who accepted cookies OR who already saw it this session
    if (hasAcceptedCookies || hasSeenSplashSession) {
      setAppReady(true);
    } else {
      setShowSplash(true);
    }
  }, []);

  const handleSplashComplete = () => {
    sessionStorage.setItem("hasSeenSplash", "true");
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
