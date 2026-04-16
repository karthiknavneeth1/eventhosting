import AdminLayout from "@/components/AdminLayout";
import { useDeletedRegistrations } from "@/hooks/useAdmin";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Eye, Archive, Copy, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DataField = ({ label, value }: { label: string, value: string | number | null | undefined }) => (
  <div className="flex flex-col gap-0.5 border-b pb-1.5 last:border-0">
    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{label}</span>
    <span className="text-sm font-medium">{value !== null && value !== undefined ? value : <span className="text-muted-foreground italic text-xs">N/A</span>}</span>
  </div>
);

const JsonView = ({ data }: { data: unknown }) => {
  const [copied, setCopied] = useState(false);
  const jsonStr = JSON.stringify(data, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden shadow-2xl flex flex-col h-full min-h-0">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900/50 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5 font-mono">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/40"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/40"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/20 border border-green-500/40"></div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">snapshot.json</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-slate-400 hover:text-white hover:bg-slate-800 gap-1.5"
          onClick={handleCopy}
        >
          {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
          <span className="text-[10px] uppercase font-bold">{copied ? 'Copied' : 'Copy'}</span>
        </Button>
      </div>
      <div className="p-4 overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        <pre className="text-[12px] font-mono whitespace-pre-wrap leading-relaxed">
          {jsonStr.split('\n').map((line, i) => {
            const keyMatch = line.match(/^(\s*)"([^"]+)"(:)/);
            if (keyMatch) {
              const [_, indent, key, colon] = keyMatch;
              const rest = line.substring(keyMatch[0].length);
              return (
                <div key={i} className="flex">
                  <span className="text-slate-600 select-none whitespace-pre">{indent}</span>
                  <span className="text-sky-400">"{key}"</span>
                  <span className="text-slate-500">{colon}</span>
                  <span className="text-emerald-200">{rest}</span>
                </div>
              );
            }
            return <div key={i} className="text-emerald-200 whitespace-pre">{line}</div>;
          })}
        </pre>
      </div>
    </div>
  );
};

interface ArchiveEntry {
  id: string;
  ticketId?: string;
  User?: { name?: string; email?: string };
  Event?: { title?: string };
  Admin?: { name?: string; email?: string };
  deletedAt: string;
  deletedBy: string;
  registrationData: {
    id: string;
    paymentAmount: number;
    paymentStatus: string;
    registrationType: string;
    User?: {
      name?: string;
      email?: string;
      department?: string;
      year?: string;
      collegeName?: string;
      phoneNumber?: string;
    };
    Event?: {
      title?: string;
      category?: string;
      eventType?: string;
    };
    Team?: {
      id?: string;
      teamName?: string;
      members?: string | unknown[];
    };
  };
}

