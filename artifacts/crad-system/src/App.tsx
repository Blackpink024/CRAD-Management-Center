import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import NotFound from "@/pages/not-found";

import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import SubmitProposal from "./pages/research/submit";
import ResearchList from "./pages/research/list";
import ResearchDetail from "./pages/research/detail";
import PaymentsList from "./pages/payments/list";
import AdviserReviews from "./pages/adviser/reviews";
import AssignAdviserPage from "./pages/assign-adviser/index";
import EventsList from "./pages/events/index";
import RepositoryList from "./pages/repository/index";
import UsersList from "./pages/admin/users";
import Reports from "./pages/admin/reports";
import Announcements from "./pages/announcements";
import NotificationsPage from "./pages/notifications";
import AuditLogs from "./pages/audit-logs";
import FinalApproval from "./pages/research/final-approval";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/">
        <Redirect to="/login" />
      </Route>
      <Route path="/login" component={Login} />
      
      {/* Protected Routes */}
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      
      {/* Student Routes */}
      <Route path="/research/submit">
        <ProtectedRoute component={SubmitProposal} allowedRoles={['student']} />
      </Route>
      <Route path="/research/my-requests">
        <ProtectedRoute component={(props) => <ResearchList {...props} isMyRequests={true} />} allowedRoles={['student']} />
      </Route>
      
      {/* Shared/Admin/Staff Research Routes */}
      <Route path="/research/requests">
        <ProtectedRoute component={ResearchList} allowedRoles={['staff', 'admin']} />
      </Route>
      <Route path="/research/requests/:id">
        <ProtectedRoute component={ResearchDetail} />
      </Route>
      
      {/* Payments */}
      <Route path="/payments">
        <ProtectedRoute component={PaymentsList} allowedRoles={['staff', 'admin']} />
      </Route>
      
      {/* Adviser */}
      <Route path="/adviser/reviews">
        <ProtectedRoute component={AdviserReviews} allowedRoles={['adviser']} />
      </Route>
      
      {/* Assignment */}
      <Route path="/assign-adviser">
        <ProtectedRoute component={AssignAdviserPage} allowedRoles={['staff', 'admin']} />
      </Route>

      {/* Final Approval */}
      <Route path="/research/final-approval">
        <ProtectedRoute component={FinalApproval} allowedRoles={['staff', 'admin']} />
      </Route>

      {/* General Institutional Feeds */}
      <Route path="/events">
        <ProtectedRoute component={EventsList} />
      </Route>
      <Route path="/repository">
        <ProtectedRoute component={RepositoryList} />
      </Route>
      
      {/* Admin Specific */}
      <Route path="/users">
        <ProtectedRoute component={UsersList} allowedRoles={['admin']} />
      </Route>
      <Route path="/reports">
        <ProtectedRoute component={Reports} allowedRoles={['admin']} />
      </Route>

      <Route path="/announcements">
        <ProtectedRoute component={Announcements} />
      </Route>
      <Route path="/notifications">
        <ProtectedRoute component={NotificationsPage} />
      </Route>
      <Route path="/audit-logs">
        <ProtectedRoute component={AuditLogs} allowedRoles={['admin']} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={0}>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
