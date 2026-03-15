import { useState } from "react";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLogin, getGetCurrentUserQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, LogIn, AlertCircle } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useLogin({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCurrentUserQueryKey() });
        setLocation("/dashboard");
      },
      onError: (err: any) => {
        setErrorMsg(err.message || "Invalid email or password");
      }
    }
  });

  function onSubmit(values: z.infer<typeof loginSchema>) {
    setErrorMsg(null);
    loginMutation.mutate({ data: values });
  }

  return (
    <div className="min-h-screen w-full flex">
      {/* Left side - Form */}
      <div className="w-full lg:w-[480px] flex flex-col justify-center px-8 sm:px-16 bg-card relative z-10 shadow-2xl">
        <div className="w-full max-w-sm mx-auto space-y-8">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-display font-bold tracking-tight text-foreground">Welcome Back</h1>
            <p className="text-muted-foreground text-sm">
              Sign in to the Center for Research and Development Management System.
            </p>
          </div>

          {errorMsg && (
            <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errorMsg}</AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="name@university.edu" 
                        className="h-12 px-4 rounded-xl bg-background hover-elevate"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="••••••••" 
                        className="h-12 px-4 rounded-xl bg-background hover-elevate"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                className="w-full h-12 text-base font-semibold rounded-xl bg-primary hover:bg-primary/90 hover-elevate active-elevate-2 mt-4"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Signing in..." : (
                  <>
                    Sign In <LogIn className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </form>
          </Form>

          <div className="text-center text-sm text-muted-foreground pt-4">
            Need access? Contact your department administrator.
          </div>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:block flex-1 relative bg-primary">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
          alt="University Architecture" 
          className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/50 to-transparent" />
        
        <div className="absolute bottom-16 left-16 max-w-2xl text-primary-foreground">
          <h2 className="text-5xl font-display font-bold mb-4">Empowering Research Innovation</h2>
          <p className="text-lg opacity-90 leading-relaxed font-medium">
            A centralized platform for managing proposals, coordinating reviews, tracking funding, and fostering academic excellence.
          </p>
        </div>
      </div>
    </div>
  );
}
