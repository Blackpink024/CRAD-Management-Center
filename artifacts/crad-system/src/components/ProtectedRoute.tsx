import { useEffect } from "react";
import { useLocation } from "wouter";
import { useGetCurrentUser, UserRole, User } from "@workspace/api-client-react";
import { LoadingScreen } from "./LoadingScreen";

interface ProtectedRouteProps {
  component: React.ComponentType<{ user: User }>;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ component: Component, allowedRoles }: ProtectedRouteProps) {
  const [, setLocation] = useLocation();
  const { data: user, isLoading, error } = useGetCurrentUser({
    query: { retry: false, refetchOnWindowFocus: false }
  });

  useEffect(() => {
    if (!isLoading && (error || !user)) {
      setLocation("/login");
    }
  }, [user, isLoading, error, setLocation]);

  if (isLoading) return <LoadingScreen />;
  if (!user) return null;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-4xl font-display font-bold text-destructive">Access Denied</h1>
          <p className="text-muted-foreground">You do not have permission to view this page.</p>
          <button 
            onClick={() => setLocation("/dashboard")}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover-elevate active-elevate-2"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <Component user={user} />;
}
