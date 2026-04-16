import AdminLayout from "@/components/AdminLayout";
import { useTrafficLogs, useAnalytics, useUserFlows } from "@/hooks/useAdmin";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Monitor, Globe, User, Clock, Link as LinkIcon, MousePointer2, PieChart as PieChartIcon, ArrowRight, UserCheck, Timer, Search, XCircle, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";

// Update the imports for recharts
import {
  PieChart as RePieChart,
  Pie as RePie,
  Cell as ReCell,
  BarChart as ReBarChart,
  Bar as ReBar,
  XAxis as ReXAxis,
  YAxis as ReYAxis,
  CartesianGrid as ReCartesianGrid,
  Tooltip as ReTooltip,
  ResponsiveContainer as ReResponsiveContainer,
  Legend as ReLegend
} from "recharts";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

interface AnalyticsData {
  popularPages: { path: string; count: number }[];
  deviceStats: { name: string; value: number }[];
  browserStats: { name: string; value: number }[];
  locationStats: { name: string; value: number }[];
  stats?: {
    totalVisits: number;
    uniqueVisitors: number;
  };
}

const AdminTrafficLogs = () => {
  const [page, setPage] = useState(1);
  const [flowSearch, setFlowSearch] = useState("");
  const [debouncedFlowSearch, setDebouncedFlowSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFlowSearch(flowSearch);
    }, 500);
    return () => clearTimeout(timer);
  }, [flowSearch]);

  const { data, isLoading } = useTrafficLogs(page);
  const { data: analyticsData, isLoading: isAnalyticsLoading } = useAnalytics();
  const { data: userFlows, isLoading: isFlowLoading } = useUserFlows(3, debouncedFlowSearch);
  const analytics = analyticsData as AnalyticsData;

  // Debug check for data presence
  const hasAnalyticsData = analytics && (
    (analytics.popularPages && analytics.popularPages.length > 0) ||
    (analytics.deviceStats && analytics.deviceStats.length > 0)
  );

  return (
    <AdminLayout>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Traffic Insights</h1>
            <p className="text-muted-foreground mt-1">Detailed visitor logs and access patterns for KRIVVAS'26.</p>
          </div>
          {analytics?.stats && (
            <div className="flex gap-4">
              <div className="bg-primary/10 px-4 py-2 rounded-lg border border-primary/20">
                <span className="text-xs text-muted-foreground uppercase block font-bold">Total Visits</span>
                <span className="text-xl font-bold">{analytics.stats.totalVisits}</span>
              </div>
              <div className="bg-purple-500/10 px-4 py-2 rounded-lg border border-purple-500/20">
                <span className="text-xs text-muted-foreground uppercase block font-bold">Unique</span>
                <span className="text-xl font-bold">{analytics.stats.uniqueVisitors}</span>
              </div>
            </div>
          )}
        </div>

        {/* User Flows Section */}
        <Card className="border-primary/10 shadow-lg bg-background/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MousePointer2 className="h-5 w-5 text-blue-500" />
                Navigation Flow - "Where they are going"
              </div>
              <div className="flex items-center gap-2 max-w-xs">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search Name/Email/IP..."
                    className="pl-9 h-9 w-[200px] lg:w-[300px] bg-background/50"
                    value={flowSearch}
                    onChange={(e) => setFlowSearch(e.target.value)}
                  />
                  {flowSearch && (
                    <button
                      onClick={() => setFlowSearch("")}
                      className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              {!flowSearch ? (
                <div className="text-center py-20 border-2 border-dashed border-primary/10 rounded-xl bg-primary/5">
                  <div className="h-12 w-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold">No User Selected</h3>
                  <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                    Search for a name, email, or IP address above, or click <strong>"Inspect Flow"</strong> in the visitor feed below to visualize a specific journey.
                  </p>
                </div>
              ) : isFlowLoading ? (
                <div className="py-10 text-center animate-pulse text-muted-foreground">Aggregating Flow Data for "{debouncedFlowSearch}"...</div>
              ) : userFlows && userFlows.length > 0 ? (
                <div className="grid gap-4">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Results for "{debouncedFlowSearch}"</span>
                    <Button variant="ghost" size="sm" className="h-6 text-[10px]" onClick={() => setFlowSearch("")}>Clear Filter</Button>
                  </div>
                  {userFlows.map((session, idx) => (
                    <div key={idx} className="p-4 rounded-lg border border-primary/5 bg-primary/5 hover:bg-primary/10 transition-colors">
                      {/* ... existing session details ... */}
                      <div className="flex items-center justify-between mb-3 border-b border-primary/10 pb-2">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                            {session.user ? <UserCheck className="h-4 w-4 text-primary" /> : <User className="h-4 w-4 text-muted-foreground" />}
                          </div>
                          <div>
                            <span className="font-bold text-sm block">
                              {session.user ? session.user.name : `Guest (${session.ip.slice(0, 8)}...)`}
                            </span>
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Monitor className="h-2 w-2" /> {session.userAgent.split(' ')[0]}
                              <Clock className="h-2 w-2 ml-2" /> {new Date(session.startTime).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                            <Timer className="h-3 w-3" /> Flow Duration
                          </span>
                          <span className="text-xs font-mono">
                            {Math.round((new Date(session.lastHit).getTime() - new Date(session.startTime).getTime()) / 60000)} mins
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-primary/20">
                        {session.flow.map((hit: any, hIdx: number) => (
                          <div key={hIdx} className="flex items-center shrink-0">
                            <div className="px-3 py-1.5 rounded-md bg-background border border-primary/10 text-xs font-medium flex flex-col">
                              <span className="text-primary truncate max-w-[120px]">{hit.path}</span>
                              <span className="text-[8px] text-muted-foreground">{new Date(hit.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            {hIdx < session.flow.length - 1 && (
                              <ArrowRight className="h-4 w-4 mx-1 text-muted-foreground/50" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-muted-foreground">No recent flows detected for "{debouncedFlowSearch}".</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* New Analytics Charts Section */}
        {!isAnalyticsLoading && hasAnalyticsData ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Most Visited Pages */}
            <Card className="lg:col-span-2 border-primary/10 shadow-lg bg-background/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <MousePointer2 className="h-5 w-5 text-primary" />
                  Most Popular Pages
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ReResponsiveContainer width="100%" height="100%">
                  <ReBarChart layout="vertical" data={analytics.popularPages}>
                    <ReCartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
                    <ReXAxis type="number" hide />
                    <ReYAxis dataKey="path" type="category" width={150} fontSize={10} stroke="rgba(255,255,255,0.5)" />
                    <ReTooltip
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <ReBar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} isAnimationActive={true} />
                  </ReBarChart>
                </ReResponsiveContainer>
              </CardContent>
            </Card>

            {/* Device Breakdown */}
            <Card className="border-primary/10 shadow-lg bg-background/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Monitor className="h-5 w-5 text-purple-500" />
                  Device Types
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                <ReResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <RePie
                      data={analytics.deviceStats}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }: { name: string, percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {analytics.deviceStats?.map((_entry: { name: string, value: number }, index: number) => (
                        <ReCell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </RePie>
                    <ReTooltip />
                  </RePieChart>
                </ReResponsiveContainer>
              </CardContent>
            </Card>

            {/* Browser Stats */}
            <Card className="lg:col-span-3 border-primary/10 shadow-lg bg-background/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Globe className="h-5 w-5 text-green-500" />
                  Browser Distribution & Access Location
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[200px] grid grid-cols-1 md:grid-cols-2 gap-8">
                <ReResponsiveContainer width="100%" height="100%">
                  <ReBarChart data={analytics.browserStats}>
                    <ReCartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <ReXAxis dataKey="name" fontSize={10} stroke="rgba(255,255,255,0.5)" />
                    <ReYAxis fontSize={10} stroke="rgba(255,255,255,0.5)" />
                    <ReTooltip />
                    <ReBar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                  </ReBarChart>
                </ReResponsiveContainer>

                <ReResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <RePie
                      data={analytics.locationStats}
                      innerRadius={40}
                      outerRadius={60}
                      paddingAngle={5}
                      dataKey="value"
                      nameKey="name"
                    >
                      {analytics.locationStats?.map((_entry: { name: string, value: number }, index: number) => (
                        <ReCell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                      ))}
                    </RePie>
                    <ReTooltip />
                    <ReLegend verticalAlign="middle" align="right" layout="vertical" />
                  </RePieChart>
                </ReResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        ) : (
          !isAnalyticsLoading && (
            <div className="text-center py-10 text-muted-foreground">
              No analytics data available.
            </div>
          )
        )}

        <Card className="border-primary/10 shadow-xl bg-background/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              Live Visitor Feed
            </CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground mr-2">
                Showing page {data?.currentPage} of {data?.pages || 1}
              </span>
              <Button
                variant="outline"
                size="icon"
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                disabled={page >= (data?.pages || 1)}
                onClick={() => setPage(p => p + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-20 text-center animate-pulse text-muted-foreground font-bold uppercase tracking-widest">
                Retrieving Logs...
              </div>
            ) : (
              <div className="rounded-md border border-primary/5">
                <Table>
                  <TableHeader className="bg-primary/5">
                    <TableRow>
                      <TableHead className="w-[180px]">Timestamp</TableHead>
                      <TableHead>User / Identity</TableHead>
                      <TableHead>Path</TableHead>
                      <TableHead>IP Address</TableHead>
                      <TableHead className="hidden md:table-cell">Device Info</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data?.logs.map((log) => (
                      <TableRow key={log.id} className="hover:bg-primary/5 transition-colors">
                        <TableCell className="font-medium text-xs whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            {new Date(log.createdAt).toLocaleString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          {log.User ? (
                            <div className="flex flex-col">
                              <span className="font-bold text-primary flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {log.User.name}
                              </span>
                              <span className="text-[10px] text-muted-foreground leading-none">{log.User.email}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground italic text-xs">Guest Visitor</span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">
                          <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono text-secondary-foreground">
                            {log.path}
                          </code>
                          {log.referrer && (
                            <div className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1 truncate">
                              <LinkIcon className="h-2 w-2" />
                              {log.referrer}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{log.ip}</TableCell>
                        <TableCell className="hidden md:table-cell max-w-[250px]">
                          <div className="flex items-start gap-2">
                            <Monitor className="h-3 w-3 mt-1 text-muted-foreground shrink-0" />
                            <span className="text-[10px] leading-tight text-muted-foreground break-all line-clamp-2">
                              {log.userAgent}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-primary hover:bg-primary/10 flex items-center gap-1 ml-auto"
                            onClick={() => {
                              setFlowSearch(log.User ? log.User.email : log.ip);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                          >
                            <Eye className="h-4 w-4" />
                            <span className="hidden lg:inline text-[10px] font-bold uppercase tracking-wider">Inspect Flow</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {data?.logs.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          No traffic logs found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminTrafficLogs;
