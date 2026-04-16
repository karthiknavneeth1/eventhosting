import AdminLayout from "@/components/AdminLayout";
import { useAnalytics } from "@/hooks/useAdmin";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  LineChart, 
  Line, 
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { Users, Calendar, Ticket, IndianRupee, Globe, Monitor, MousePointer2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface AnalyticsData {
  stats: {
    totalUsers: number;
    totalEvents: number;
    totalRegistrations: number;
    totalRevenue: number;
    totalVisits: number;
    uniqueVisitors: number;
  };
  serverStats?: {
    cpuUsage: number;
    totalMemory: number;
    usedMemory: number;
    freeMemory: number;
    uptime: number;
    platform: string;
    cpus: number;
    loadAvg: number[];
  };
  deviceStats?: Array<{ name: string; value: number }>;
  popularPages?: Array<{ path: string; count: number }>;
  browserStats?: Array<{ name: string; value: number }>;
  locationStats?: Array<{ name: string; value: number }>;
  timeline: Array<{ date: string; count: number }>;
  visitorTimeline?: Array<{ date: string; count: number; unique: number }>;
  categories: Array<{ eventType: string; count: number }>;
  recentRegistrations: Array<{
    id: string;
    paymentAmount: number;
    paymentStatus: string;
    registeredAt: string;
    User: { name: string; email: string; collegeName?: string };
    Event: { title: string };
  }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const AdminDashboard = () => {
  const { data, isLoading } = useAnalytics();
  const { user } = useAuth();
  const analytics = data as AnalyticsData;

  if (isLoading) return <AdminLayout><div>Loading analytics...</div></AdminLayout>;

  const stats = [
    { title: "Total Users", value: analytics?.stats?.totalUsers, icon: Users, color: "text-blue-600" },
    { title: "Total Events", value: analytics?.stats?.totalEvents, icon: Calendar, color: "text-green-600" },
    { title: "Registrations", value: analytics?.stats?.totalRegistrations, icon: Ticket, color: "text-amber-600" },
    { title: "Total Revenue", value: `₹${analytics?.stats?.totalRevenue}`, icon: IndianRupee, color: "text-purple-600" },
  ];

  // Add visitor stats for super_admin and developer
  if (user?.role === 'super_admin' || user?.role === 'developer') {
    stats.unshift({ 
      title: "Unique Visitors", 
      value: analytics?.stats?.uniqueVisitors || 0, 
      icon: Users, 
      color: "text-indigo-600" 
    });
    stats.unshift({ 
      title: "Total Visits", 
      value: analytics?.stats?.totalVisits || 0, 
      icon: Globe, 
      color: "text-rose-600" 
    });
  }

  const getCpuColor = (usage: number) => {
    if (usage > 80) return "text-red-500";
    if (usage > 50) return "text-amber-500";
    return "text-green-500";
  };

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black font-heading uppercase tracking-wider">Analytics Overview</h1>
          <p className="text-muted-foreground standout-text font-medium">Monitor performance and growth of KRIVVAS'26.</p>
        </div>
        <div className="flex gap-2">
          {(user?.role === 'super_admin' || user?.role === 'developer') && (
            <Button variant="outline" className="font-bold border-indigo-500/20 hover:bg-indigo-500/5 shadow-sm" asChild>
              <a href={(import.meta.env.VITE_API_URL || '/api').replace(/\/api$/, '') + '/status'} target="_blank" rel="noopener noreferrer">
                <Monitor className="mr-2 h-4 w-4 text-indigo-500" />
                Live Server Status
              </a>
            </Button>
          )}
          {(user?.role === 'accounts' || user?.role === 'super_admin' || user?.role === 'developer') && (
            <Button variant="outline" className="font-bold border-primary/20 hover:bg-primary/5 shadow-sm" asChild>
              <Link to="/admin/accounts">
                <IndianRupee className="mr-2 h-4 w-4 text-primary" />
                Detailed Accounts Summary
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Server Health (Super Admin / Developer only) */}
      {(user?.role === 'super_admin' || user?.role === 'developer') && analytics?.serverStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-l-blue-500 border-white/5 bg-white/[0.01] shadow-xl backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-muted-foreground uppercase tracking-widest font-heading">CPU Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-black font-heading ${getCpuColor(analytics.serverStats.cpuUsage)}`}>
                {analytics.serverStats.cpuUsage}%
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 standout-text">{analytics.serverStats.cpus} Cores | {analytics.serverStats.platform}</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-purple-500 border-white/5 bg-white/[0.01] shadow-xl backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-muted-foreground uppercase tracking-widest font-heading">Memory</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black font-heading">{analytics.serverStats.usedMemory} / {analytics.serverStats.totalMemory} GB</div>
              <div className="w-full bg-secondary/10 h-1.5 rounded-full mt-2">
                <div 
                  className="bg-purple-500 h-1.5 rounded-full" 
                  style={{ width: `${(analytics.serverStats.usedMemory / analytics.serverStats.totalMemory) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500 border-white/5 bg-white/[0.01] shadow-xl backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-muted-foreground uppercase tracking-widest font-heading">Uptime</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black font-heading">{Math.floor(analytics.serverStats.uptime / 3600)}h {Math.floor((analytics.serverStats.uptime % 3600) / 60)}m</div>
              <p className="text-[10px] text-muted-foreground mt-1 standout-text">Server Runtime</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500 border-white/5 bg-white/[0.01] shadow-xl backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-muted-foreground uppercase tracking-widest font-heading">Load Avg</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black font-heading">{(analytics.serverStats.loadAvg[0] || 0).toFixed(2)}</div>
              <p className="text-[10px] text-muted-foreground mt-1 standout-text">1m avg</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {stats.map((stat, i) => (
          <Card key={i} className="border-white/5 bg-white/[0.01] shadow-xl backdrop-blur-sm hover:border-primary/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-xl bg-muted/50 ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
              <div>
                <CardTitle className="text-[10px] font-black text-muted-foreground uppercase tracking-widest font-heading mb-1">{stat.title}</CardTitle>
                <div className="text-2xl font-black font-heading text-white">{stat.value}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {(user?.role === 'super_admin' || user?.role === 'developer') && analytics?.visitorTimeline ? (
          <Card>
            <CardHeader>
              <CardTitle>Visitor Traffic (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.visitorTimeline}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(val) => new Date(val).toLocaleDateString()} />
                  <YAxis />
                  <Tooltip labelFormatter={(val) => new Date(val).toLocaleDateString()} />
                  <Line type="monotone" dataKey="count" name="Visits" stroke="#8884d8" strokeWidth={2} activeDot={{ r: 8 }} />
                  <Line type="monotone" dataKey="unique" name="Unique" stroke="#82ca9d" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Registration Trends (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics?.timeline}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(val) => new Date(val).toLocaleDateString()} />
                  <YAxis />
                  <Tooltip labelFormatter={(val) => new Date(val).toLocaleDateString()} />
                  <Line type="monotone" dataKey="count" stroke="#8884d8" activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Events by Category</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.categories}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="eventType"
                >
                  {analytics?.categories?.map((_, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {(user?.role === 'super_admin' || user?.role === 'developer') && (
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Registration Performance</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
               <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics?.timeline}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(val) => new Date(val).toLocaleDateString()} />
                  <YAxis />
                  <Tooltip labelFormatter={(val) => new Date(val).toLocaleDateString()} />
                  <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {(user?.role === 'super_admin' || user?.role === 'developer') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Most Visited Pages */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MousePointer2 className="h-5 w-5 text-primary" />
                Most Popular Pages
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {analytics?.popularPages && analytics.popularPages.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart layout="vertical" data={analytics.popularPages}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="path" type="category" width={150} fontSize={10} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    />
                    <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground italic">
                  No page traffic data available yet.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Device Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="h-5 w-5 text-purple-500" />
                Device Types
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center">
              {analytics?.deviceStats && analytics.deviceStats.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.deviceStats}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {analytics.deviceStats.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground italic">
                  No device data available.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {(user?.role === 'super_admin' || user?.role === 'developer') && analytics?.browserStats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-green-500" />
                Browser Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.browserStats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-blue-500" />
                Location Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[250px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.locationStats}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="name"
                    label
                  >
                    {analytics.locationStats?.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent Registrations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics?.recentRegistrations?.map((reg) => (
              <div key={reg.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <div className="font-semibold">{reg.User.name}</div>
                  <div className="text-sm text-muted-foreground">{reg.Event.title}</div>
                  {reg.User.collegeName && (
                    <div className="text-xs text-muted-foreground/70">{reg.User.collegeName}</div>
                  )}
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      reg.paymentStatus === 'completed' 
                        ? 'bg-green-500/10 text-green-500' 
                        : reg.paymentStatus === 'pending'
                        ? 'bg-amber-500/10 text-amber-500'
                        : 'bg-red-500/10 text-red-500'
                    }`}>
                      {reg.paymentStatus}
                    </span>
                    <div className="text-sm font-medium">₹{reg.paymentAmount}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">{new Date(reg.registeredAt).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminDashboard;
