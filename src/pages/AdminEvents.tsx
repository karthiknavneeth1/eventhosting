import { useState } from "react";
import { useEvents, useCreateEvent, useDeleteEvent, useUpdateEvent } from "@/hooks/useEvents";
import { useAuth } from "@/hooks/useAuth";
import { useEventRegistrations, useUpdateRegistration, useDeleteRegistration } from "@/hooks/useRegistrations";
import { useCoordinators } from "@/hooks/useAdmin";
import AdminLayout from "@/components/AdminLayout";
import { API_URL, getMediaUrl, Event as AppEvent, Registration, Coordinator } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { Plus, Pencil, Trash2, Eye, Download, Upload, Users, CheckCircle, Ban, Image as ImageIcon, X, Sparkles, GripVertical, PlusCircle, Trash } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

const AdminEvents = () => {
  const { user } = useAuth();
  const { data: eventsData, isLoading } = useEvents({ admin: "true" });
  const events = eventsData?.events || [];
  const createMutation = useCreateEvent();
  const updateMutation = useUpdateEvent();
  const deleteMutation = useDeleteEvent();
  const deleteRegMutation = useDeleteRegistration();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedEventForRegs, setSelectedEventForRegs] = useState<{ id: string, title: string } | null>(null);
  const { data: regsData, isLoading: isLoadingRegs } = useEventRegistrations(selectedEventForRegs?.id || "");
  const eventRegistrations = regsData?.registrations || [];
  const { data: coordinatorsList } = useCoordinators() as { data: Coordinator[] };
  const updateRegMutation = useUpdateRegistration();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "solo" as "solo" | "team",
    eventType: "technical",
    venue: "",
    startDate: "",
    endDate: "",
    registrationDeadline: "",
    capacity: 100,
    fees: 0,
    minTeamSize: 1,
    maxTeamSize: 1,
    posterImage: "",
    bannerImage: "",
    rules: [] as string[],
    isActive: true,
    isOnline: false,
    isShowcase: false,
    staffIds: [] as string[]
  });

  const [editingRegistration, setEditingRegistration] = useState<Registration | null>(null);
  const [regFormData, setRegFormData] = useState({
    paymentStatus: "",
    registrationStatus: "",
    name: "",
    phoneNumber: "",
    department: "",
    degree: "",
    year: "",
    collegeName: ""
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: "posterImage" | "bannerImage") => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    const formDataUpload = new FormData();
    formDataUpload.append('image', file);

    setIsUploading(true);
    try {
      const response = await fetch(`${API_URL}/upload/image?folder=events`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: formDataUpload
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      setFormData(prev => ({ ...prev, [target]: data.url }));
      toast.success(`${target === 'posterImage' ? 'Poster' : 'Banner'} uploaded successfully`);
    } catch (err) {
      toast.error("Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingEventId(null);
    setFormData({
      title: "",
      description: "",
      category: "solo",
      eventType: "technical",
      venue: "",
      startDate: "",
      endDate: "",
      registrationDeadline: "",
      capacity: 100,
      fees: 0,
      minTeamSize: 1,
      maxTeamSize: 1,
      posterImage: "",
      bannerImage: "",
      rules: [],
      isActive: true,
      isOnline: false,
      isShowcase: false,
      staffIds: []
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (event: AppEvent) => {
    setEditingEventId(event.id);
    // Format dates for datetime-local input
    const formatDate = (dateStr: string) => {
      if (!dateStr) return "";
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "";

      // Ensure local time is used for the input field
      const tzoffset = (new Date()).getTimezoneOffset() * 60000;
      const localISOTime = (new Date(d.getTime() - tzoffset)).toISOString().slice(0, 16);
      return localISOTime;
    };

    // Parse rules — MySQL JSON columns can arrive as a string on some drivers
    const parseJsonArray = (val: unknown): string[] => {
      if (Array.isArray(val)) return val;
      if (typeof val === "string") {
        try { const parsed = JSON.parse(val); if (Array.isArray(parsed)) return parsed; } catch { /* invalid JSON */ }
      }
      return [];
    };

    setFormData({
      title: event.title,
      description: event.description || "",
      category: event.category,
      eventType: event.eventType,
      venue: event.venue,
      startDate: formatDate(event.startDate),
      endDate: formatDate(event.endDate),
      registrationDeadline: formatDate(event.registrationDeadline),
      capacity: event.capacity || 0,
      fees: event.fees || 0,
      minTeamSize: event.minTeamSize || 1,
      maxTeamSize: event.maxTeamSize || 1,
      posterImage: event.posterImage || "",
      bannerImage: event.bannerImage || "",
      rules: parseJsonArray(event.rules),
      isActive: event.isActive ?? true,
      isOnline: event.isOnline ?? false,
      isShowcase: event.isShowcase ?? false,
      staffIds: event.EventCoordinators?.map(c => c.id) || []
    });
    setIsModalOpen(true);
  };

  const handleToggleStatus = (event: AppEvent) => {
    const newStatus = !event.isActive;
    updateMutation.mutate({
      id: event.id,
      data: { isActive: newStatus }
    }, {
      onSuccess: () => {
        toast.success(`Event ${newStatus ? 'activated' : 'deactivated'} successfully`);
      }
    });
  };

  const handleToggleShowcase = (event: AppEvent) => {
    const newShowcase = !event.isShowcase;
    updateMutation.mutate({
      id: event.id,
      data: { isShowcase: newShowcase }
    }, {
      onSuccess: () => {
        toast.success(`Event ${newShowcase ? 'is now showcased' : 'is no longer showcased'}`);
      }
    });
  };

  const addRule = () => {
    setFormData(prev => ({
      ...prev,
      rules: [...prev.rules, ""]
    }));
  };

  const removeRule = (index: number) => {
    setFormData(prev => ({
      ...prev,
      rules: prev.rules.filter((_, i) => i !== index)
    }));
  };

  const updateRule = (index: number, value: string) => {
    const newRules = [...formData.rules];
    newRules[index] = value;
    setFormData(prev => ({
      ...prev,
      rules: newRules
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Convert dates to proper ISO format before sending to server
    // This prevents timezone shifts between frontend and backend
    const eventData = {
      ...formData,
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : "",
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : "",
      registrationDeadline: formData.registrationDeadline ? new Date(formData.registrationDeadline).toISOString() : "",
      rules: formData.rules.filter(line => line.trim() !== "")
    };

    if (editingEventId) {
      updateMutation.mutate({ id: editingEventId, data: eventData }, {
        onSuccess: () => setIsModalOpen(false)
      });
    } else {
      createMutation.mutate(eventData, {
        onSuccess: () => setIsModalOpen(false)
      });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this event? This will permanently remove all associated registrations! For deactivating, use the status toggle button.")) {
      deleteMutation.mutate(id);
    }
  };

  const handleExport = async (eventId: string, title: string) => {
    try {
      const response = await fetch(`${API_URL}/registrations/export/${eventId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        }
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `registrations_${title.replace(/\s+/g, '_').toLowerCase()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      toast.success("Registrations exported successfully");
    } catch (err) {
      toast.error("Failed to export registrations");
    }
  };

  const handleOpenEditReg = (reg: Registration) => {
    setEditingRegistration(reg);
    setRegFormData({
      paymentStatus: reg.paymentStatus,
      registrationStatus: reg.registrationStatus,
      name: reg.User?.name || "",
      phoneNumber: reg.User?.phoneNumber || "",
      department: reg.User?.department || "",
      degree: reg.User?.degree || "",
      year: reg.User?.year || "",
      collegeName: reg.User?.collegeName || ""
    });
  };

  const handleUpdateReg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRegistration) return;

    updateRegMutation.mutate({
      id: editingRegistration.id,
      data: {
        paymentStatus: regFormData.paymentStatus,
        registrationStatus: regFormData.registrationStatus,
        userData: {
          name: regFormData.name,
          phoneNumber: regFormData.phoneNumber,
          department: regFormData.department,
          degree: regFormData.degree,
          year: regFormData.year,
          collegeName: regFormData.collegeName
        }
      }
    }, {
      onSuccess: () => setEditingRegistration(null)
    });
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold">Manage Events</h1>
          <p className="text-muted-foreground">Create, edit and manage KRIVVAS'26 events.</p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          {(user?.role === 'super_admin' || user?.role === 'developer') && (
            <DialogTrigger asChild>
              <Button className="gap-2" onClick={handleOpenCreate}>
                <Plus className="w-4 h-4" />
                Create Event
              </Button>
            </DialogTrigger>
          )}
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingEventId ? "Edit Event" : "Create New Event"}</DialogTitle>
              <DialogDescription>
                {editingEventId
                  ? "Update the details of your event below."
                  : "Fill in the details to create a new event for the hub."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Event Title</Label>
                  <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter a compelling description for the event..."
                    className="min-h-[100px]"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select onValueChange={(v: "solo" | "team") => setFormData({ ...formData, category: v })} value={formData.category}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solo">Solo</SelectItem>
                      <SelectItem value="team">Team</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eventType">Event Type</Label>
                  <Select onValueChange={(v) => setFormData({ ...formData, eventType: v })} value={formData.eventType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technical">Technical</SelectItem>
                      <SelectItem value="non-tech">Non Tech</SelectItem>
                      <SelectItem value="workshop">Workshop</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="venue">Venue</Label>
                  <Input id="venue" value={formData.venue} onChange={(e) => setFormData({ ...formData, venue: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date & Time</Label>
                  <Input id="startDate" type="datetime-local" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date & Time</Label>
                  <Input id="endDate" type="datetime-local" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deadline">Reg. Deadline</Label>
                  <Input id="deadline" type="datetime-local" value={formData.registrationDeadline} onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input id="capacity" type="number" value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fees">Entry fee Per Head (₹)</Label>
                  <Input id="fees" type="number" value={formData.fees} onChange={(e) => setFormData({ ...formData, fees: parseFloat(e.target.value) || 0 })} required />
                </div>
                <div className="space-y-4 col-span-2 border p-4 rounded-lg bg-muted/10">
                  <h3 className="text-sm font-black uppercase tracking-widest text-primary">Event Media</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Poster Image */}
                    <div className="space-y-2">
                      <Label htmlFor="posterImage" className="text-xs font-bold uppercase text-muted-foreground">List Thumbnail (Poster)</Label>
                      <div className="flex gap-2">
                        <Input
                          id="posterImage"
                          value={formData.posterImage}
                          onChange={(e) => setFormData({ ...formData, posterImage: e.target.value })}
                          placeholder="Image URL"
                          className="flex-1 text-xs"
                        />
                        <div className="relative">
                          <Input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            id="poster-upload"
                            onChange={(e) => handleFileUpload(e, "posterImage")}
                            disabled={isUploading}
                          />
                          <Label
                            htmlFor="poster-upload"
                            className={`flex items-center gap-2 px-3 py-2 rounded-md border cursor-pointer hover:bg-muted transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            <ImageIcon className="w-4 h-4" />
                          </Label>
                        </div>
                      </div>
                      {formData.posterImage && (
                        <div className="mt-2 relative aspect-video w-full rounded-md overflow-hidden border bg-black">
                          <img src={getMediaUrl(formData.posterImage)} alt="Poster Preview" className="h-full w-full object-contain" />
                          <button
                            type="button"
                            className="absolute top-1 right-1 p-1 bg-destructive text-white rounded-full hover:bg-destructive/90"
                            onClick={() => setFormData({ ...formData, posterImage: "" })}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Banner Image */}
                    <div className="space-y-2">
                      <Label htmlFor="bannerImage" className="text-xs font-bold uppercase text-muted-foreground">Details Banner</Label>
                      <div className="flex gap-2">
                        <Input
                          id="bannerImage"
                          value={formData.bannerImage}
                          onChange={(e) => setFormData({ ...formData, bannerImage: e.target.value })}
                          placeholder="Image URL"
                          className="flex-1 text-xs"
                        />
                        <div className="relative">
                          <Input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            id="banner-upload"
                            onChange={(e) => handleFileUpload(e, "bannerImage")}
                            disabled={isUploading}
                          />
                          <Label
                            htmlFor="banner-upload"
                            className={`flex items-center gap-2 px-3 py-2 rounded-md border cursor-pointer hover:bg-muted transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            <ImageIcon className="w-4 h-4" />
                          </Label>
                        </div>
                      </div>
                      {formData.bannerImage && (
                        <div className="mt-2 relative aspect-video w-full rounded-md overflow-hidden border bg-black">
                          <img src={getMediaUrl(formData.bannerImage)} alt="Banner Preview" className="h-full w-full object-contain" />
                          <button
                            type="button"
                            className="absolute top-1 right-1 p-1 bg-destructive text-white rounded-full hover:bg-destructive/90"
                            onClick={() => setFormData({ ...formData, bannerImage: "" })}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {formData.category === "team" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="minTeamSize">Min Team Size</Label>
                      <Input id="minTeamSize" type="number" value={formData.minTeamSize} onChange={(e) => setFormData({ ...formData, minTeamSize: parseInt(e.target.value) || 0 })} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxTeamSize">Max Team Size</Label>
                      <Input id="maxTeamSize" type="number" value={formData.maxTeamSize} onChange={(e) => setFormData({ ...formData, maxTeamSize: parseInt(e.target.value) || 0 })} required />
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold uppercase tracking-wider text-primary">Event Rules</Label>
                    <div className="flex items-center gap-2">
                      <p className="text-[10px] text-muted-foreground uppercase font-medium">Add guidelines one by one</p>
                      {formData.rules.length > 0 && (
                        <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-black">
                          {formData.rules.length}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addRule}
                    className="h-8 gap-1 text-xs"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    Add Rule
                  </Button>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar border rounded-md p-3 bg-muted/10">
                  {formData.rules.length === 0 ? (
                    <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground flex flex-col items-center gap-2">
                      <div className="p-2 bg-muted rounded-full">
                        <PlusCircle className="w-5 h-5" />
                      </div>
                      <p className="text-sm">No rules added yet. Click "Add Rule" to start.</p>
                    </div>
                  ) : (
                    formData.rules.map((rule, index) => (
                      <div key={index} className="flex gap-2 group animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="flex items-center text-muted-foreground/30 group-hover:text-muted-foreground transition-colors cursor-grab active:cursor-grabbing px-1">
                          <GripVertical className="w-4 h-4" />
                        </div>
                        <Input
                          value={rule}
                          onChange={(e) => updateRule(index, e.target.value)}
                          placeholder={`Rule #${index + 1}`}
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeRule(index)}
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash className="w-4 h-4" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold uppercase tracking-wider text-primary">Public Coordinators</Label>
                    <p className="text-[10px] text-muted-foreground uppercase font-medium">Select staff to display on event page</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar border rounded-md p-3 bg-muted/10">
                  {coordinatorsList?.map((coordinator) => (
                    <div key={coordinator.id} className="flex items-center space-x-2 p-2 rounded hover:bg-muted/50 transition-colors">
                      <Checkbox
                        id={`coord-${coordinator.id}`}
                        checked={formData.staffIds.includes(coordinator.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setFormData(prev => ({ ...prev, staffIds: [...prev.staffIds, coordinator.id] }));
                          } else {
                            setFormData(prev => ({ ...prev, staffIds: prev.staffIds.filter(id => id !== coordinator.id) }));
                          }
                        }}
                      />
                      <Label htmlFor={`coord-${coordinator.id}`} className="text-xs font-medium cursor-pointer flex-1">
                        {coordinator.name}
                        <span className="block text-[10px] text-muted-foreground font-normal">{coordinator.role || 'Staff'}</span>
                      </Label>
                    </div>
                  ))}
                  {(!coordinatorsList || coordinatorsList.length === 0) && (
                    <div className="col-span-2 text-center py-4 text-xs text-muted-foreground">
                      No coordinators found. Add them in the Coordinators section first.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2 border p-3 rounded-md bg-blue-500/5 border-blue-500/20">
                <Checkbox
                  id="isOnline"
                  checked={formData.isOnline}
                  onCheckedChange={(checked) => setFormData({ ...formData, isOnline: !!checked })}
                />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="isOnline" className="text-sm font-medium">Online Event</Label>
                  <p className="text-xs text-muted-foreground">This event will be conducted online (Zoom, Meet, etc.)</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 border p-3 rounded-md bg-muted/20">
                <Checkbox
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: !!checked })}
                />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="isActive" className="text-sm font-medium">Event is Active</Label>
                  <p className="text-xs text-muted-foreground">Inactive events are hidden from the public events list.</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 border p-3 rounded-md bg-primary/5 border-primary/20">
                <Checkbox
                  id="isShowcase"
                  checked={formData.isShowcase}
                  onCheckedChange={(checked) => setFormData({ ...formData, isShowcase: !!checked })}
                />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="isShowcase" className="text-sm font-medium">Showcase Event</Label>
                  <p className="text-xs text-muted-foreground">Showcase events are featured prominently at the top of the events page.</p>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingEventId
                    ? (updateMutation.isPending ? "Updating..." : "Update Event")
                    : (createMutation.isPending ? "Creating..." : "Create Event")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={!!selectedEventForRegs} onOpenChange={(open) => !open && setSelectedEventForRegs(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Registrations: {selectedEventForRegs?.title}</DialogTitle>
            <DialogDescription>
              List of all students registered for this event.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {isLoadingRegs ? (
              <div className="text-center py-8">Loading registrations...</div>
            ) : !eventRegistrations || eventRegistrations.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No registrations yet for this event.</div>
            ) : (
              <div className="responsive-table-container">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[100px]">Ticket ID</TableHead>
                      <TableHead className="min-w-[150px]">Student Name</TableHead>
                      <TableHead className="min-w-[120px]">Contact</TableHead>
                      <TableHead className="min-w-[200px]">College / Academic Info</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Attendance</TableHead>
                      <TableHead className="text-right min-w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {eventRegistrations.map((reg: Registration) => (
                      <TableRow key={reg.id}>
                        <TableCell>
                          <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-bold uppercase">
                            {reg.ticketId}
                          </code>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{reg.User?.name}</div>
                          {reg.Team && <div className="text-xs font-semibold text-primary mt-1">Team: {reg.Team.teamName}</div>}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{reg.User?.email}</div>
                          <div className="text-xs text-muted-foreground font-medium">{reg.User?.phoneNumber || 'No phone'}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm font-medium">{reg.User?.collegeName || "Unspecified College"}</div>
                          <div className="text-xs text-muted-foreground">
                            {reg.User?.department}
                            {(reg.User?.degree || reg.User?.year) && (
                              <span className="ml-1 text-muted-foreground/80">
                                • {reg.User?.degree} {reg.User?.year && `(${reg.User?.year})`}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="capitalize">{reg.registrationType}</TableCell>
                        <TableCell>
                          <Badge variant={reg.paymentStatus === 'completed' ? 'secondary' : 'destructive'}>
                            {reg.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={reg.registrationStatus === 'checked_in' ? 'default' : 'outline'}>
                            {reg.registrationStatus === 'checked_in' ? 'Present' : 'Absent'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenEditReg(reg)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="hover:text-destructive hover:bg-destructive/10">
                                <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Registration?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete the registration for <strong>{reg.User?.name}</strong>?
                                  The data will be archived, but they will be removed from this event.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteRegMutation.mutate(reg.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedEventForRegs(null)}>Close</Button>
            {selectedEventForRegs && (
              <Button onClick={() => handleExport(selectedEventForRegs.id, selectedEventForRegs.title)}>
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Registration Edit Dialog */}
      <Dialog open={!!editingRegistration} onOpenChange={(open) => !open && setEditingRegistration(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Registration Details</DialogTitle>
            <DialogDescription>
              Update student information and status manually.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateReg} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reg-name">Student Name</Label>
                <Input
                  id="reg-name"
                  value={regFormData.name}
                  onChange={(e) => setRegFormData({ ...regFormData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-phone">Phone Number</Label>
                <Input
                  id="reg-phone"
                  value={regFormData.phoneNumber}
                  onChange={(e) => setRegFormData({ ...regFormData, phoneNumber: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reg-college">College Name</Label>
                <Input
                  id="reg-college"
                  value={regFormData.collegeName}
                  onChange={(e) => setRegFormData({ ...regFormData, collegeName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-dept">Department</Label>
                <Input
                  id="reg-dept"
                  value={regFormData.department}
                  onChange={(e) => setRegFormData({ ...regFormData, department: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reg-degree">Degree</Label>
                <Input
                  id="reg-degree"
                  value={regFormData.degree}
                  onChange={(e) => setRegFormData({ ...regFormData, degree: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-year">Year</Label>
                <Input
                  id="reg-year"
                  value={regFormData.year}
                  onChange={(e) => setRegFormData({ ...regFormData, year: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Payment Status</Label>
                <Select
                  value={regFormData.paymentStatus}
                  onValueChange={(v) => setRegFormData({ ...regFormData, paymentStatus: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Attendance</Label>
                <Select
                  value={regFormData.registrationStatus}
                  onValueChange={(v) => setRegFormData({ ...regFormData, registrationStatus: v })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="registered">Registered (Absent)</SelectItem>
                    <SelectItem value="checked_in">Checked In (Present)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingRegistration(null)}>Cancel</Button>
              <Button type="submit" disabled={updateRegMutation.isPending}>
                {updateRegMutation.isPending ? "Updating..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="responsive-table-container bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[150px]">Event Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="min-w-[100px]">Date</TableHead>
              <TableHead className="min-w-[120px]">Venue</TableHead>
              <TableHead className="min-w-[100px]">Regs / Cap</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right min-w-[200px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading events...</TableCell></TableRow>
            ) : !Array.isArray(events) || events.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No events found.</TableCell></TableRow>
            ) : (
              events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="font-medium">{event.title}</TableCell>
                  <TableCell className="capitalize">{event.category}</TableCell>
                  <TableCell>{new Date(event.startDate).toLocaleDateString()}</TableCell>
                  <TableCell>{event.venue}</TableCell>
                  <TableCell>{event.currentRegistrations} / {event.capacity}</TableCell>
                  <TableCell>
                    <Badge variant={event.isActive ? "secondary" : "destructive"}>
                      {event.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {(user?.role === 'super_admin' || user?.role === 'developer') && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className={event.isActive ? "text-amber-500 hover:text-amber-600 hover:bg-amber-50" : "text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50"}
                        title={event.isActive ? "Deactivate Event" : "Activate Event"}
                        onClick={() => handleToggleStatus(event)}
                      >
                        {event.isActive ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                      </Button>
                    )}
                    {(user?.role === 'super_admin' || user?.role === 'developer') && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className={event.isShowcase ? "text-yellow-500 hover:text-yellow-600 hover:bg-yellow-50" : "text-slate-400 hover:text-slate-500 hover:bg-slate-50"}
                        title={event.isShowcase ? "Remove from Showcase" : "Mark as Showcase"}
                        onClick={() => handleToggleShowcase(event)}
                      >
                        <Sparkles className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      title="View Registrations"
                      onClick={() => setSelectedEventForRegs({ id: event.id, title: event.title })}
                    >
                      <Users className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Export Registrations"
                      onClick={() => handleExport(event.id, event.title)}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" title="View Details" onClick={() => window.open(`/krivvas26/events/${event.id}`, '_blank')}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    {(user?.role === 'super_admin' || user?.role === 'developer') && (
                      <Button variant="ghost" size="icon" title="Edit" onClick={() => handleOpenEdit(event)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                    )}
                    {(user?.role === 'super_admin' || user?.role === 'developer') && (
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(event.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
};

export default AdminEvents;
