import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function Logo({ className, size = "md" }: LogoProps) {
  const sizes = {
    sm: "h-8",
    md: "h-10",
    lg: "h-14",
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Discovery Logo Mark - Circle with Handle */}
      <div className={cn("relative", sizes[size])}>
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-auto"
        >
          {/* Main circle */}
          <circle
            cx="20"
            cy="24"
            r="16"
            className="fill-primary"
          />
          {/* Handle */}
          <path
            d="M32 12 L44 4"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            className="text-foreground"
          />
          {/* Inner highlight */}
          <circle
            cx="16"
            cy="20"
            r="4"
            className="fill-background/30"
          />
        </svg>
      </div>
      {/* Wordmark */}
      <span className={cn(
        "font-display font-black uppercase tracking-tight",
        size === "sm" && "text-lg",
        size === "md" && "text-xl",
        size === "lg" && "text-3xl"
      )}>
        <span className="text-primary">The</span>
        <span className="text-foreground ml-1">Discovery</span>
      </span>
    </div>
  );
}
