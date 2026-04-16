import AdminLayout from "@/components/AdminLayout";
import { useAllRegistrations, useDeleteRegistration, useVerifyOfflinePayment } from "@/hooks/useRegistrations";
import { apiRequest, getMediaUrl, type Registration } from "@/lib/api";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Download, Filter, Eye, XCircle, Trash2, CheckCircle, ShieldCheck, ShieldAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription,
  DialogFooter,
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const AdminAllRegistrations = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const itemsPerPage = 50;

  const { data, isLoading } = useAllRegistrations({
    page: currentPage,
    limit: itemsPerPage,
    search: searchTerm,
    paymentStatus: statusFilter.join(','),
    registrationType: typeFilter.join(',')
  });

  const registrations = data?.registrations || [];
  const pagination = data?.pagination;
  const totalPages = pagination?.pages || 0;

  const deleteMutation = useDeleteRegistration();
  const verifyMutation = useVerifyOfflinePayment();
  const [selectedReg, setSelectedReg] = useState<Registration | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectId, setRejectId] = useState("");

  const handleVerify = async (id: string, status: "completed" | "failed", reason?: string) => {
    try {
      await verifyMutation.mutateAsync({ registrationId: id, status, rejectionReason: reason });
      setIsRejectDialogOpen(false);
      setRejectionReason("");
    } catch (err) {
      // toast handled in hook
    }
  };

  const openRejectDialog = (id: string) => {
    setRejectId(id);
    setIsRejectDialogOpen(true);
  };

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, typeFilter]);

  const handleExport = async () => {
    try {
      // For global export, we fetch a larger chunk or all filtered records
      // In a real prod app, this should be a backend streaming endpoint
      // To keep it simple but optimized, we fetch the current filtered set without pagination limit
      const exportData = await apiRequest<{ registrations: Registration[] }>(`/registrations/all?limit=10000&search=${searchTerm}&paymentStatus=${statusFilter.join(',')}&registrationType=${typeFilter.join(',')}`);
      
      const regsToExport = exportData.registrations;
      if (!regsToExport || regsToExport.length === 0) return;

      const headers = [
        "Ticket ID", "Student Name", "Email", "Phone", "College", "Degree", 
        "Department", "Year", "Event", "Type", "Team Name", "Team Members", "Amount Paid", 
        "Payment Method", "Transaction ID", "Payment Status", "Registration Status", "Registered At"
      ];

      const csvData = regsToExport.map((reg: Registration) => {
        // Format team members if it's a team registration
        let teamMembersText = "N/A";
        if (reg.registrationType === 'team' && reg.Team) {
          try {
            // Handle double-encoded JSON: Sequelize JSON column + manual JSON.stringify
            let members = reg.Team.members;
            
            // Keep parsing until we get an array (handles double/triple encoding)
            while (typeof members === 'string') {
              members = JSON.parse(members);
            }
            
            if (Array.isArray(members) && members.length > 0) {
              teamMembersText = members.map((member: { name?: string; email?: string; department?: string; collegeName?: string }, idx: number) => 
                `${idx + 1}. ${member.name || 'Unknown'} (${member.email || 'No email'})`
              ).join('\n');
            } else {
              teamMembersText = "No members listed";
            }
          } catch (e) {
            teamMembersText = "Error parsing team data";
          }
        }

        return [
          reg.ticketId || "N/A",
          reg.User?.name,
          reg.User?.email,
          reg.User?.phoneNumber,
          reg.User?.collegeName,
          reg.User?.degree,
          reg.User?.department,
          reg.User?.year,
          reg.Event?.title,
          reg.registrationType,
          reg.Team ? reg.Team.teamName : "N/A",
          teamMembersText,
          reg.paymentAmount,
          reg.paymentMethod || "online",
          reg.transactionId || "N/A",
          reg.paymentStatus,
          reg.registrationStatus,
          new Date(reg.registeredAt).toLocaleString()
        ];
      });

      const csvContent = [
        headers.join(","),
        ...csvData.map((row: (string | number | undefined)[]) => row.map((val: string | number | undefined) => `"${val}"`).join(","))
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `all_registrations_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Export failed", error);
    }
  };

  // Removed filteredRegistrations as it is now server-side

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">All Event Registrations</h1>
          <p className="text-muted-foreground">Comprehensive view of all registrations across all events.</p>
        </div>
        <Button 
          variant="outline" 
          className="gap-2"
          onClick={handleExport}
          disabled={!registrations || registrations.length === 0}
        >
          <Download className="w-4 h-4" />
          Export Filtered (CSV)
        </Button>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, email, event or ticket ID..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm text-muted-foreground whitespace-nowrap">
            Showing <span className="font-medium text-foreground">{registrations.length ? ((currentPage - 1) * itemsPerPage) + 1 : 0}</span> to <span className="font-medium text-foreground">{((currentPage - 1) * itemsPerPage) + registrations.length}</span> of <span className="font-medium text-foreground">{pagination?.total || 0}</span>
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className={`gap-2 ${(statusFilter.length > 0 || typeFilter.length > 0) ? 'border-primary text-primary' : ''}`}>
                  <Filter className="w-4 h-4" />
                  Filter
                  {(statusFilter.length + typeFilter.length) > 0 && (
                    <Badge variant="secondary" className="ml-1 h-5 px-1.5 min-w-[1.25rem] flex items-center justify-center">
                      {statusFilter.length + typeFilter.length}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Payment Status</DropdownMenuLabel>
                <DropdownMenuCheckboxItem
                  checked={statusFilter.includes('completed')}
                  onCheckedChange={(checked) => 
                    setStatusFilter(prev => checked ? [...prev, 'completed'] : prev.filter(s => s !== 'completed'))
                  }
                >
                  Completed
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={statusFilter.includes('pending_verification')}
                  onCheckedChange={(checked) => 
                    setStatusFilter(prev => checked ? [...prev, 'pending_verification'] : prev.filter(s => s !== 'pending_verification'))
                  }
                >
                  <span className="flex items-center gap-2">
                    Pending Verification
                    <Badge variant="outline" className="h-4 px-1 bg-yellow-100 text-yellow-700 border-none text-[10px]">NEW</Badge>
                  </span>
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={statusFilter.includes('pending')}
                  onCheckedChange={(checked) => 
                    setStatusFilter(prev => checked ? [...prev, 'pending'] : prev.filter(s => s !== 'pending'))
                  }
                >
                  Pending
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={statusFilter.includes('failed')}
                  onCheckedChange={(checked) => 
                    setStatusFilter(prev => checked ? [...prev, 'failed'] : prev.filter(s => s !== 'failed'))
                  }
                >
                  Failed
                </DropdownMenuCheckboxItem>

                <DropdownMenuSeparator />
                
                <DropdownMenuLabel>Registration Type</DropdownMenuLabel>
                <DropdownMenuCheckboxItem
                  checked={typeFilter.includes('solo')}
                  onCheckedChange={(checked) => 
                    setTypeFilter(prev => checked ? [...prev, 'solo'] : prev.filter(s => s !== 'solo'))
                  }
                >
                  Solo
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={typeFilter.includes('team')}
                  onCheckedChange={(checked) => 
                    setTypeFilter(prev => checked ? [...prev, 'team'] : prev.filter(s => s !== 'team'))
                  }
                >
                  Team
                </DropdownMenuCheckboxItem>

                {(statusFilter.length > 0 || typeFilter.length > 0) && (
                  <>
                    <DropdownMenuSeparator />
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start font-normal text-xs text-muted-foreground h-8 px-2 hover:text-destructive"
                      onClick={() => {
                        setStatusFilter([]);
                        setTypeFilter([]);
                      }}
                    >
                      <XCircle className="mr-2 h-3.5 w-3.5" />
                      Clear Filters
                    </Button>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket ID</TableHead>
                <TableHead>User Details</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Check-in</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-10">
                    <div className="flex items-center justify-center gap-2">
                       <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                       Loading registrations...
                    </div>
                  </TableCell>
                </TableRow>
              ) : registrations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-10">No registrations found.</TableCell>
                </TableRow>
              ) : (
                registrations.map((reg: Registration) => (
                  <TableRow key={reg.id}>
                    <TableCell className="font-mono text-xs font-bold">{reg.ticketId || 'N/A'}</TableCell>
                    <TableCell>
                      <div className="font-medium">{reg.User.name}</div>
                      <div className="text-xs text-muted-foreground">{reg.User.email}</div>
                      <div className="text-[10px] text-muted-foreground">{reg.User.phoneNumber}</div>
                      {reg.User.collegeName && (
                        <div className="text-[10px] text-muted-foreground/70 mt-0.5">{reg.User.collegeName}</div>
                      )}
                    </TableCell>
                    <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{reg.Event.title}</span>
                      <span className="text-xs text-muted-foreground uppercase">{reg.ticketId}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {reg.registrationType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge 
                        variant={reg.paymentStatus === "completed" ? "default" : (reg.paymentStatus === "pending_verification" ? "secondary" : "destructive")}
                        className={`w-fit capitalize ${
                          reg.paymentStatus === "completed" ? "bg-green-100 text-green-700 hover:bg-green-100" : 
                          reg.paymentStatus === "pending_verification" ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-100" : ""
                        }`}
                      >
                        {reg.paymentStatus.replace('_', ' ')}
                      </Badge>
                      {reg.paymentMethod === 'offline' && (
                        <span className="text-[10px] font-mono text-muted-foreground bg-muted p-0.5 rounded px-1">
                          Ref: {reg.transactionId}
                        </span>
                      )}
                    </div>
                  </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge 
                          variant={reg.registrationStatus === "checked_in" ? "default" : "outline"}
                          className={`w-fit capitalize ${
                            reg.registrationStatus === "checked_in" ? "bg-blue-100 text-blue-700 hover:bg-blue-100" : ""
                          }`}
                        >
                          {reg.registrationStatus.replace('_', ' ')}
                        </Badge>
                        {reg.checkedInAt && (
                          <div className="text-[10px] text-muted-foreground">
                            {new Date(reg.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {reg.paymentStatus === 'pending_verification' ? (
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-8 px-2 text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                          onClick={() => handleVerify(reg.id, 'completed')}
                          disabled={verifyMutation.isPending}
                        >
                          <ShieldCheck className="w-4 h-4 mr-1" />
                          Verify
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                          onClick={() => openRejectDialog(reg.id)}
                          disabled={verifyMutation.isPending}
                        >
                          <ShieldAlert className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">
                        {reg.paymentStatus === 'completed' ? 'Verified' : reg.paymentStatus === 'failed' ? 'Failed' : 'N/A'}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setSelectedReg(reg)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Registration Details: {reg.ticketId}</DialogTitle>
                          </DialogHeader>
                          {selectedReg && (
                            <div className="grid grid-cols-2 gap-6 py-4">
                              <div className="space-y-4">
                                <div>
                                  <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1">User Information</h4>
                                  <p className="font-bold">{selectedReg.User.name}</p>
                                  <p className="text-sm">{selectedReg.User.email}</p>
                                  <p className="text-sm">{selectedReg.User.phoneNumber}</p>
                                  <p className="text-sm mt-1">{selectedReg.User.collegeName}</p>
                                  <p className="text-xs text-muted-foreground">{selectedReg.User.degree} - {selectedReg.User.department} ({selectedReg.User.year} Year)</p>
                                </div>
                                <div>
                                  <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1">Event Information</h4>
                                  <p className="font-bold">{selectedReg.Event.title}</p>
                                  <p className="text-sm capitalize">Category: {selectedReg.registrationType}</p>
                                </div>
                              </div>
                              <div className="space-y-4">
                                <div>
                                  <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1">Payment Details</h4>
                                  <div className="flex justify-between text-sm py-1 border-b border-dashed">
                                    <span>Base Fee</span>
                                    <span>₹{selectedReg.Event.fees}</span>
                                  </div>
                                  <div className="flex justify-between font-bold py-2 border-b">
                                    <span>Total Paid</span>
                                    <span className="text-primary">₹{selectedReg.paymentAmount}</span>
                                  </div>
                                  <p className="text-xs mt-2">
                                    Status: <span className="font-bold capitalize">{selectedReg.paymentStatus}</span>
                                  </p>
                                  <p className="text-[10px] text-muted-foreground mt-1">Transaction: {selectedReg.transactionId || selectedReg.razorpayPaymentId || 'N/A'}</p>
                                  <p className="text-[10px] text-muted-foreground">Razorpay Order: {selectedReg.razorpayOrderId || 'N/A'}</p>
                                  
                                  {selectedReg.paymentMethod === 'offline' && selectedReg.paymentProofImage && (
                                    <div className="mt-4 pt-4 border-t border-dashed">
                                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Payment Proof Screenshot</h4>
                                      <a 
                                        href={getMediaUrl(selectedReg.paymentProofImage)} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="block relative group overflow-hidden rounded-lg border border-border aspect-video cursor-zoom-in"
                                      >
                                        <img 
                                          src={getMediaUrl(selectedReg.paymentProofImage)} 
                                          alt="Payment Proof" 
                                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                          <Eye className="w-5 h-5 text-white" />
                                        </div>
                                      </a>
                                    </div>
                                  )}
                                </div>
                                {selectedReg.registrationType === 'team' && (
                                  <div>
                                    <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1">Team Details</h4>
                                    <p className="font-bold">{selectedReg.Team?.teamName}</p>
                                    <div className="mt-2 space-y-1">
                                      {(() => {
                                        try {
                                          // Handle double-encoded JSON
                                          let members = selectedReg.Team?.members;
                                          while (typeof members === 'string') {
                                            members = JSON.parse(members);
                                          }
                                          return Array.isArray(members) && members.length > 0 ? members.map((m: { name: string; department: string; email?: string }, idx: number) => (
                                            <div key={idx} className="text-xs p-2 bg-muted rounded">
                                              {m.name} ({m.department || m.email || 'N/A'})
                                            </div>
                                          )) : <div className="text-xs text-muted-foreground">No team members listed</div>;
                                        } catch {
                                          return <div className="text-xs text-muted-foreground">No team members</div>;
                                        }
                                      })()}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="hover:text-destructive hover:bg-destructive/10">
                            <Trash2 className="w-4 h-4 text-muted-foreground" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Archive and Delete Registration?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete the registration for <strong>{reg.User.name}</strong>? 
                              A backup will be stored in the archive, but this will remove them from the event attendee list.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => deleteMutation.mutate(reg.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete & Archive
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="p-4 border-t bg-muted/20">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage > 1) handlePageChange(currentPage - 1);
                    }}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
                
                {/* Smarter page numbers */}
                {[...Array(totalPages)].map((_, i) => {
                  const pageNumber = i + 1;
                  // Show current, first, last, and neighbors
                  if (
                    pageNumber === 1 || 
                    pageNumber === totalPages || 
                    (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                  ) {
                    return (
                      <PaginationItem key={pageNumber} className="hidden md:inline-block">
                        <PaginationLink 
                          onClick={(e) => {
                            e.preventDefault();
                            handlePageChange(pageNumber);
                          }}
                          isActive={currentPage === pageNumber}
                          className="cursor-pointer"
                        >
                          {pageNumber}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  }
                  // Show ellipsis
                  if (pageNumber === currentPage - 2 || pageNumber === currentPage + 2) {
                    return (
                      <PaginationItem key={pageNumber} className="hidden md:inline-block">
                        <PaginationEllipsis />
                      </PaginationItem>
                    );
                  }
                  return null;
                })}

                <PaginationItem>
                  <PaginationNext 
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage < totalPages) handlePageChange(currentPage + 1);
                    }}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      {/* Reject Registration Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Payment</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this payment. This will be shown to the user.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <textarea
              className="w-full min-h-[120px] p-3 text-sm rounded-md border border-input bg-background text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all resize-none"
              placeholder="e.g., Invalid transaction ID, image not clear, amount mismatch..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => handleVerify(rejectId, "failed", rejectionReason)}
              disabled={!rejectionReason || verifyMutation.isPending}
            >
              {verifyMutation.isPending ? "Rejecting..." : "Confirm Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminAllRegistrations;