import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/components/AdminLayout";
import { apiRequest } from "@/lib/api";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { 
  Download, 
  TrendingUp, 
  CreditCard, 
  Clock, 
  FileText, 
  CheckCircle2,
  AlertCircle,
  IndianRupee
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { Badge } from "@/components/ui/badge";

interface AccountsSummary {
  eventStats: {
    id: string;
    title: string;
    category: string;
    fees: number;
    totalRegistrations: number;
    totalRevenue: number;
    totalHeadCount: number;
  }[];
  paymentMethods: {
    paymentMethod: string;
    count: number;
    amount: number;
  }[];
  dailyStats: {
    date: string;
    count: number;
    amount: number;
  }[];
  summary: {
    totalRevenue: number;
    pendingRevenue: number;
    totalCompletedRegistrations: number;
    onlineRevenue: number;
    offlineRevenue: number;
  };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const AdminAccounts = () => {
  const { data: summary, isLoading } = useQuery<AccountsSummary>({
    queryKey: ["accounts-summary"],
    queryFn: () => apiRequest<AccountsSummary>("/admin/accounts-summary"),
  });

  const handleExport = () => {
    if (!summary) return;

    const headers = ["Event Title", "Category", "Fees/Head", "Completed Registrations", "Total Revenue (₹)"];
    const csvData = summary.eventStats.map(stat => [
      stat.title,
      stat.category,
      stat.fees,
      stat.totalRegistrations,
      stat.totalRevenue
    ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map(row => row.map(val => `"${val}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `accounts_summary_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight underline elevation-10 decoration-primary/30">Accounts Summary</h1>
            <p className="text-muted-foreground mt-1 text-sm font-medium">Detailed financial breakdown of all events and registrations.</p>
          </div>
          <Button onClick={handleExport} className="w-full md:w-auto font-bold shadow-lg shadow-primary/20">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>

        {/* Top Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-primary/5 to-transparent border-primary/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-3 w-3 text-primary" />
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-primary">₹{(summary?.summary.totalRevenue || 0).toLocaleString()}</div>
              <p className="text-[10px] text-muted-foreground mt-1 italic">Verified payments only.</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500/5 to-transparent border-blue-500/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <CreditCard className="h-3 w-3 text-blue-500" />
                Online Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-blue-600">₹{(summary?.summary.onlineRevenue || 0).toLocaleString()}</div>
              <p className="text-[10px] text-muted-foreground mt-1 italic">Collected via Razorpay.</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/5 to-transparent border-purple-500/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <IndianRupee className="h-3 w-3 text-purple-500" />
                Offline Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-purple-600">₹{(summary?.summary.offlineRevenue || 0).toLocaleString()}</div>
              <p className="text-[10px] text-muted-foreground mt-1 italic">Spot/Manual collections.</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-500/5 to-transparent border-yellow-500/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Clock className="h-3 w-3 text-yellow-500" />
                Pending Verification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-yellow-600">₹{(summary?.summary.pendingRevenue || 0).toLocaleString()}</div>
              <p className="text-[10px] text-muted-foreground mt-1 italic">Awaiting approval.</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Daily Collection Chart */}
          <Card className="border-border/40 shadow-sm border-2">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Recent Daily Collection (Last 30 Days)
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary?.dailyStats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(val) => new Date(val).toLocaleDateString([], { month: 'short', day: 'numeric' })} 
                    tick={{ fontSize: 10, fontWeight: 700 }}
                  />
                  <YAxis tick={{ fontSize: 10, fontWeight: 700 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    labelFormatter={(val) => new Date(val).toLocaleDateString()} 
                  />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Payment Method Distribution */}
          <Card className="border-border/40 shadow-sm border-2">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-primary" />
                Revenue by Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary?.paymentMethods}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="amount"
                    nameKey="paymentMethod"
                  >
                    {summary?.paymentMethods.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => `₹${value.toLocaleString()}`}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-2">
                {summary?.paymentMethods.map((pm, index) => (
                  <div key={pm.paymentMethod} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-xs font-bold capitalize">{pm.paymentMethod}:</span>
                    <span className="text-xs font-medium">₹{pm.amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Event-wise Breakdown */}
        <Card className="border-border/40 shadow-sm border-2 overflow-hidden">
          <CardHeader className="bg-muted/30 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-md font-bold flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Event-wise Financial Breakdown
                </CardTitle>
                <CardDescription className="text-xs font-medium">Detailed collection data for each unique event.</CardDescription>
              </div>
              <Badge variant="outline" className="bg-background text-[10px] font-black uppercase">
                {summary?.eventStats.length} Total Events
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="font-bold">Event Title</TableHead>
                  <TableHead className="font-bold">Type</TableHead>
                  <TableHead className="font-bold">Fee (₹)</TableHead>
                  <TableHead className="text-center font-bold">Registrations</TableHead>
                  <TableHead className="text-center font-bold">Head Count</TableHead>
                  <TableHead className="text-right font-black">Collection (₹)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary?.eventStats.map((event) => (
                  <TableRow key={event.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-bold">{event.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-[10px] font-bold">
                        {event.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold">₹{event.fees}</TableCell>
                    <TableCell className="text-center">
                      <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 font-bold text-xs ring-1 ring-blue-700/10">
                        {event.totalRegistrations}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="px-2 py-1 rounded bg-green-100 text-green-700 font-bold text-xs ring-1 ring-green-700/10">
                        {event.totalHeadCount || event.totalRegistrations}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-black text-primary">
                      ₹{(event.totalRevenue || 0).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
                {summary?.eventStats.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground font-medium italic">
                      <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-20" />
                      No collection data available yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
              <TableHeader className="bg-primary/5 border-t-2 border-primary/20">
                <TableRow>
                  <TableCell colSpan={5} className="text-right font-bold text-sm">Grand Total Realized Revenue:</TableCell>
                  <TableCell className="text-right font-black text-lg text-primary">₹{(summary?.summary.totalRevenue || 0).toLocaleString()}</TableCell>
                </TableRow>
              </TableHeader>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminAccounts;
