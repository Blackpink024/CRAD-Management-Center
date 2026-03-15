import { Link, useLocation } from "wouter";
import { User } from "@workspace/api-client-react";
import { 
  BookOpen, 
  LayoutDashboard, 
  FileText, 
  CreditCard, 
  Users, 
  Calendar, 
  Bell, 
  Library, 
  BarChart3, 
  ShieldCheck,
  CheckSquare,
  ClipboardCheck
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader
} from "@/components/ui/sidebar";

export function AppSidebar({ user }: { user: User }) {
  const [location] = useLocation();

  const getLinks = () => {
    const base = [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    ];

    switch (user.role) {
      case "student":
        return [
          ...base,
          { title: "Submit Proposal", url: "/research/submit", icon: FileText },
          { title: "My Requests", url: "/research/my-requests", icon: BookOpen },
          { title: "Notifications", url: "/notifications", icon: Bell },
          { title: "Repository", url: "/repository", icon: Library },
          { title: "Events", url: "/events", icon: Calendar },
        ];
      case "adviser":
        return [
          ...base,
          { title: "Assigned Reviews", url: "/adviser/reviews", icon: CheckSquare },
          { title: "Notifications", url: "/notifications", icon: Bell },
          { title: "Repository", url: "/repository", icon: Library },
          { title: "Events", url: "/events", icon: Calendar },
        ];
      case "staff":
        return [
          ...base,
          { title: "All Requests", url: "/research/requests", icon: BookOpen },
          { title: "Verify Payments", url: "/payments", icon: CreditCard },
          { title: "Assign Advisers", url: "/assign-adviser", icon: Users },
          { title: "Final Approval", url: "/research/final-approval", icon: ClipboardCheck },
          { title: "Announcements", url: "/announcements", icon: Bell },
          { title: "Repository", url: "/repository", icon: Library },
          { title: "Events", url: "/events", icon: Calendar },
        ];
      case "admin":
        return [
          ...base,
          { title: "All Requests", url: "/research/requests", icon: BookOpen },
          { title: "Payments", url: "/payments", icon: CreditCard },
          { title: "Assign Advisers", url: "/assign-adviser", icon: Users },
          { title: "Final Approval", url: "/research/final-approval", icon: ClipboardCheck },
          { title: "Announcements", url: "/announcements", icon: Bell },
          { title: "Repository", url: "/repository", icon: Library },
          { title: "Events", url: "/events", icon: Calendar },
          { title: "User Management", url: "/users", icon: Users },
          { title: "Reports & Analytics", url: "/reports", icon: BarChart3 },
          { title: "Audit Logs", url: "/audit-logs", icon: ShieldCheck },
        ];
      default:
        return base;
    }
  };

  const links = getLinks();

  return (
    <Sidebar variant="sidebar">
      <SidebarHeader className="p-4 flex flex-row items-center gap-3">
        <div className="h-10 w-10 bg-accent rounded-xl flex items-center justify-center shadow-inner">
          <BookOpen className="h-6 w-6 text-primary" />
        </div>
        <div className="flex flex-col">
          <h2 className="font-display font-bold text-lg leading-tight text-sidebar-foreground">CRAD System</h2>
          <span className="text-xs text-sidebar-foreground/70 uppercase tracking-wider font-semibold">{user.role}</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {links.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                      <Link href={item.url} className="w-full flex items-center gap-3">
                        <item.icon className="h-4 w-4" />
                        <span className="font-medium">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
