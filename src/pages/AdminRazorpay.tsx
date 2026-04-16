import AdminLayout from "@/components/AdminLayout";
import { useRazorpayStats } from "@/hooks/useRazorpay";
import { Button } from "@/components/ui/button";
import { RazorpayPaymentStats } from "@/lib/api";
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
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  CreditCard, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  RefreshCcw,
  ExternalLink,
  Download
} from "lucide-react";
import { format } from "date-fns";

interface RazorpayPayment {
  id: string;
  email: string;
  amount: number;
  status: string;
  method: string;
  created_at: number;
}

const AdminRazorpay = () => {
  const { data, isLoading } = useRazorpayStats();

  const handleExportCSV = () => {
    if (!data?.payments || data.payments.length === 0) return;

    const headers = ["Payment ID", "Email", "Amount", "Status", "Method", "Date"];
    const csvData = data.payments.map((p: RazorpayPaymentStats) => [
      p.id,
      p.email,
      p.amount / 100,
      p.status,
      p.method,
      new Date(p.created_at * 1000).toLocaleString()
    ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map((row) => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `razorpay_transactions_${new Date().toLocaleDateString()}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
          </div>
          <Skeleton className="h-[500px] rounded-xl" />
        </div>
      </AdminLayout>
    );
  }

  const { stats, payments } = data || { stats: { total_amount: 0, captured: 0, failed: 0, refunded: 0 }, payments: [] };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "captured": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "failed": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "refunded": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      default: return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Razorpay Dashboard</h2>
            <p className="text-muted-foreground">Monitor real-time transactions and payment statistics.</p>
          </div>
          <Button onClick={handleExportCSV} className="rounded-full font-bold uppercase tracking-wider flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass shadow-xl border-white/10 hover:border-primary/50 transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
              <TrendingUp className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats?.total_amount?.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">From last 100 transactions</p>
            </CardContent>
          </Card>

          <Card className="glass shadow-xl border-white/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Successful</CardTitle>
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.captured}</div>
              <p className="text-xs text-muted-foreground">Captured payments</p>
            </CardContent>
          </Card>

          <Card className="glass shadow-xl border-white/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Failed</CardTitle>
              <AlertCircle className="w-4 h-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.failed}</div>
              <p className="text-xs text-muted-foreground">Unsuccessful attempts</p>
            </CardContent>
          </Card>

          <Card className="glass shadow-xl border-white/10">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Refunded</CardTitle>
              <RefreshCcw className="w-4 h-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.refunded}</div>
              <p className="text-xs text-muted-foreground">Total refunds issued</p>
            </CardContent>
          </Card>
        </div>

        {/* Transactions Table */}
        <Card className="glass shadow-2xl border-white/10">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>A list of the 100 most recent payments from your Razorpay account.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border border-white/5">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-white/5">
                    <TableHead>Payment ID</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment: RazorpayPayment) => (
                    <TableRow key={payment.id} className="border-white/5 hover:bg-white/5 group">
                      <TableCell className="font-mono text-xs text-primary/80">
                        {payment.id}
                      </TableCell>
                      <TableCell className="max-w-[150px] truncate">{payment.email}</TableCell>
                      <TableCell className="font-bold">₹{payment.amount / 100}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusColor(payment.status)}>
                          {payment.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize text-xs text-muted-foreground">
                        {payment.method}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {format(new Date(payment.created_at * 1000), "dd MMM, HH:mm")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminRazorpay;
