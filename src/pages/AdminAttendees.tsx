import AdminLayout from "@/components/AdminLayout";
import { useAllRegistrations } from "@/hooks/useRegistrations";
import { Registration } from "@/lib/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Eye, UserCheck, Users, Calendar, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger
} from "@/components/ui/dialog";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useEffect } from "react";

const AdminAttendees = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: regsData, isLoading } = useAllRegistrations({
    page: currentPage,
    registrationStatus: 'checked_in',
    search: searchTerm,
    limit: 50 // Use pagination for performant rendering
  });

  const filteredAttendees = regsData?.registrations || [];
  const pagination = regsData?.pagination;
  const totalPages = pagination?.pages || 0;
  const [selectedReg, setSelectedReg] = useState<Registration | null>(null);

  // Reset to first page when searching
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportCSV = () => {
    if (!filteredAttendees || filteredAttendees.length === 0) return;

    const headers = [
      "Ticket ID",
      "Name",
      "Email",
      "Phone",
      "College",
      "Department",
      "Degree",
      "Year",
      "Event",
      "Category",
      "Team Name",
      "Team Members",
      "Payment Status",
      "Check-in Status"
    ];

    const csvData = filteredAttendees.map(reg => {
      const teamMembers = getTeamMembers(reg);
      const membersString = teamMembers.length > 0
        ? teamMembers.map((m: { name: string; email: string }) => `${m.name} (${m.email})`).join(" | ")
        : "-";

      return [
        reg.ticketId,
        reg.User?.name,
        reg.User?.email,
        reg.User?.phoneNumber,
        reg.User?.collegeName,
        reg.User?.department,
        reg.User?.degree,
        reg.User?.year,
        reg.Event?.title,
        reg.Event?.category,
        reg.Team?.teamName || "-",
        membersString,
        reg.paymentStatus,
        reg.registrationStatus
      ];
    });

    const csvContent = [
      headers.join(","),
      ...csvData.map(row => row.map(cell => `"${(cell || '').toString().replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `checkedIn_attendees_${new Date().toLocaleDateString()}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getTeamMembers = (reg: Registration) => {
    const raw = reg.Team?.members;
    if (!raw) return [];
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Array.isArray(parsed)) return parsed;
      if (parsed && typeof parsed === 'object') {
        // If object uses numeric keys (old serialization), convert to array
        const numericKeys = Object.keys(parsed).filter(k => String(Number(k)) === k);
        if (numericKeys.length > 0) return numericKeys.map(k => parsed[k]);
        // If it's a single member object, wrap it
        return [parsed];
      }
      return [];
    } catch (e) {
      return [];
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-primary" />
            Checked-in Attendees
          </h1>
          <p className="text-muted-foreground">List of all students who have reported to their respective events.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, event, team or ticket..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-4">
            <Button onClick={handleExportCSV} variant="outline" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export List
            </Button>
            <Badge variant="outline" className="px-3 py-1">
              Total Present: {pagination?.total || filteredAttendees?.length || 0}
            </Badge>
          </div>
        </div>

        <div className="bg-background rounded-lg border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Ticket ID</TableHead>
                <TableHead>Attendee Details</TableHead>
                <TableHead>Event & Category</TableHead>
                <TableHead>Registration Type</TableHead>
                <TableHead>Check-in Info</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    Loading attendees...
                  </TableCell>
                </TableRow>
              ) : filteredAttendees?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    No checked-in attendees found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAttendees?.map((reg) => (
                  <TableRow key={reg.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell>
                      <code className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-bold">
                        {reg.ticketId}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold">{reg.User?.name}</div>
                      <div className="text-xs text-muted-foreground">{reg.User?.email}</div>
                      <div className="text-xs text-muted-foreground">{reg.User?.phoneNumber}</div>
                      {reg.User?.collegeName && (
                        <div className="text-[10px] text-muted-foreground/70 mt-0.5">{reg.User.collegeName}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{reg.Event?.title}</div>
                      <Badge variant="secondary" className="mt-1 text-[10px] uppercase tracking-wider">
                        {reg.Event?.category} • {reg.Event?.eventType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="capitalize text-sm font-medium">{reg.registrationType}</span>
                        {reg.Team && (
                          <div className="flex items-center gap-1.5 text-xs text-primary font-semibold">
                            <Users className="w-3 h-3" />
                            {reg.Team.teamName}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="text-sm font-medium">By: {reg.CheckInStaff?.name || "Admin"}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {reg.checkedInAt ? new Date(reg.checkedInAt).toLocaleString() : "N/A"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedReg(reg)}
                            className="hover:text-primary hover:bg-primary/10"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              Full Participant Details
                              <Badge variant="outline" className="ml-2 font-mono">{reg.ticketId}</Badge>
                            </DialogTitle>
                            <DialogDescription>
                              Detailed breakdown of participant information and team composition.
                            </DialogDescription>
                          </DialogHeader>

                          <div className="space-y-6 pt-4">
                            {/* Student Info */}
                            <div className="grid grid-cols-2 gap-6 bg-muted/30 p-4 rounded-lg">
                              <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Student Name</p>
                                <p className="font-medium">{reg.User?.name}</p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Email Address</p>
                                <p className="font-medium">{reg.User?.email}</p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Phone Number</p>
                                <p className="font-medium">{reg.User?.phoneNumber}</p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">College Name</p>
                                <p className="font-medium">{reg.User?.collegeName}</p>
                              </div>
                            </div>

                            {/* Event Info */}
                            <div className="border rounded-lg p-4">
                              <h3 className="text-sm font-bold mb-3 flex items-center gap-2 border-b pb-2">
                                <Calendar className="w-4 h-4 text-primary" />
                                Event Information
                              </h3>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-xs text-muted-foreground">Registered For</p>
                                  <p className="font-medium">{reg.Event?.title}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">Date</p>
                                  <p className="font-medium">{reg.Event?.startDate ? new Date(reg.Event.startDate).toLocaleString() : 'N/A'}</p>
                                </div>
                              </div>
                            </div>

                            {/* Team Info if applicable */}
                            {reg.registrationType === 'team' && reg.Team && (
                              <div className="border rounded-lg p-4 bg-primary/5">
                                <h3 className="text-sm font-bold mb-3 flex items-center gap-2 border-b pb-2 border-primary/10">
                                  <Users className="w-4 h-4 text-primary" />
                                  Team Details: {reg.Team.teamName}
                                </h3>
                                <div className="space-y-3">
                                  <div className="bg-background rounded border p-2 mb-2">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold leading-none mb-1">Team Leader</p>
                                    <p className="text-sm font-bold">{reg.User?.name} <span className="text-[10px] font-normal text-muted-foreground ml-1">(Main Registrant)</span></p>
                                  </div>

                                  <div className="grid grid-cols-1 gap-2">
                                    <p className="text-xs font-bold text-muted-foreground uppercase pl-1">All Members</p>
                                    {getTeamMembers(reg).map((member, idx) => (
                                      <div key={idx} className="flex justify-between items-center bg-background rounded border p-3">
                                        <div>
                                          <p className="font-medium text-sm">{member.name}</p>
                                          <p className="text-xs text-muted-foreground">{member.email}</p>
                                        </div>
                                        <div className="text-right">
                                          <p className="text-xs font-semibold">{member.department}</p>
                                          <p className="text-[10px] text-muted-foreground truncate max-w-[150px]">{member.collegeName}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>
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

                {[...Array(totalPages)].map((_, i) => {
                  const pageNumber = i + 1;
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
    </AdminLayout>
  );
};

export default AdminAttendees;
