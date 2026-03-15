import { User, useGetReportSummary } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

export default function Reports({ user }: { user: User }) {
  const { data: summary, isLoading } = useGetReportSummary();

  const pieData = summary ? [
    { name: 'Approved', value: summary.approved, color: '#22c55e' },
    { name: 'Under Review', value: summary.underReview, color: '#a855f7' },
    { name: 'Pending Payment', value: summary.pendingPayment, color: '#f97316' },
    { name: 'Rejected', value: summary.rejected, color: '#ef4444' },
  ] : [];

  const barData = summary ? [
    { name: 'Students', count: summary.totalUsers! - (summary.totalAdvisers || 0) - 2 }, // Estimate
    { name: 'Advisers', count: summary.totalAdvisers || 0 },
    { name: 'Events', count: summary.totalEvents || 0 },
  ] : [];

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1">Institution-wide overview of CRAD activities.</p>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">Loading analytics...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="shadow-lg border-border/50">
              <CardHeader className="border-b bg-muted/20">
                <CardTitle>Proposal Status Distribution</CardTitle>
              </CardHeader>
              <CardContent className="p-6 h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}/>
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-border/50">
              <CardHeader className="border-b bg-muted/20">
                <CardTitle>System Metrics</CardTitle>
              </CardHeader>
              <CardContent className="p-6 h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '12px' }} />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="col-span-1 lg:col-span-2 shadow-lg border-border/50 bg-primary text-primary-foreground border-none">
              <CardContent className="p-8 flex flex-col sm:flex-row items-center justify-around text-center gap-8">
                <div>
                  <p className="text-primary-foreground/70 font-medium uppercase tracking-widest text-sm mb-2">Total Submissions</p>
                  <p className="text-6xl font-display font-bold">{summary?.totalRequests}</p>
                </div>
                <div className="w-px h-16 bg-primary-foreground/20 hidden sm:block"></div>
                <div>
                  <p className="text-primary-foreground/70 font-medium uppercase tracking-widest text-sm mb-2">Overall Approval Rate</p>
                  <p className="text-6xl font-display font-bold">{(summary?.approvalRate || 0).toFixed(1)}%</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}
