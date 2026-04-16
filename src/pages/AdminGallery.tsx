import { useState, useEffect } from "react";
import AdminLayout from "@/components/AdminLayout";
import { API_URL, getMediaUrl, apiRequest } from "@/lib/api";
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
import { toast } from "sonner";
import { Trash2, Plus, Upload, Image as ImageIcon, Video, Play, FileVideo } from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface GalleryImage {
  id: string;
  imageUrl: string;
  videoUrl?: string;
  type: 'image' | 'video';
  caption: string;
  category: string;
}

const AdminGallery = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isVideoUploading, setIsVideoUploading] = useState(false);
  const [formData, setFormData] = useState({
    imageUrl: "",
    videoUrl: "",
    type: "image" as "image" | "video",
    caption: "",
    category: "general"
  });

  const fetchImages = async () => {
    try {
      const response = await fetch(`${API_URL}/gallery`);
      if (response.ok) {
        const data = await response.json();
        setImages(data);
      }
    } catch (err) {
      toast.error("Failed to fetch gallery items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isVideo = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isVideo && file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be less than 5MB");
      return;
    }

    if (isVideo && file.size > 50 * 1024 * 1024) {
      toast.error("Video file size must be less than 50MB");
      return;
    }

    const uploadFormData = new FormData();
    uploadFormData.append(isVideo ? 'video' : 'image', file);

    if (isVideo) setIsVideoUploading(true);
    else setIsUploading(true);

    try {
      const endpoint = isVideo ? '/upload/video' : '/upload/image?folder=gallery';
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: uploadFormData
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      if (isVideo) {
        setFormData(prev => ({ ...prev, videoUrl: data.url }));
        toast.success("Video uploaded successfully");
      } else {
        setFormData(prev => ({ ...prev, imageUrl: data.url }));
        toast.success("Image uploaded successfully");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to upload file");
    } finally {
      if (isVideo) setIsVideoUploading(false);
      else setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.type === 'image' && !formData.imageUrl) {
      toast.error("Please provide an image");
      return;
    }
    if (formData.type === 'video' && !formData.videoUrl) {
      toast.error("Please provide a video URL");
      return;
    }

    try {
      await apiRequest('/gallery', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      toast.success(formData.type === 'video' ? "Video added to gallery" : "Image added to gallery");
      setIsModalOpen(false);
      setFormData({ imageUrl: "", videoUrl: "", type: "image", caption: "", category: "general" });
      fetchImages();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add item");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this item?")) return;
    try {
      await apiRequest(`/gallery/${id}`, {
        method: 'DELETE'
      });
      toast.success("Item removed");
      fetchImages();
    } catch (err) {
      toast.error("Failed to delete item");
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold">Manage Gallery</h1>
          <p className="text-muted-foreground">Add or remove images and videos from the home page gallery.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Item
        </Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Preview</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Caption</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">Loading...</TableCell>
              </TableRow>
            ) : images.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">No items in gallery</TableCell>
              </TableRow>
            ) : (
              images.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="relative w-16 h-12 rounded overflow-hidden bg-muted flex items-center justify-center">
                      {item.type === 'video' ? (
                        <>
                          <Video className="w-6 h-6 text-muted-foreground opacity-20 absolute z-0" />
                          {item.imageUrl ? (
                            <img src={getMediaUrl(item.imageUrl)} alt="" className="w-full h-full object-cover z-10" />
                          ) : (
                            <div className="bg-primary/10 w-full h-full flex items-center justify-center z-10">
                              <Play className="w-4 h-4 text-primary fill-primary" />
                            </div>
                          )}
                        </>
                      ) : (
                        <img src={getMediaUrl(item.imageUrl)} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.type === 'video' ? "secondary" : "outline"} className="capitalize">
                      {item.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">{item.caption || "No caption"}</TableCell>
                  <TableCell className="capitalize">{item.category}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDelete(item.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add Gallery Item</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Item Type</Label>
              <Select 
                value={formData.type} 
                onValueChange={(value: 'image' | 'video') => setFormData({...formData, type: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="image">Image</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.type === 'image' ? (
              <div className="space-y-2">
                <Label htmlFor="image">Image Source</Label>
                <div className="flex gap-2">
                  <Input 
                    id="image" 
                    value={formData.imageUrl} 
                    onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} 
                    placeholder="Image URL or Upload →"
                    className="flex-1"
                  />
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      id="gallery-image-upload"
                      onChange={(e) => handleFileUpload(e, false)}
                    />
                    <Label
                      htmlFor="gallery-image-upload"
                      className={`flex items-center gap-2 px-4 py-2 rounded-md border cursor-pointer hover:bg-muted transition-colors ${isUploading ? 'opacity-50' : ''}`}
                    >
                      {isUploading ? "..." : <Upload className="w-4 h-4" />}
                    </Label>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="video">Video Source (YouTube/Direct Link)</Label>
                  <div className="flex gap-2">
                    <Input 
                      id="video" 
                      value={formData.videoUrl} 
                      onChange={(e) => setFormData({...formData, videoUrl: e.target.value})} 
                      placeholder="https://youtube.com/watch?v=... or .mp4"
                      className="flex-1"
                    />
                    <div className="relative">
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        id="gallery-video-upload"
                        onChange={(e) => handleFileUpload(e, true)}
                      />
                      <Label
                        htmlFor="gallery-video-upload"
                        className={`flex items-center gap-2 px-4 py-2 rounded-md border cursor-pointer hover:bg-muted transition-colors ${isVideoUploading ? 'opacity-50' : ''}`}
                      >
                        {isVideoUploading ? "..." : <FileVideo className="w-4 h-4" />}
                      </Label>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="thumbnail">Thumbnail Image (Optional)</Label>
                  <div className="flex gap-2">
                    <Input 
                      id="thumbnail" 
                      value={formData.imageUrl} 
                      onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} 
                      placeholder="Thumbnail URL or Upload →"
                      className="flex-1"
                    />
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="gallery-thumb-upload"
                        onChange={(e) => handleFileUpload(e, false)}
                      />
                      <Label
                        htmlFor="gallery-thumb-upload"
                        className={`flex items-center gap-2 px-4 py-2 rounded-md border cursor-pointer hover:bg-muted transition-colors ${isUploading ? 'opacity-50' : ''}`}
                      >
                        {isUploading ? "..." : <Upload className="w-4 h-4" />}
                      </Label>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="caption">Caption (Optional)</Label>
              <Input 
                id="caption" 
                value={formData.caption} 
                onChange={(e) => setFormData({...formData, caption: e.target.value})} 
                placeholder="Enter a brief description"
              />
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isUploading || isVideoUploading}>Save Item</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminGallery;
