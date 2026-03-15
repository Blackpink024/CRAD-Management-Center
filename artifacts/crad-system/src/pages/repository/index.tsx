import { User, useListRepository } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { FileText, Download, Building, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RepositoryList({ user }: { user: User }) {
  const { data: items, isLoading } = useListRepository();

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Research Repository</h1>
          <p className="text-muted-foreground mt-1">Browse approved and published institutional research.</p>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">Loading repository...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {items?.map((item) => (
              <Card key={item.id} className="hover-elevate shadow-md border-border/50 flex flex-col group">
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="h-10 w-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <FileText className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-lg line-clamp-2 mb-2">{item.researchTitle}</h3>
                  <div className="mt-auto pt-4 space-y-2 text-sm text-muted-foreground">
                    <p className="flex items-center gap-2"><UserIcon className="h-4 w-4" /> {item.researcher}</p>
                    <p className="flex items-center gap-2"><Building className="h-4 w-4" /> {item.department}</p>
                  </div>
                  <div className="mt-6 flex justify-between items-center pt-4 border-t border-border/50">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {item.approvedDate ? format(new Date(item.approvedDate), "MMM yyyy") : 'Published'}
                    </span>
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10">
                      <Download className="mr-2 h-4 w-4" /> View PDF
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
