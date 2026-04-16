import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  getCoordinators, 
  createCoordinator, 
  updateCoordinator, 
  deleteCoordinator, 
  API_URL,
  getMediaUrl,
  Coordinator 
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Image as ImageIcon,
  Loader2,
  Mail,
  User,
  Phone,
  Eye,
  EyeOff
} from "lucide-react";
import { toast } from "sonner";

const AdminCoordinators = () => {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCoordinator, setEditingCoordinator] = useState<Coordinator | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    photo: "",
    role: "",
    order: 0,
    showOnHome: false
  });

  const { data: coordinators, isLoading } = useQuery({
    queryKey: ["coordinators"],
    queryFn: getCoordinators
  });

  const createMutation = useMutation({
    mutationFn: createCoordinator,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coordinators"] });
      toast.success("Coordinator added successfully");
      closeDialog();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to add coordinator");
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Coordinator> }) => updateCoordinator(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coordinators"] });
      toast.success("Coordinator updated successfully");
      closeDialog();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update coordinator");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCoordinator,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coordinators"] });
      toast.success("Coordinator deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete coordinator");
    }
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadFormData = new FormData();
    uploadFormData.append("image", file);

    setIsUploading(true);
    try {
      const response = await fetch(`${API_URL}/upload/image`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`
        },
        body: uploadFormData,
      });

      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      setFormData({ ...formData, photo: data.url });
      toast.success("Image uploaded successfully");
    } catch (error) {
      toast.error("Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCoordinator) {
      updateMutation.mutate({ id: editingCoordinator.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const openDialog = (coordinator: Coordinator | null = null) => {
    if (coordinator) {
      setEditingCoordinator(coordinator);
      setFormData({
        name: coordinator.name,
        email: coordinator.email,
        phone: coordinator.phone || "",
        photo: coordinator.photo || "",
        role: coordinator.role || "",
        order: coordinator.order || 0,
        showOnHome: coordinator.showOnHome ?? false
      });
    } else {
      setEditingCoordinator(null);
      setFormData({
        name: "",
        email: "",
        phone: "",
        photo: "",
        role: "",
        order: (coordinators?.length || 0),
        showOnHome: false
      });
    }
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingCoordinator(null);
    setFormData({
      name: "",
      email: "",
      phone: "",
      photo: "",
      role: "",
      order: 0,
      showOnHome: false
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Event Coordinators</h1>
            <p className="text-muted-foreground">Manage the organizing committee seen on the homepage.</p>
          </div>
          <Button onClick={() => openDialog()} className="gap-2">
            <Plus size={18} />
            Add Coordinator
          </Button>
        </div>

        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Photo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Contact Info</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Homepage</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                  </TableCell>
                </TableRow>
              ) : coordinators?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No coordinators found. Add your first one!
                  </TableCell>
                </TableRow>
              ) : (
                coordinators?.map((coordinator: Coordinator) => (
                  <TableRow key={coordinator.id}>
                    <TableCell>
                      <div className="w-12 h-12 rounded-full overflow-hidden border border-border">
                        <img 
                          src={getMediaUrl(coordinator.photo) || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"} 
                          alt={coordinator.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{coordinator.name}</TableCell>
                    <TableCell>{coordinator.role}</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground text-xs">
                          <Mail size={12} />
                          {coordinator.email}
                        </div>
                        {coordinator.phone && (
                          <div className="flex items-center gap-2 text-muted-foreground text-xs">
                            <Phone size={12} />
                            {coordinator.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{coordinator.order}</TableCell>
                    <TableCell>
                      <Button
                        variant={coordinator.showOnHome ? "default" : "outline"}
                        size="sm"
                        className={`gap-1.5 text-xs ${coordinator.showOnHome ? "bg-primary text-primary-foreground hover:bg-primary/90" : "text-muted-foreground"}`}
                        onClick={() => {
                          updateMutation.mutate({
                            id: coordinator.id,
                            data: { showOnHome: !coordinator.showOnHome }
                          });
                        }}
                      >
                        {coordinator.showOnHome ? <Eye size={14} /> : <EyeOff size={14} />}
                        {coordinator.showOnHome ? "Visible" : "Hidden"}
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openDialog(coordinator)}
                        >
                          <Pencil size={18} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            if (window.confirm("Are you sure you want to delete this coordinator?")) {
                              deleteMutation.mutate(coordinator.id);
                            }
                          }}
                        >
                          <Trash2 size={18} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingCoordinator ? "Edit Coordinator" : "Add Coordinator"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="name"
                    className="pl-9"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. John Doe"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="email"
                    type="email"
                    className="pl-9"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. john@sonatech.ac.in"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="phone"
                    className="pl-9"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. +91 9876543210"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role / Designation</Label>
                <Input 
                  id="role"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="e.g. Event Coordinator"
                />
              </div>

              <div className="space-y-2">
                <Label>Photo</Label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg border-2 border-dashed border-border overflow-hidden flex items-center justify-center bg-muted/30">
                    {formData.photo ? (
                      <img src={getMediaUrl(formData.photo)} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="text-muted-foreground" size={24} />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <Input 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="photo-upload"
                    />
                    <Label 
                      htmlFor="photo-upload"
                      className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer w-full"
                    >
                      {isUploading ? <Loader2 className="animate-spin mr-2" size={18} /> : <ImageIcon className="mr-2" size={18} />}
                      {formData.photo ? "Change Photo" : "Upload Photo"}
                    </Label>
                    <p className="text-[10px] text-muted-foreground">Square image recommended (400x400).</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="order">Display Order</Label>
                <Input 
                  id="order"
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                />
                <p className="text-[10px] text-muted-foreground">Lower numbers appear first.</p>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30">
                <input
                  type="checkbox"
                  id="showOnHome"
                  checked={formData.showOnHome}
                  onChange={(e) => setFormData({ ...formData, showOnHome: e.target.checked })}
                  className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
                />
                <Label htmlFor="showOnHome" className="cursor-pointer flex-1">
                  <span className="font-medium">Show on Homepage</span>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Enable to display this coordinator in the homepage "The Team" section.</p>
                </Label>
              </div>

              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="animate-spin mr-2" size={18} />}
                  {editingCoordinator ? "Update" : "Add"} Coordinator
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminCoordinators;
