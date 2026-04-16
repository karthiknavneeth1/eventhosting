import AdminLayout from "@/components/AdminLayout";
import { useQuery } from "@tanstack/react-query";
import { apiRequest, getMediaUrl } from "@/lib/api";
import { 
  Server, 
  Database, 
  Cpu, 
  Activity, 
  Settings as SettingsIcon, 
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  HardDrive,
  Hash,
  FileText,
  Trash2,
  Monitor,
  ShieldCheck,
  Search
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState } from "react";
import { toast } from "sonner";

interface SystemStatus {
  status: string;
  dbStatus: string;
  systemInfo: {
    platform: string;
    release: string;
    uptime: number;
    loadavg: number[];
    totalMem: number;
    freeMem: number;
    cpus: number;
    nodeVersion: string;
    appUptime: number;
    memoryUsage: {
      rss: number;
      heapTotal: number;
      heapUsed: number;
      external: number;
    };
  };
  envCheck: Record<string, string>;
  timestamp: string;
}

interface SystemFile {
  name: string;
  path: string;
  size: number;
  mtime: string;
  url: string;
}

interface HealthData {
  uptime: number;
  message: string;
  timestamp: number;
  db: string;
  process: {
    memory: Record<string, number>;
    cpu: Record<string, number | number[]>;
  };
  system: {
    loadavg: number[];
    free_mem: number;
    total_mem: number;
  };
}

