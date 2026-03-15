import { User, useCreateResearchRequest, getListResearchRequestsQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FileUp, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const submitSchema = z.object({
  researchTitle: z.string().min(5, "Title must be at least 5 characters"),
  department: z.string().min(2, "Department is required"),
  description: z.string().min(20, "Description needs to be detailed (20+ chars)"),
  budget: z.coerce.number().min(0, "Budget cannot be negative"),
  proposalFile: z.string().optional(),
});

export default function SubmitProposal({ user }: { user: User }) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof submitSchema>>({
    resolver: zodResolver(submitSchema),
    defaultValues: {
      researchTitle: "",
      department: user.department || "",
      description: "",
      budget: 0,
      proposalFile: "",
    }
  });

  const createMutation = useCreateResearchRequest({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListResearchRequestsQueryKey() });
        toast({ title: "Success", description: "Proposal submitted successfully!" });
        setLocation("/research/my-requests");
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Error", description: err.message || "Failed to submit." });
      }
    }
  });

  function onSubmit(values: z.infer<typeof submitSchema>) {
    createMutation.mutate({ data: values });
  }

  return (
    <Layout user={user}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Submit Proposal</h1>
          <p className="text-muted-foreground mt-1">Start the clearance process for your research project.</p>
        </div>

        <Card className="shadow-lg border-border/50">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle>Proposal Details</CardTitle>
            <CardDescription>All fields are required unless marked otherwise.</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <FormField
                  control={form.control}
                  name="researchTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Research Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter the full title of your research" className="h-11" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Department</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. College of Science" className="h-11" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="budget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Proposed Budget ($)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="0.00" className="h-11" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Abstract / Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Provide a brief summary of your research objectives and methodology." 
                          className="min-h-[120px] resize-y" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="proposalFile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Proposal Document (Optional for Draft)</FormLabel>
                      <div className="flex gap-3 items-center">
                        <Button type="button" variant="outline" className="h-11 border-dashed">
                          <FileUp className="mr-2 h-4 w-4" /> Upload PDF
                        </Button>
                        <FormControl>
                          <Input placeholder="Or enter file URL directly" className="h-11 flex-1" {...field} />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4 flex justify-end">
                  <Button 
                    type="submit" 
                    size="lg"
                    className="font-semibold bg-primary hover:bg-primary/90 hover-elevate active-elevate-2 shadow-md shadow-primary/20"
                    disabled={createMutation.isPending}
                  >
                    {createMutation.isPending ? "Submitting..." : (
                      <>
                        Submit for Clearance <Send className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
