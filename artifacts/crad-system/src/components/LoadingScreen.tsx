import { Loader2 } from "lucide-react";

export function LoadingScreen() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background">
      <div className="flex flex-col items-center space-y-4">
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 rounded-full blur-xl bg-primary/20 animate-pulse"></div>
          <Loader2 className="h-12 w-12 text-primary animate-spin relative z-10" />
        </div>
        <h2 className="font-display text-xl font-semibold text-foreground">Loading CRAD System...</h2>
      </div>
    </div>
  );
}