const AdminDeveloperSettings = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [fileSearch, setFileSearch] = useState("");

  const { data: status, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["admin-system-status"],
    queryFn: () => apiRequest<SystemStatus>("/admin/system-status"),
  });

  const { data: health, refetch: refetchHealth } = useQuery({
    queryKey: ["admin-health-check"],
    queryFn: () => apiRequest<HealthData>("/admin/health-check"),
    enabled: activeTab === "health",
    refetchInterval: activeTab === "health" ? 5000 : false
  });

  const { data: files, refetch: refetchFiles, isLoading: isLoadingFiles } = useQuery({
    queryKey: ["admin-files"],
    queryFn: () => apiRequest<SystemFile[]>("/admin/files"),
    enabled: activeTab === "files"
  });

  const handleDeleteFile = async (filePath: string) => {
    if (!confirm(`Are you sure you want to delete ${filePath}?`)) return;
    
    try {
      await apiRequest("/admin/files", {
        method: "DELETE",
        body: JSON.stringify({ filePath })
      });
      toast.success("File deleted successfully");
      refetchFiles();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to delete file";
      toast.error(message);
    }
  };

  const filteredFiles = files?.filter(f => 
    f.name.toLowerCase().includes(fileSearch.toLowerCase()) || 
    f.path.toLowerCase().includes(fileSearch.toLowerCase())
  );

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${mins}m`;
  };

  const memUsagePercent = status 
    ? Math.round(((status.systemInfo.totalMem - status.systemInfo.freeMem) / status.systemInfo.totalMem) * 100) 
    : 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter">
              Developer <span className="text-primary text-gradient">Console</span>
            </h1>
            <p className="text-muted-foreground font-medium">System diagnostics and server configuration.</p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={() => {
                if (activeTab === 'overview') refetch();
                if (activeTab === 'health') refetchHealth();
                if (activeTab === 'files') refetchFiles();
              }} 
              disabled={isFetching}
              className="rounded-full font-bold uppercase tracking-wider"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-card/50 border border-white/5 p-1 rounded-xl h-auto mb-6">
            <TabsTrigger value="overview" className="rounded-lg font-bold uppercase tracking-widest text-[10px] py-2 data-[state=active]:bg-primary">
              <Monitor className="w-3.5 h-3.5 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="health" className="rounded-lg font-bold uppercase tracking-widest text-[10px] py-2 data-[state=active]:bg-primary">
              <ShieldCheck className="w-3.5 h-3.5 mr-2" />
              Health Check
            </TabsTrigger>
            <TabsTrigger value="files" className="rounded-lg font-bold uppercase tracking-widest text-[10px] py-2 data-[state=active]:bg-primary">
              <FileText className="w-3.5 h-3.5 mr-2" />
              File Manager
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <Card key={i} className="animate-pulse h-32 bg-card/50" />
                ))}
              </div>
            ) : status && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="bg-card/50 backdrop-blur-sm border-white/5 overflow-hidden group">
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-center justify-between">
                        <CardDescription className="font-bold uppercase tracking-widest text-[10px]">App Status</CardDescription>
                        <Activity className="w-4 h-4 text-primary" />
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        <span className="text-2xl font-black uppercase">{status.status}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1 font-medium italic">Running on Node {status.systemInfo.nodeVersion}</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50 backdrop-blur-sm border-white/5 overflow-hidden group">
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-center justify-between">
                        <CardDescription className="font-bold uppercase tracking-widest text-[10px]">Database</CardDescription>
                        <Database className="w-4 h-4 text-primary" />
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <div className="flex items-center gap-2">
                       {status.dbStatus.includes('connected') ? (
                         <CheckCircle2 className="w-5 h-5 text-green-500" />
                       ) : (
                         <XCircle className="w-5 h-5 text-destructive" />
                       )}
                        <span className="text-2xl font-black uppercase">{status.dbStatus.split(':')[0]}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1 font-medium italic">MySQL Connection Active</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50 backdrop-blur-sm border-white/5 overflow-hidden group">
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-center justify-between">
                        <CardDescription className="font-bold uppercase tracking-widest text-[10px]">App Uptime</CardDescription>
                        <Clock className="w-4 h-4 text-primary" />
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <span className="text-2xl font-black uppercase">{formatDuration(status.systemInfo.appUptime)}</span>
                      <p className="text-[10px] text-muted-foreground mt-1 font-medium italic">Since last process restart</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50 backdrop-blur-sm border-white/5 overflow-hidden group">
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-center justify-between">
                        <CardDescription className="font-bold uppercase tracking-widest text-[10px]">Server Load</CardDescription>
                        <Cpu className="w-4 h-4 text-primary" />
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <span className="text-2xl font-black uppercase">{(status.systemInfo.loadavg[0] || 0).toFixed(2)}</span>
                      <p className="text-[10px] text-muted-foreground mt-1 font-medium italic">1 minute average</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-card/50 backdrop-blur-sm border-white/5">
                    <CardHeader>
                      <CardTitle className="text-lg font-black uppercase flex items-center gap-2">
                        <HardDrive className="w-5 h-5 text-primary" />
                        Resource Usage
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm font-bold uppercase tracking-tighter">
                          <span>System RAM</span>
                          <span>{memUsagePercent}%</span>
                        </div>
                        <Progress value={memUsagePercent} className="h-2 bg-white/5" />
                        <div className="flex justify-between text-xs text-muted-foreground font-medium">
                          <span>Free: {formatBytes(status.systemInfo.freeMem)}</span>
                          <span>Total: {formatBytes(status.systemInfo.totalMem)}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">RSS Memory</p>
                          <p className="text-xl font-black">{formatBytes(status.systemInfo.memoryUsage.rss)}</p>
                        </div>
                        <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Heap Used</p>
                          <p className="text-xl font-black">{formatBytes(status.systemInfo.memoryUsage.heapUsed)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50 backdrop-blur-sm border-white/5">
                    <CardHeader>
                      <CardTitle className="text-lg font-black uppercase flex items-center gap-2">
                        <SettingsIcon className="w-5 h-5 text-primary" />
                        Server Configuration
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                          <span className="text-sm font-bold text-muted-foreground uppercase">OS Platform</span>
                          <span className="text-sm font-black uppercase">{status.systemInfo.platform} {status.systemInfo.release}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                          <span className="text-sm font-bold text-muted-foreground uppercase">CPU Cores</span>
                          <span className="text-sm font-black uppercase">{status.systemInfo.cpus} Cores</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                          <span className="text-sm font-bold text-muted-foreground uppercase">Node Version</span>
                          <span className="text-sm font-black uppercase text-primary">{status.systemInfo.nodeVersion}</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-sm font-bold text-muted-foreground uppercase">Server Time</span>
                          <span className="text-sm font-black uppercase">{new Date(status.timestamp).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="md:col-span-2 bg-card/50 backdrop-blur-sm border-white/5">
                    <CardHeader>
                      <CardTitle className="text-lg font-black uppercase flex items-center gap-2">
                        <Hash className="w-5 h-5 text-primary" />
                        Environment Check
                      </CardTitle>
                      <CardDescription>Ensuring critical service keys are configured.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {Object.entries(status.envCheck).map(([key, value]) => (
                          <div key={key} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                            <span className="text-xs font-bold uppercase tracking-tighter truncate mr-2">{key.replace(/_/g, ' ')}</span>
                            {value === 'Present' || (key === 'NODE_ENV' && value !== 'not set') ? (
                              <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20 text-[10px] uppercase font-black tracking-widest">
                                {value}
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 text-[10px] uppercase font-black tracking-widest">
                                {value}
                              </Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="health" className="space-y-6">
            {health && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-card/50 backdrop-blur-sm border-white/5">
                  <CardHeader>
                    <CardTitle className="text-lg font-black uppercase flex items-center gap-2">
                      <Activity className="w-5 h-5 text-primary" />
                      Live Health Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
                      <span className="font-bold uppercase text-sm">Database</span>
                      <Badge className={health.db === 'healthy' ? 'bg-green-500' : 'bg-destructive'}>
                        {health.db.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
                      <span className="font-bold uppercase text-sm">Response Time</span>
                      <span className="font-black text-primary">OK</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
                      <span className="font-bold uppercase text-sm">System Load</span>
                      <div className="flex gap-2">
                        {health.system.loadavg.map((avg, i) => (
                          <Badge key={i} variant="outline" className="font-mono text-xs">
                            {avg.toFixed(2)}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card/50 backdrop-blur-sm border-white/5">
                  <CardHeader>
                    <CardTitle className="text-lg font-black uppercase flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-primary" />
                      Process Info
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <pre className="p-4 bg-black/40 rounded-xl overflow-auto text-[10px] font-mono leading-relaxed">
                      {JSON.stringify(health.process, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="files" className="space-y-6">
            <Card className="bg-card/50 backdrop-blur-sm border-white/5">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                <div>
                  <CardTitle className="text-lg font-black uppercase">Uploads File Manager</CardTitle>
                  <CardDescription>Manage files in the server uploads directory.</CardDescription>
                </div>
                <div className="relative w-64">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search files..."
                    className="w-full bg-white/5 border border-white/10 rounded-full py-1.5 pl-9 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    value={fileSearch}
                    onChange={(e) => setFileSearch(e.target.value)}
                  />
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingFiles ? (
                  <div className="py-10 text-center animate-pulse font-bold uppercase">Loading files...</div>
                ) : (
                  <div className="rounded-xl border border-white/5 overflow-hidden">
                    <Table>
                      <TableHeader className="bg-white/5">
                        <TableRow className="border-white/5 hover:bg-transparent">
                          <TableHead className="text-[10px] font-black uppercase">File Name</TableHead>
                          <TableHead className="text-[10px] font-black uppercase">Size</TableHead>
                          <TableHead className="text-[10px] font-black uppercase">Last Modified</TableHead>
                          <TableHead className="text-[10px] font-black uppercase text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredFiles?.map((file) => (
                          <TableRow key={file.path} className="border-white/5 hover:bg-white/5 group">
                            <TableCell className="font-medium text-sm">
                              <div className="flex flex-col">
                                <span>{file.name}</span>
                                <span className="text-[10px] text-muted-foreground font-mono">{file.path}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-xs font-bold text-muted-foreground italic">
                              {formatBytes(file.size)}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {new Date(file.mtime).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" asChild>
                                  <a href={getMediaUrl(file.path)} target="_blank" rel="noopener noreferrer">
                                    <Monitor className="h-4 w-4" />
                                  </a>
                                </Button>
                                <Button 
                                  size="icon" 
                                  variant="ghost" 
                                  className="h-8 w-8 rounded-full text-destructive hover:bg-destructive/10"
                                  onClick={() => handleDeleteFile(file.path)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                        {filteredFiles?.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={4} className="h-24 text-center text-muted-foreground font-bold uppercase italic">
                              No files found
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminDeveloperSettings;