const AdminDeletedRegistrations = () => {
  const { data: deletedRegistrations, isLoading } = useDeletedRegistrations();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredArchives = (deletedRegistrations as ArchiveEntry[] | undefined)
    ?.map(reg => {
      // Robust parsing of nested JSON if it comes as a string
      let parsedData = reg.registrationData;
      if (typeof reg.registrationData === 'string') {
        try {
          parsedData = JSON.parse(reg.registrationData);
        } catch (e) {
          console.error("Failed to parse registrationData", e);
        }
      }
      return { ...reg, registrationData: parsedData };
    })
    ?.filter((reg: ArchiveEntry) => {
      return (
        reg.User?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reg.Event?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reg.ticketId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reg.User?.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Archive className="w-6 h-6" />
          Archive: Deleted Registrations
        </h1>
        <p className="text-muted-foreground">View records of registrations that were manually deleted by admins.</p>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <div className="p-4 border-b flex items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, event or ticket ID..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket ID</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Deleted By</TableHead>
                <TableHead>Deleted At</TableHead>
                <TableHead className="text-right">Original Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10">Loading archives...</TableCell>
                </TableRow>
              ) : filteredArchives?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10">No archived records found.</TableCell>
                </TableRow>
              ) : (
                filteredArchives?.map((reg: ArchiveEntry) => (
                  <TableRow key={reg.id}>
                    <TableCell className="font-mono text-xs font-bold uppercase">{reg.ticketId || 'N/A'}</TableCell>
                    <TableCell>
                      <div className="font-medium text-sm">{reg.User?.name || 'Unknown User'}</div>
                      <div className="text-xs text-muted-foreground">{reg.User?.email}</div>
                      {reg.registrationData?.User?.collegeName && (
                        <div className="text-[10px] text-muted-foreground/70 mt-0.5">{reg.registrationData.User.collegeName}</div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium text-sm">{reg.Event?.title || 'Unknown Event'}</TableCell>
                    <TableCell>
                      <div className="font-medium text-xs">{reg.Admin?.name || 'System'}</div>
                      <div className="text-[10px] text-muted-foreground">{reg.Admin?.email || 'N/A'}</div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(reg.deletedAt).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0 overflow-hidden border-none shadow-2xl">
                          <Tabs defaultValue="formatted" className="flex-1 flex flex-col overflow-hidden">
                            <div className="p-6 pb-2 border-b bg-muted/20">
                              <DialogHeader>
                                <DialogTitle className="flex items-center gap-2 text-xl">
                                  <Archive className="w-5 h-5 text-primary" />
                                  Archived Registration: {reg.ticketId || 'N/A'}
                                </DialogTitle>
                              </DialogHeader>

                              <TabsList className="grid w-full grid-cols-2 mt-4">
                                <TabsTrigger value="formatted">Human Readable</TabsTrigger>
                                <TabsTrigger value="raw">Raw JSON Snapshot</TabsTrigger>
                              </TabsList>
                            </div>

                            <div className="flex-1 overflow-hidden relative">
                              <TabsContent value="formatted" className="absolute inset-0 overflow-y-auto p-6 m-0 focus-visible:outline-none scrollbar-thin scrollbar-thumb-muted-foreground/20">
                                <div className="space-y-6">
                                  {/* 1. Student / User Section */}
                                  <div className="bg-muted/30 p-4 rounded-lg border">
                                    <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-primary">
                                      Student Information
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                      <DataField label="Name" value={reg.registrationData?.User?.name} />
                                      <DataField label="Email" value={reg.registrationData?.User?.email} />
                                      <DataField label="Department" value={reg.registrationData?.User?.department} />
                                      <DataField label="Year" value={reg.registrationData?.User?.year} />
                                      <DataField label="College" value={reg.registrationData?.User?.collegeName} />
                                      <DataField label="Phone" value={reg.registrationData?.User?.phoneNumber} />
                                    </div>
                                  </div>

                                  {/* 2. Event Section */}
                                  <div className="bg-muted/30 p-4 rounded-lg border">
                                    <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-primary">
                                      Event Details
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                      <DataField label="Event Title" value={reg.registrationData?.Event?.title} />
                                      <DataField label="Category" value={reg.registrationData?.Event?.category} />
                                      <DataField label="Type" value={reg.registrationData?.Event?.eventType} />
                                      <DataField
                                        label="Fees Paid"
                                        value={reg.registrationData?.paymentAmount !== undefined ? `₹${reg.registrationData.paymentAmount}` : undefined}
                                      />
                                      <DataField label="Payment Status" value={reg.registrationData?.paymentStatus} />
                                      <DataField label="Registration ID" value={reg.registrationData?.id} />
                                    </div>
                                  </div>

                                  {/* 3. Team Details (If applicable) */}
                                  {reg.registrationData?.registrationType === 'team' && (
                                    <div className="bg-muted/30 p-4 rounded-lg border">
                                      <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-primary">
                                        Team Registration Info
                                      </h3>
                                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        <DataField label="Team Name" value={reg.registrationData?.Team?.teamName} />
                                        <DataField label="Team ID" value={reg.registrationData?.Team?.id} />
                                        <DataField
                                          label="Team Members"
                                          value={(() => {
                                            try {
                                              const members = reg.registrationData?.Team?.members;
                                              if (!members) return 'N/A';
                                              const parsed = typeof members === 'string' ? JSON.parse(members) : members;
                                              return Array.isArray(parsed) ? `${parsed.length} members` : 'N/A';
                                            } catch (e) {
                                              return 'N/A';
                                            }
                                          })()}
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {/* 4. Deletion Info */}
                                  <div className="bg-destructive/5 p-4 rounded-lg border border-destructive/20">
                                    <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-destructive">
                                      Deletion Metadata
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                      <DataField label="Admin Name" value={reg.Admin?.name} />
                                      <DataField label="Admin Email" value={reg.Admin?.email} />
                                      <DataField label="Deletion Time" value={new Date(reg.deletedAt).toLocaleString()} />
                                    </div>
                                  </div>
                                </div>
                              </TabsContent>

                              <TabsContent value="raw" className="absolute inset-0 p-6 m-0 focus-visible:outline-none">
                                <JsonView data={reg.registrationData} />
                              </TabsContent>
                            </div>
                          </Tabs>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDeletedRegistrations;
