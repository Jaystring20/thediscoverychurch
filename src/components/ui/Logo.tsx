import { cn } from "@/lib/utils";
import { useTheme } from "@/contexts/ThemeContext";
import logoWhite from "@/assets/logo-white.svg";
import logoLemon from "@/assets/logo-lemon.svg";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function Logo({ className, size = "md" }: LogoProps) {
  const { theme } = useTheme();
  
  const sizes = {
    sm: "h-8",
    md: "h-10",
    lg: "h-14",
  };

  // Use white logo on dark backgrounds, lemon on light backgrounds
  const logoSrc = theme === "dark" ? logoWhite : logoLemon;

  return (
    <div className={cn("flex items-center", className)}>
      <img 
        src={logoSrc} 
        alt="The Discovery" 
        className={cn("w-auto", sizes[size])}
      />
    </div>
  );
}
