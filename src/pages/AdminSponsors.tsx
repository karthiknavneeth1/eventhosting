import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSponsors,
  createSponsor,
  updateSponsor,
  deleteSponsor,
  API_URL,
  getMediaUrl,
  Sponsor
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
  DialogFooter
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Pencil,
  Trash2,
  Image as ImageIcon,
  Loader2,
  ExternalLink,
  Eye,
  EyeOff,
  Handshake
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

const TIER_CONFIG: Record<string, { label: string; color: string }> = {
  title: { label: "Title Sponsor", color: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30" },
  gold: { label: "Gold", color: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
  silver: { label: "Silver", color: "bg-slate-300/15 text-slate-300 border-slate-400/30" },
  bronze: { label: "Bronze", color: "bg-orange-700/15 text-orange-400 border-orange-700/30" },
};

const AdminSponsors = () => {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSponsor, setEditingSponsor] = useState<Sponsor | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    logo: "",
    tier: "bronze" as Sponsor["tier"],
    website: "",
    order: 0,
    isActive: true
  });

  const { data: sponsors, isLoading } = useQuery({
    queryKey: ["sponsors"],
    queryFn: getSponsors
  });

  const createMutation = useMutation({
    mutationFn: createSponsor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sponsors"] });
      toast.success("Sponsor added successfully");
      closeDialog();
    },
    onError: (error: Error) => toast.error(error.message || "Failed to add sponsor")
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Sponsor> }) => updateSponsor(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sponsors"] });
      toast.success("Sponsor updated successfully");
      closeDialog();
    },
    onError: (error: Error) => toast.error(error.message || "Failed to update sponsor")
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSponsor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sponsors"] });
      toast.success("Sponsor deleted");
    },
    onError: (error: Error) => toast.error(error.message || "Failed to delete sponsor")
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => updateSponsor(id, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sponsors"] });
    },
    onError: (error: Error) => toast.error(error.message || "Failed to update sponsor")
  });

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadFormData = new FormData();
    uploadFormData.append("image", file);

    setIsUploading(true);
    try {
      const response = await fetch(`${API_URL}/upload/image?folder=settings`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`
        },
        body: uploadFormData,
      });

      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      setFormData({ ...formData, logo: data.url });
      toast.success("Logo uploaded");
    } catch {
      toast.error("Failed to upload logo");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSponsor) {
      updateMutation.mutate({ id: editingSponsor.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const openDialog = (sponsor: Sponsor | null = null) => {
    if (sponsor) {
      setEditingSponsor(sponsor);
      setFormData({
        name: sponsor.name,
        logo: sponsor.logo || "",
        tier: sponsor.tier,
        website: sponsor.website || "",
        order: sponsor.order || 0,
        isActive: sponsor.isActive
      });
    } else {
      setEditingSponsor(null);
      setFormData({
        name: "",
        logo: "",
        tier: "bronze",
        website: "",
        order: sponsors?.length || 0,
        isActive: true
      });
    }
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingSponsor(null);
    setFormData({ name: "", logo: "", tier: "bronze", website: "", order: 0, isActive: true });
  };

  // Group sponsors by tier for the summary
  const tierCounts = sponsors?.reduce((acc, s) => {
    acc[s.tier] = (acc[s.tier] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Handshake className="w-8 h-8 text-primary" />
              Sponsors
            </h1>
            <p className="text-muted-foreground mt-1">Manage event sponsors displayed on the homepage.</p>
          </div>
          <Button onClick={() => openDialog()} className="gap-2">
            <Plus size={18} />
            Add Sponsor
          </Button>
        </div>

        {/* Tier Summary Cards */}
        {sponsors && sponsors.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {(["title", "gold", "silver", "bronze"] as const).map(tier => (
              <div key={tier} className={`p-4 rounded-xl border ${TIER_CONFIG[tier].color} bg-opacity-50`}>
                <p className="text-xs font-bold uppercase tracking-wider opacity-70">{TIER_CONFIG[tier].label}</p>
                <p className="text-2xl font-black mt-1">{tierCounts[tier] || 0}</p>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Logo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>Website</TableHead>
                <TableHead className="w-16">Order</TableHead>
                <TableHead className="w-20">Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ) : !sponsors || sponsors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    No sponsors added yet. Click "Add Sponsor" to get started.
                  </TableCell>
                </TableRow>
              ) : (
                sponsors.map(sponsor => (
                  <TableRow key={sponsor.id} className={!sponsor.isActive ? "opacity-50" : ""}>
                    <TableCell>
                      {sponsor.logo ? (
                        <img
                          src={getMediaUrl(sponsor.logo)}
                          alt={sponsor.name}
                          className="w-10 h-10 rounded-lg object-contain bg-white/5 border border-white/10 p-1"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                          <ImageIcon className="w-4 h-4 text-muted-foreground" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-semibold">{sponsor.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={TIER_CONFIG[sponsor.tier]?.color}>
                        {TIER_CONFIG[sponsor.tier]?.label || sponsor.tier}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {sponsor.website ? (
                        <a
                          href={sponsor.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline inline-flex items-center gap-1 text-sm"
                        >
                          Visit <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">{sponsor.order}</TableCell>
                    <TableCell>
                      <Switch
                        checked={sponsor.isActive}
                        onCheckedChange={(checked) =>
                          toggleActiveMutation.mutate({ id: sponsor.id, isActive: checked })
                        }
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openDialog(sponsor)}
                          className="h-8 w-8"
                        >
                          <Pencil size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            if (confirm(`Delete sponsor "${sponsor.name}"?`)) {
                              deleteMutation.mutate(sponsor.id);
                            }
                          }}
                          className="h-8 w-8 text-destructive hover:text-destructive"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingSponsor ? "Edit Sponsor" : "Add Sponsor"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 py-2">
            {/* Logo Upload */}
            <div className="space-y-2">
              <Label>Logo</Label>
              <div className="flex items-center gap-4">
                {formData.logo ? (
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-white/10 bg-white/5 p-2">
                    <img
                      src={getMediaUrl(formData.logo)}
                      alt="Logo preview"
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, logo: "" })}
                      className="absolute top-1 right-1 p-0.5 bg-black/60 rounded-full text-white hover:bg-black transition-colors"
                    >
                      <Trash2 size={10} />
                    </button>
                  </div>
                ) : (
                  <Label
                    htmlFor="sponsor_logo"
                    className="flex flex-col items-center justify-center w-20 h-20 border-2 border-dashed border-white/10 rounded-xl hover:bg-white/5 cursor-pointer transition-colors"
                  >
                    {isUploading ? (
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    ) : (
                      <>
                        <ImageIcon className="w-5 h-5 text-muted-foreground mb-1" />
                        <span className="text-[8px] text-muted-foreground uppercase font-bold tracking-wider">Upload</span>
                      </>
                    )}
                    <input
                      id="sponsor_logo"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoUpload}
                      disabled={isUploading}
                    />
                  </Label>
                )}
                <p className="text-[10px] text-muted-foreground max-w-[180px]">
                  Use a transparent PNG logo for best results across light & dark backgrounds.
                </p>
              </div>
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="sponsor_name">Sponsor Name *</Label>
              <Input
                id="sponsor_name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Tech Corp India"
                required
              />
            </div>

            {/* Tier & Order */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Sponsorship Tier</Label>
                <Select
                  value={formData.tier}
                  onValueChange={(value) => setFormData({ ...formData, tier: value as Sponsor["tier"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="title">🏆 Title Sponsor</SelectItem>
                    <SelectItem value="gold">🥇 Gold</SelectItem>
                    <SelectItem value="silver">🥈 Silver</SelectItem>
                    <SelectItem value="bronze">🥉 Bronze</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sponsor_order">Display Order</Label>
                <Input
                  id="sponsor_order"
                  type="number"
                  min={0}
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            {/* Website */}
            <div className="space-y-2">
              <Label htmlFor="sponsor_website">Website (Optional)</Label>
              <Input
                id="sponsor_website"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                placeholder="https://..."
              />
            </div>

            {/* Active Toggle */}
            <div className="flex items-center justify-between border p-3 rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="sponsor_active">Show on Homepage</Label>
                <p className="text-[10px] text-muted-foreground">Only active sponsors appear on the website.</p>
              </div>
              <Switch
                id="sponsor_active"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {(createMutation.isPending || updateMutation.isPending) ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                {editingSponsor ? "Update Sponsor" : "Add Sponsor"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminSponsors;
