import AdminLayout from "@/components/AdminLayout";
 import { useAllUsers, useDeleteUser } from "@/hooks/useAdmin";
import { useEvents } from "@/hooks/useEvents";
import { useAuth } from "@/hooks/useAuth";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
 import { Badge } from "@/components/ui/badge";
 import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
 import { 
   Dialog, 
   DialogContent, 
   DialogHeader, 
   DialogTitle, 
   DialogDescription,
   DialogFooter,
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
 import { Button } from "@/components/ui/button";
 import { Label } from "@/components/ui/label";
 import { Checkbox } from "@/components/ui/checkbox";
 import { apiRequest, User } from "@/lib/api";
 import { toast } from "sonner";
 import { useQueryClient } from "@tanstack/react-query";
 import { useState, useMemo } from "react";
    import { Settings2, Trash2, Key, Search, Users, UserCheck, UserX, X, CreditCard, Clock, BadgeCheck } from "lucide-react";
 import { Input } from "@/components/ui/input";
 
 const AdminUsers = () => {
   const { data: users, isLoading } = useAllUsers();
   const { data: eventsData } = useEvents();
   const events = eventsData?.events || [];
   const { user: currentUser } = useAuth();
   const deleteUserMutation = useDeleteUser();
   const queryClient = useQueryClient();
   const [selectedUser, setSelectedUser] = useState<User | null>(null);
   const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
   const [isResetModalOpen, setIsResetModalOpen] = useState(false);
   const [newPassword, setNewPassword] = useState("");
   const [tempAssignedIds, setTempAssignedIds] = useState<string[]>([]);

   // ── Filter state ──────────────────────────────────────────────
   const [search, setSearch] = useState("");
   const [roleFilter, setRoleFilter] = useState<string>("all");
   const [regFilter, setRegFilter] = useState<"all" | "registered" | "not_registered">("all");
   const [payFilter, setPayFilter] = useState<"all" | "paid" | "pending" | "unpaid">("all");

   const allUsers = useMemo(() => (users as User[]) ?? [], [users]);

   const filteredUsers = useMemo(() => {
     const q = search.trim().toLowerCase();
     return allUsers.filter((u) => {
       // Search: name, email, college, department, phone
       if (q) {
         const haystack = [u.name, u.email, u.collegeName, u.department, u.phoneNumber]
           .filter(Boolean)
           .join(" ")
           .toLowerCase();
         if (!haystack.includes(q)) return false;
       }
       // Role filter
       if (roleFilter !== "all" && u.role !== roleFilter) return false;
       // Registration filter
       const count = u.registrationCount ?? 0;
       if (regFilter === "registered" && count === 0) return false;
       if (regFilter === "not_registered" && count > 0) return false;
       // Payment filter
       const paid    = u.paidCount    ?? 0;
       const pending = u.pendingCount ?? 0;
       if (payFilter === "paid"    && paid === 0)                        return false;
       if (payFilter === "pending" && pending === 0)                     return false;
       if (payFilter === "unpaid"  && (paid > 0 || pending > 0 || count === 0)) return false;
       return true;
     });
   }, [allUsers, search, roleFilter, regFilter, payFilter]);

   // Count badges for quick insight
   const registeredCount    = allUsers.filter(u => (u.registrationCount ?? 0) > 0).length;
   const notRegisteredCount = allUsers.filter(u => (u.registrationCount ?? 0) === 0).length;
   const paidUsersCount     = allUsers.filter(u => (u.paidCount ?? 0) > 0).length;
   const pendingUsersCount  = allUsers.filter(u => (u.pendingCount ?? 0) > 0).length;
   const unpaidUsersCount   = allUsers.filter(u =>
     (u.registrationCount ?? 0) > 0 && (u.paidCount ?? 0) === 0 && (u.pendingCount ?? 0) === 0
   ).length;
 
   const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await apiRequest("/admin/users/role", {
        method: "PATCH",
        body: JSON.stringify({ userId, role: newRole })
      });
      toast.success("User role updated");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (err) {
      const error = err as Error;
      toast.error(error.message || "Failed to update role");
    }
  };
 
   const openAssignModal = (user: User) => {
     setSelectedUser(user);
     setTempAssignedIds(user.AssignedEvents?.map(e => e.id) || []);
     setIsAssignModalOpen(true);
   };

   const openResetModal = (user: User) => {
    setSelectedUser(user);
    setNewPassword("");
    setIsResetModalOpen(true);
  };

  const handleResetPassword = async () => {
    if (!selectedUser || !newPassword) return;
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    try {
      await apiRequest("/admin/users/reset-password", {
        method: "POST",
        body: JSON.stringify({ userId: selectedUser.id, newPassword })
      });
      toast.success(`Password reset for ${selectedUser.name}`);
      setIsResetModalOpen(false);
    } catch (err) {
      const error = err as Error;
      toast.error(error.message || "Failed to reset password");
    }
  };
 
   const handleAssignEvents = async () => {
     if (!selectedUser) return;
     try {
       await apiRequest("/admin/events/assign-admin", {
         method: "POST",
         body: JSON.stringify({ userId: selectedUser.id, eventIds: tempAssignedIds })
       });
       toast.success("Events assigned successfully");
       setIsAssignModalOpen(false);
       queryClient.invalidateQueries({ queryKey: ["users"] });
     } catch (err) {
       const error = err as Error;
       toast.error(error.message || "Failed to assign events");
     }
   };
 
   const toggleEvent = (eventId: string) => {
     setTempAssignedIds(prev => 
       prev.includes(eventId) 
         ? prev.filter(id => id !== eventId) 
         : [...prev, eventId]
     );
   };
 
   return (
     <AdminLayout>
       <div className="mb-6">
         <h1 className="text-2xl font-bold">User Management</h1>
         <p className="text-muted-foreground">Manage roles and permissions for all users.</p>
       </div>

       {/* ── Filter bar ── */}
       <div className="flex flex-col sm:flex-row gap-3 mb-5 flex-wrap">
         {/* Search */}
         <div className="relative flex-1 min-w-[200px]">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
           <Input
             placeholder="Search name, email, college…"
             value={search}
             onChange={(e) => setSearch(e.target.value)}
             className="pl-9 h-9"
           />
           {search && (
             <button
               onClick={() => setSearch("")}
               className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
             >
               <X className="h-3.5 w-3.5" />
             </button>
           )}
         </div>

         {/* Role filter */}
         <Select value={roleFilter} onValueChange={setRoleFilter}>
           <SelectTrigger className="h-9 w-40">
             <SelectValue placeholder="All Roles" />
           </SelectTrigger>
           <SelectContent>
             <SelectItem value="all">All Roles</SelectItem>
             <SelectItem value="student">Student</SelectItem>
             <SelectItem value="coordinator">Coordinator</SelectItem>
             <SelectItem value="event_admin">Event Admin</SelectItem>
             <SelectItem value="super_admin">Super Admin</SelectItem>
             <SelectItem value="accounts">Accounts</SelectItem>
             <SelectItem value="developer">Developer</SelectItem>
           </SelectContent>
         </Select>

         {/* Registration filter */}
         <div className="flex rounded-md border border-border overflow-hidden h-9">
           <button
             onClick={() => setRegFilter("all")}
             className={`flex items-center gap-1.5 px-3 text-xs font-medium transition-colors
               ${regFilter === "all"
                 ? "bg-primary text-primary-foreground"
                 : "bg-background text-muted-foreground hover:bg-muted"}`}
           >
             <Users className="h-3.5 w-3.5" />
             All
             <span className="ml-0.5 opacity-70">({allUsers.length})</span>
           </button>
           <button
             onClick={() => setRegFilter("registered")}
             className={`flex items-center gap-1.5 px-3 text-xs font-medium border-l border-border transition-colors
               ${regFilter === "registered"
                 ? "bg-emerald-600 text-white"
                 : "bg-background text-muted-foreground hover:bg-muted"}`}
           >
             <UserCheck className="h-3.5 w-3.5" />
             Registered
             <span className="ml-0.5 opacity-70">({registeredCount})</span>
           </button>
           <button
             onClick={() => setRegFilter("not_registered")}
             className={`flex items-center gap-1.5 px-3 text-xs font-medium border-l border-border transition-colors
               ${regFilter === "not_registered"
                 ? "bg-destructive text-destructive-foreground"
                 : "bg-background text-muted-foreground hover:bg-muted"}`}
           >
             <UserX className="h-3.5 w-3.5" />
             Not Registered
             <span className="ml-0.5 opacity-70">({notRegisteredCount})</span>
           </button>
         </div>

         {/* Payment filter */}
         <div className="flex rounded-md border border-border overflow-hidden h-9">
           <button
             onClick={() => setPayFilter("all")}
             className={`flex items-center gap-1.5 px-3 text-xs font-medium transition-colors
               ${payFilter === "all"
                 ? "bg-primary text-primary-foreground"
                 : "bg-background text-muted-foreground hover:bg-muted"}`}
           >
             <CreditCard className="h-3.5 w-3.5" />
             All Payments
           </button>
           <button
             onClick={() => setPayFilter("paid")}
             className={`flex items-center gap-1.5 px-3 text-xs font-medium border-l border-border transition-colors
               ${payFilter === "paid"
                 ? "bg-emerald-600 text-white"
                 : "bg-background text-muted-foreground hover:bg-muted"}`}
           >
             <BadgeCheck className="h-3.5 w-3.5" />
             Paid
             <span className="ml-0.5 opacity-70">({paidUsersCount})</span>
           </button>
           <button
             onClick={() => setPayFilter("pending")}
             className={`flex items-center gap-1.5 px-3 text-xs font-medium border-l border-border transition-colors
               ${payFilter === "pending"
                 ? "bg-amber-500 text-white"
                 : "bg-background text-muted-foreground hover:bg-muted"}`}
           >
             <Clock className="h-3.5 w-3.5" />
             Pending
             <span className="ml-0.5 opacity-70">({pendingUsersCount})</span>
           </button>
           <button
             onClick={() => setPayFilter("unpaid")}
             className={`flex items-center gap-1.5 px-3 text-xs font-medium border-l border-border transition-colors
               ${payFilter === "unpaid"
                 ? "bg-destructive text-destructive-foreground"
                 : "bg-background text-muted-foreground hover:bg-muted"}`}
           >
             <UserX className="h-3.5 w-3.5" />
             Not Paid
             <span className="ml-0.5 opacity-70">({unpaidUsersCount})</span>
           </button>
         </div>
       </div>

       {/* Result count */}
       {(search || roleFilter !== "all" || regFilter !== "all" || payFilter !== "all") && (
         <p className="text-xs text-muted-foreground mb-3">
           Showing <strong>{filteredUsers.length}</strong> of {allUsers.length} users
           {regFilter === "not_registered" && (
             <span className="ml-1 text-destructive font-medium">— not registered for any event</span>
           )}
           {payFilter === "unpaid" && (
             <span className="ml-1 text-destructive font-medium">— registered but payment not completed</span>
           )}
           {payFilter === "pending" && (
             <span className="ml-1 text-amber-500 font-medium">— payment pending verification</span>
           )}
         </p>
       )}

       <div className="bg-background rounded-lg border">
         <Table>
           <TableHeader>
             <TableRow>
               <TableHead>Name</TableHead>
               <TableHead>Email</TableHead>
               <TableHead>Academic Info</TableHead>
               <TableHead>Role</TableHead>
               <TableHead>Events &amp; Payment</TableHead>
               <TableHead>Assigned Events</TableHead>
               <TableHead className="text-right">Actions</TableHead>
             </TableRow>
           </TableHeader>
           <TableBody>
             {isLoading ? (
               <TableRow><TableCell colSpan={7} className="text-center py-8">Loading users...</TableCell></TableRow>
             ) : filteredUsers.length === 0 ? (
               <TableRow>
                 <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                   No users match the current filters.
                 </TableCell>
               </TableRow>
             ) : (
               filteredUsers.map((user) => (
                 <TableRow key={user.id}>
                   <TableCell className="font-medium">{user.name}</TableCell>
                   <TableCell>{user.email}</TableCell>
                   <TableCell>
                     <div className="text-sm font-medium">{user.collegeName || "Unspecified College"}</div>
                     <div className="text-xs text-muted-foreground">
                       {user.department}
                       {(user.degree || user.year) && (
                         <span className="ml-1 text-muted-foreground/80">
                           • {user.degree} {user.year && `(${user.year})`}
                         </span>
                       )}
                     </div>
                     {user.phoneNumber && (
                       <div className="text-xs text-primary mt-0.5">{user.phoneNumber}</div>
                     )}
                   </TableCell>
                   <TableCell>
                     <Badge variant={
                       user.role === 'super_admin' ? 'default' : 
                       user.role === 'event_admin' ? 'secondary' : 
                       user.role === 'coordinator' ? 'outline' :
                       user.role === 'developer' ? 'outline' :
                       user.role === 'accounts' ? 'outline' : 'outline'
                     } className={
                       user.role === 'accounts' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 
                       user.role === 'coordinator' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' : 
                       user.role === 'developer' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20 font-mono' : ''
                     }>
                       {user.role}
                     </Badge>
                   </TableCell>
                   {/* Events & payment summary */}
                   <TableCell>
                     {(user.registrationCount ?? 0) === 0 ? (
                       <Badge variant="outline" className="text-muted-foreground/60 border-dashed text-[10px]">
                         No registrations
                       </Badge>
                     ) : (
                       <div className="flex flex-col gap-1">
                         {/* Total count */}
                         <span className="text-xs text-muted-foreground">
                           {user.registrationCount} event{user.registrationCount === 1 ? "" : "s"}
                         </span>
                         {/* Paid */}
                         {(user.paidCount ?? 0) > 0 && (
                           <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 border text-[10px] py-0 w-fit">
                             ✓ {user.paidCount} paid
                           </Badge>
                         )}
                         {/* Pending */}
                         {(user.pendingCount ?? 0) > 0 && (
                           <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 border text-[10px] py-0 w-fit">
                             ⏳ {user.pendingCount} pending
                           </Badge>
                         )}
                         {/* Unpaid (registered but 0 paid, 0 pending) */}
                         {(user.paidCount ?? 0) === 0 && (user.pendingCount ?? 0) === 0 && (
                           <Badge className="bg-destructive/10 text-destructive border-destructive/20 border text-[10px] py-0 w-fit">
                             ✗ not paid
                           </Badge>
                         )}
                       </div>
                     )}
                   </TableCell>
                   <TableCell>
                     {user.role === 'event_admin' || user.role === 'coordinator' ? (
                       <div className="flex flex-wrap gap-1 max-w-[200px]">
                         {user.AssignedEvents && user.AssignedEvents.length > 0 ? (
                           user.AssignedEvents.map(e => (
                             <Badge key={e.id} variant="outline" className="text-[10px] py-0">{e.title}</Badge>
                           ))
                         ) : (
                           <span className="text-xs text-muted-foreground italic">None assigned</span>
                         )}
                         <Button variant="ghost" size="icon" className="h-6 w-6 ml-1" onClick={() => openAssignModal(user)}>
                           <Settings2 className="h-3 w-3" />
                         </Button>
                       </div>
                     ) : (
                       <span className="text-xs text-muted-foreground">-</span>
                     )}
                   </TableCell>
                   <TableCell className="text-right">
                     <div className="flex justify-end gap-2">
                       <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10"
                          onClick={() => openResetModal(user)}
                          title="Reset Password"
                        >
                          <Key className="h-4 w-4" />
                        </Button>

                       <Select defaultValue={user.role} onValueChange={(val) => handleRoleChange(user.id, val)}>
                         <SelectTrigger className="w-32">
                           <SelectValue placeholder="Role" />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="student">Student</SelectItem>
                           <SelectItem value="developer">Developer</SelectItem>
                           <SelectItem value="coordinator">Coordinator</SelectItem>
                           <SelectItem value="event_admin">Event Admin</SelectItem>
                           <SelectItem value="super_admin">Super Admin</SelectItem>
                           <SelectItem value="accounts">Accounts</SelectItem>
                         </SelectContent>
                       </Select>

                       <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                            disabled={currentUser?.id === user.id}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete <strong>{user.name}</strong> ({user.email}) and all their associated data, including registrations, feedback, and team leadership. This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => deleteUserMutation.mutate(user.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete User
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
 
       {/* Assign Events Modal */}
       <Dialog open={isAssignModalOpen} onOpenChange={setIsAssignModalOpen}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>Assign Events</DialogTitle>
             <DialogDescription>
               Select which events <strong>{selectedUser?.name}</strong> can manage.
             </DialogDescription>
           </DialogHeader>
           <div className="py-4 space-y-4 max-h-[400px] overflow-y-auto">
             {events?.map((event) => (
               <div key={event.id} className="flex items-center space-x-3">
                 <Checkbox 
                   id={`event-${event.id}`} 
                   checked={tempAssignedIds.includes(event.id)}
                   onCheckedChange={() => toggleEvent(event.id)}
                 />
                 <Label htmlFor={`event-${event.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                   {event.title}
                 </Label>
               </div>
             ))}
             {!events?.length && <p className="text-sm text-muted-foreground">No events found.</p>}
           </div>
           <DialogFooter>
             <Button variant="outline" onClick={() => setIsAssignModalOpen(false)}>Cancel</Button>
             <Button onClick={handleAssignEvents}>Save Assignments</Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>

       {/* Reset Password Modal */}
       <Dialog open={isResetModalOpen} onOpenChange={setIsResetModalOpen}>
         <DialogContent className="max-w-md">
           <DialogHeader>
             <DialogTitle>Reset Password</DialogTitle>
             <DialogDescription>
               Enter a new password for <strong>{selectedUser?.name}</strong>.
             </DialogDescription>
           </DialogHeader>
           <div className="py-4 space-y-4">
             <div className="space-y-2">
               <Label htmlFor="new-password">New Password</Label>
               <Input 
                 id="new-password" 
                 type="password"
                 placeholder="Min. 6 characters"
                 value={newPassword}
                 onChange={(e) => setNewPassword(e.target.value)}
               />
             </div>
           </div>
           <DialogFooter>
             <Button variant="outline" onClick={() => setIsResetModalOpen(false)}>Cancel</Button>
             <Button onClick={handleResetPassword}>Reset Password</Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>
     </AdminLayout>
   );
 };
 
 export default AdminUsers;
