import AdminLayout from "@/components/AdminLayout";
import { useAllRegistrations } from "@/hooks/useRegistrations";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Download, Users, Eye, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Registration, TeamMember } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface ParsedTeamMember {
  name: string;
  email: string;
  department?: string;
  collegeName?: string;
  phone?: string;
}

interface ParticipantEvent {
  title: string;
  type: string;
  isCheckedIn: boolean;
  teamName?: string;
  teamMembers?: ParsedTeamMember[];
  ticketId?: string;
  paymentAmount?: number;
  paymentStatus?: string;
}

interface Participant {
  id: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  dept: string;
  year: string;
  degree?: string;
  totalEvents: number;
  events: ParticipantEvent[];
  isTeamMemberOnly: boolean;
}

const AdminStudentExport = () => {
  const { data, isLoading } = useAllRegistrations({ 
    limit: 9999,
    registrationStatus: 'registered,checked_in,completed',
    paymentStatus: 'completed'
  });
  const registrations = data?.registrations;
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Participant | null>(null);

  // Process all participants (registrants + team members)
  const participantData = useMemo(() => {
    if (!registrations || !Array.isArray(registrations)) return { students: [], presentCount: 0 };
    
    // Use email (lowercased) as the universal key so a person is never double-counted
    // whether they appear as a primary registrant or as a team member in someone else's team.
    const userMap = new Map<string, Participant>();

    const getOrCreate = (
      key: string,
      defaults: Omit<Participant, 'totalEvents' | 'events'>
    ): Participant => {
      if (!userMap.has(key)) {
        userMap.set(key, { ...defaults, totalEvents: 0, events: [] });
      }
      return userMap.get(key)!;
    };

    registrations.forEach((reg: Registration) => {
      if (!reg.User) return;
      // Skip cancelled registrations or non-completed payments
      if (reg.registrationStatus === 'cancelled') return;
      if (reg.paymentStatus !== 'completed') return;
      
      const isRegCheckedIn = reg.registrationStatus === 'checked_in' || !!reg.checkedInAt;
      const eventTitle = reg.Event?.title || "Unknown Event";

      // 1. Process the main registrant — key by email (lowercase) for universal dedup
      const registrantKey = reg.User.email.toLowerCase();
      const registrant = getOrCreate(registrantKey, {
        id: reg.User.id,
        name: reg.User.name,
        email: reg.User.email,
        phone: reg.User.phoneNumber || "N/A",
        college: reg.User.collegeName || "N/A",
        dept: reg.User.department || "N/A",
        year: reg.User.year || "N/A",
        degree: reg.User.degree || "N/A",
        isTeamMemberOnly: false,
      });
      // Always promote to primary if they appear as a direct registrant
      registrant.isTeamMemberOnly = false;

      // Parse team members for team registrations
      let parsedTeamMembers: ParsedTeamMember[] = [];
      if (reg.registrationType === 'team' && reg.Team?.members) {
        try {
          let raw: unknown = reg.Team.members;
          while (typeof raw === 'string') {
            raw = JSON.parse(raw as string);
          }
          parsedTeamMembers = Array.isArray(raw) ? raw.map((m: Record<string, string>) => ({
            name: m.name || 'N/A',
            email: m.email || 'N/A',
            department: m.department || 'N/A',
            collegeName: m.collegeName || 'N/A',
            phone: m.phone || m.phoneNumber || 'N/A',
          })) : [];
        } catch {
          parsedTeamMembers = [];
        }
      }

      // Deduplicate: only add event if not already present
      const alreadyHasEvent = registrant.events.some(
        ev => ev.title === eventTitle && ev.type === reg.registrationType
      );
      if (!alreadyHasEvent) {
        registrant.totalEvents += 1;
        registrant.events.push({
          title: eventTitle,
          type: reg.registrationType,
          isCheckedIn: isRegCheckedIn,
          teamName: reg.Team?.teamName,
          teamMembers: parsedTeamMembers.length > 0 ? parsedTeamMembers : undefined,
          ticketId: reg.ticketId,
          paymentAmount: reg.paymentAmount,
          paymentStatus: reg.paymentStatus,
        });
      }

      // 2. Process Team Members if it's a team registration
      if (reg.registrationType === 'team' && parsedTeamMembers.length > 0) {
        parsedTeamMembers.forEach((member) => {
          // Skip if member has no identifying info
          if (member.email === 'N/A' && member.name === 'N/A') return;
          // Skip if this is the leader (case-insensitive email match)
          if (member.email?.toLowerCase() === reg.User?.email?.toLowerCase()) return;

          // Use email as universal key
          const memberKey = member.email && member.email !== 'N/A'
            ? member.email.toLowerCase()
            : `no-email-${member.name.toLowerCase()}-${reg.Team?.teamName}`;

          const teamEventTitle = `${eventTitle} (Team: ${reg.Team?.teamName})`;

          const teamMember = getOrCreate(memberKey, {
            id: memberKey,
            name: member.name,
            email: member.email || "N/A",
            phone: member.phone || "N/A",
            college: member.collegeName || reg.User?.collegeName || "N/A",
            dept: member.department || "N/A",
            year: "N/A",
            isTeamMemberOnly: true,
          });

          // Deduplicate team member events too
          const alreadyHasTeamEvent = teamMember.events.some(ev => ev.title === teamEventTitle);
          if (!alreadyHasTeamEvent) {
            teamMember.totalEvents += 1;
            teamMember.events.push({
              title: teamEventTitle,
              type: 'team_member',
              isCheckedIn: isRegCheckedIn,
              teamName: reg.Team?.teamName,
              teamMembers: parsedTeamMembers,
              ticketId: reg.ticketId,
              paymentAmount: reg.paymentAmount,
              paymentStatus: reg.paymentStatus,
            });
          }
        });
      }
    });

    // Count checked-in participants (once per person, not per event)
    const checkedInParticipants = Array.from(userMap.values()).filter(p =>
      p.events.some(ev => ev.isCheckedIn)
    ).length;
    
    return { 
      students: Array.from(userMap.values()), 
      presentCount: checkedInParticipants 
    };
  }, [registrations]);

  const filteredStudents = participantData.students.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.college.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportCSV = () => {
    if (!registrations || registrations.length === 0) {
      toast.error("No data to export");
      return;
    }

    const headers = [
      "Ticket ID", "Event", "Registration Type", "Team Name", "Member Role",
      "Name", "Email", "Phone", "College", "Degree", "Department", "Year",
      "Amount Paid", "Payment Status", "Registration Status", "Checked In"
    ];
    const rows: string[][] = [];

    registrations.forEach((reg: Registration) => {
      if (!reg.User) return;
      if (reg.registrationStatus === 'cancelled') return;
      if (reg.paymentStatus !== 'completed') return;

      const eventTitle = reg.Event?.title || "Unknown Event";
      const isCheckedIn = reg.registrationStatus === 'checked_in' || !!reg.checkedInAt;

      if (reg.registrationType === 'solo' || !reg.Team) {
        // Solo registration — one row
        rows.push([
          reg.ticketId || "N/A",
          eventTitle,
          "Solo",
          "N/A",
          "Participant",
          reg.User.name,
          reg.User.email,
          reg.User.phoneNumber || "N/A",
          reg.User.collegeName || "N/A",
          reg.User.degree || "N/A",
          reg.User.department || "N/A",
          reg.User.year || "N/A",
          String(reg.paymentAmount || 0),
          reg.paymentStatus,
          reg.registrationStatus,
          isCheckedIn ? "YES" : "NO"
        ].map(v => `"${v}"`));
      } else {
        // Team registration — one row per member
        // Team Leader row
        rows.push([
          reg.ticketId || "N/A",
          eventTitle,
          "Team",
          reg.Team.teamName || "N/A",
          "Team Leader",
          reg.User.name,
          reg.User.email,
          reg.User.phoneNumber || "N/A",
          reg.User.collegeName || "N/A",
          reg.User.degree || "N/A",
          reg.User.department || "N/A",
          reg.User.year || "N/A",
          String(reg.paymentAmount || 0),
          reg.paymentStatus,
          reg.registrationStatus,
          isCheckedIn ? "YES" : "NO"
        ].map(v => `"${v}"`));

        // Team Members rows
        try {
          let raw: unknown = reg.Team.members;
          while (typeof raw === 'string') {
            raw = JSON.parse(raw as string);
          }
          const members = Array.isArray(raw) ? raw : [];

          members.forEach((member: { name?: string; email?: string; phone?: string; phoneNumber?: string; collegeName?: string; college?: string; degree?: string; department?: string; year?: string }, index: number) => {
            // Skip if member is the leader
            if (member.email?.toLowerCase() === reg.User?.email?.toLowerCase()) return;

            rows.push([
              reg.ticketId || "N/A",
              eventTitle,
              "Team",
              reg.Team?.teamName || "N/A",
              `Team Member ${index + 1}`,
              member.name || "N/A",
              member.email || "N/A",
              member.phone || member.phoneNumber || "N/A",
              member.collegeName || member.college || "N/A",
              member.degree || "N/A",
              member.department || "N/A",
              member.year || "N/A",
              "",
              "",
              "",
              isCheckedIn ? "YES" : "NO"
            ].map(v => `"${v}"`));
          });
        } catch {
          // skip parsing errors
        }
      }
    });

    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `KRIVVAS26_Attendance_Sheet_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Detailed attendance sheet exported");
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black italic uppercase tracking-tighter">Student <span className="text-primary">Directory</span></h1>
            <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest text-[10px]">Unique participants with completed payment for attendance marking.</p>
          </div>
          <Button 
            onClick={handleExportCSV} 
            className="rounded-xl h-12 bg-primary text-primary-foreground font-black uppercase tracking-widest text-[10px] px-8 shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
          >
            <Download className="w-4 h-4 mr-2" /> Export Attendance Sheet
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <Card className="border-white/5 bg-muted/30 backdrop-blur-xl">
             <CardHeader className="pb-2">
               <CardTitle className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Total Participants</CardTitle>
             </CardHeader>
             <CardContent>
               <p className="text-4xl font-black italic text-primary">{participantData.students.length}</p>
             </CardContent>
           </Card>
           <Card className="border-white/5 bg-muted/30 backdrop-blur-xl">
             <CardHeader className="pb-2">
               <CardTitle className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Marked Present</CardTitle>
             </CardHeader>
             <CardContent>
               <p className="text-4xl font-black italic text-blue-500">{participantData.presentCount}</p>
             </CardContent>
           </Card>
           <Card className="border-white/5 bg-muted/30 backdrop-blur-xl">
             <CardHeader className="pb-2">
               <CardTitle className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">System Status</CardTitle>
             </CardHeader>
             <CardContent className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
               <p className="text-[10px] font-black uppercase tracking-widest">Live Syncing</p>
             </CardContent>
           </Card>
        </div>

        <Card className="border-white/5 bg-muted/30 backdrop-blur-xl rounded-[2rem] overflow-hidden">
          <CardHeader className="border-b border-white/5 py-6">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
               <CardTitle className="flex items-center gap-2 text-lg font-black uppercase italic tracking-tighter">
                 <Users className="w-5 h-5 text-primary" />
                 Registered Participants
               </CardTitle>
               <div className="relative w-full md:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search by name, college..." 
                    className="pl-10 h-10 bg-background/50 border-white/10 rounded-xl text-xs"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
             </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/5 hover:bg-transparent">
                    <TableHead className="py-4 font-black uppercase text-[10px] tracking-widest">Participant Info</TableHead>
                    <TableHead className="py-4 font-black uppercase text-[10px] tracking-widest">College & Dept</TableHead>
                    <TableHead className="py-4 font-black uppercase text-[10px] tracking-widest">Registrations</TableHead>
                    <TableHead className="py-4 font-black uppercase text-[10px] tracking-widest text-center">Status</TableHead>
                    <TableHead className="py-4 font-black uppercase text-[10px] tracking-widest text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-40 text-center text-muted-foreground italic text-xs uppercase font-bold tracking-widest">
                        Processing participant database...
                      </TableCell>
                    </TableRow>
                  ) : filteredStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-40 text-center text-muted-foreground italic text-xs uppercase font-bold tracking-widest">
                        No participants found matching your criteria.
                      </TableCell>
                    </TableRow>
                  ) : filteredStudents.map((student) => (
                    <TableRow key={student.id} className="border-white/5 hover:bg-white/[0.02] group transition-colors">
                      <TableCell className="py-4">
                        <div className="flex flex-col">
                          <span className="font-black text-white group-hover:text-primary transition-colors flex items-center gap-2 text-sm uppercase italic">
                            {student.name}
                            {student.isTeamMemberOnly && <Badge variant="outline" className="text-[7px] h-3 px-1 border-white/5 font-black uppercase">Member</Badge>}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-medium">{student.email}</span>
                          <span className="text-[10px] text-primary/60 font-black italic uppercase tracking-wider">{student.phone}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                         <div className="flex flex-col">
                          <span className="text-[10px] font-black text-white/80 line-clamp-1 italic uppercase tracking-tight">{student.college}</span>
                          <span className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">{student.dept} | {student.year} Year</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-[300px]">
                          {student.events.map((ev, i) => (
                            <Badge key={i} variant="outline" className={`text-[8px] font-black uppercase border-white/10 ${ev.isCheckedIn ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-white/5'} py-0 px-2`}>
                              {ev.title}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-[9px] mt-2 font-black uppercase text-primary/40 tracking-widest">{student.totalEvents} Total Registrations</p>
                      </TableCell>
                      <TableCell className="text-center">
                         <div className="flex justify-center gap-2">
                            {student.events.some(ev => ev.isCheckedIn) ? (
                              <Badge className="bg-green-500/20 text-green-500 border-green-500/20 rounded-full px-3 text-[8px] font-black italic tracking-widest">PRESENT</Badge>
                            ) : (
                              <Badge variant="outline" className="border-white/5 text-[8px] opacity-30 font-black italic uppercase tracking-widest">ABSENT</Badge>
                            )}
                         </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="View Details"
                          onClick={() => setSelectedStudent(student)}
                          className="hover:bg-primary/10 hover:text-primary"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* View Participant Details Dialog */}
        <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-card border-white/10">
            <DialogHeader>
              <DialogTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Participant Details
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Full registration and team information
              </DialogDescription>
            </DialogHeader>

            {selectedStudent && (
              <div className="space-y-6 mt-2">
                {/* Personal Info */}
                <div className="p-4 rounded-xl bg-muted/30 border border-white/5 space-y-3">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Personal Information</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">Name</p>
                      <p className="text-sm font-black italic uppercase">{selectedStudent.name}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">Email</p>
                      <p className="text-sm font-medium">{selectedStudent.email}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">Phone</p>
                      <p className="text-sm font-medium text-primary">{selectedStudent.phone}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">College</p>
                      <p className="text-sm font-medium">{selectedStudent.college}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">Department</p>
                      <p className="text-sm font-medium">{selectedStudent.dept}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">Year</p>
                      <p className="text-sm font-medium">{selectedStudent.year}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    {selectedStudent.isTeamMemberOnly ? (
                      <Badge variant="outline" className="text-[8px] font-black uppercase border-white/10">Team Member Only</Badge>
                    ) : (
                      <Badge className="bg-primary/20 text-primary border-primary/20 text-[8px] font-black uppercase">Primary Registrant</Badge>
                    )}
                    {selectedStudent.events.some(ev => ev.isCheckedIn) ? (
                      <Badge className="bg-green-500/20 text-green-500 border-green-500/20 text-[8px] font-black uppercase">Present</Badge>
                    ) : (
                      <Badge variant="outline" className="border-white/5 text-[8px] opacity-50 font-black uppercase">Absent</Badge>
                    )}
                  </div>
                </div>

                {/* Events & Team Details */}
                <div className="space-y-3">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    Registered Events ({selectedStudent.totalEvents})
                  </h3>
                  {selectedStudent.events.map((ev, i) => (
                    <div key={i} className="p-4 rounded-xl bg-muted/30 border border-white/5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black italic uppercase tracking-tight">{ev.title}</span>
                          <Badge variant="outline" className="text-[7px] font-black uppercase border-white/10">{ev.type}</Badge>
                        </div>
                        {ev.isCheckedIn ? (
                          <Badge className="bg-green-500/20 text-green-500 border-green-500/20 text-[7px] font-black">CHECKED IN</Badge>
                        ) : (
                          <Badge variant="outline" className="border-white/5 text-[7px] opacity-40 font-black">NOT CHECKED IN</Badge>
                        )}
                      </div>

                      {ev.ticketId && (
                        <p className="text-[9px] text-muted-foreground font-mono">Ticket: {ev.ticketId}</p>
                      )}

                      {ev.paymentAmount !== undefined && ev.paymentStatus && (
                        <p className="text-[9px] text-muted-foreground">
                          ₹{ev.paymentAmount} — <span className={ev.paymentStatus === 'completed' ? 'text-green-500' : 'text-yellow-500'}>{ev.paymentStatus}</span>
                        </p>
                      )}

                      {/* Team Members Section */}
                      {ev.teamName && ev.teamMembers && ev.teamMembers.length > 0 && (
                        <div className="mt-2 pt-3 border-t border-white/5">
                          <div className="flex items-center gap-2 mb-2">
                            <Users className="w-3.5 h-3.5 text-primary" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                              Team: {ev.teamName}
                            </span>
                            <Badge variant="outline" className="text-[7px] font-black border-white/10 ml-auto">
                              {ev.teamMembers.length} Members
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            {ev.teamMembers.map((member, mIdx) => (
                              <div key={mIdx} className="flex items-center gap-3 p-2.5 rounded-lg bg-background/50 border border-white/5">
                                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[9px] font-black text-primary flex-shrink-0">
                                  {mIdx + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-bold truncate">{member.name}</p>
                                  <p className="text-[9px] text-muted-foreground truncate">{member.email}</p>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <p className="text-[9px] text-muted-foreground">{member.department || 'N/A'}</p>
                                  <p className="text-[9px] text-muted-foreground">{member.collegeName || 'N/A'}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminStudentExport;
