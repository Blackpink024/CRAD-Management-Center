import { User, useListEvents } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { Calendar, MapPin } from "lucide-react";

export default function EventsList({ user }: { user: User }) {
  const { data: events, isLoading } = useListEvents();

  return (
    <Layout user={user}>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Institutional Events</h1>
          <p className="text-muted-foreground mt-1">Defenses, presentations, and academic gatherings.</p>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">Loading events...</div>
        ) : (
          <div className="space-y-4">
            {events?.map((evt) => (
              <Card key={evt.id} className="shadow-sm hover-elevate border-border/50 overflow-hidden flex flex-col sm:flex-row">
                <div className="bg-primary/5 sm:w-48 p-6 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-border/50 text-center">
                  <span className="text-primary font-bold uppercase tracking-wider text-sm">{format(new Date(evt.eventDate), "MMM")}</span>
                  <span className="text-5xl font-display font-bold text-foreground my-1">{format(new Date(evt.eventDate), "d")}</span>
                  <span className="text-muted-foreground font-medium text-sm">{format(new Date(evt.eventDate), "h:mm a")}</span>
                </div>
                <CardContent className="p-6 flex-1 flex flex-col justify-center">
                  <h3 className="text-xl font-bold mb-2">{evt.eventTitle}</h3>
                  {evt.description && <p className="text-muted-foreground mb-4">{evt.description}</p>}
                  
                  <div className="flex flex-wrap gap-4 text-sm font-medium text-muted-foreground mt-auto">
                    {evt.location && (
                      <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-accent" /> {evt.location}</span>
                    )}
                    {evt.researchTitle && (
                      <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4 text-primary" /> Topic: {evt.researchTitle}</span>
                    )}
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
