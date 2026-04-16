import AdminLayout from "@/components/AdminLayout";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { apiRequest, API_URL, getMediaUrl } from "@/lib/api";
import { toast } from "sonner";
import { Play, Save, Upload, Loader2, Video, Globe, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const AdminHeroSettings = () => {
  const [heroVideoUrl, setHeroVideoUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await apiRequest<Record<string, string>>("/admin/settings");
      setHeroVideoUrl(data.hero_video_url || "https://res.cloudinary.com/dyd911kmh/video/upload/v1640050182/abstract_background_tech_e8o7zq.mp4");
    } catch (err) {
      toast.error("Failed to fetch settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 20MB for video)
    if (file.size > 20 * 1024 * 1024) {
      toast.error("Video file must be less than 20MB");
      return;
    }

    const uploadFormData = new FormData();
    uploadFormData.append("video", file);

    setIsUploading(true);
    try {
      const response = await fetch(`${API_URL}/upload/video`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`
        },
        body: uploadFormData,
      });

      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      setHeroVideoUrl(data.url);
      toast.success("Video uploaded successfully");
    } catch (error) {
      toast.error("Failed to upload video");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiRequest("/admin/settings", {
        method: "POST",
        body: JSON.stringify({
          hero_video_url: heroVideoUrl
        }),
      });
      toast.success("Hero settings updated successfully");
    } catch (err) {
      toast.error("Failed to update settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter">
            Hero <span className="text-primary">Settings</span>
          </h1>
          <p className="text-muted-foreground font-medium">Manage the visuals of your landing page.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card className="glass border-white/10 overflow-hidden">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="w-5 h-5 text-primary" />
                  Background Video
                </CardTitle>
                <CardDescription>
                  Configure the video that plays in the hero section background.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert variant="default" className="bg-primary/5 border-primary/20">
                  <Info className="h-4 w-4" />
                  <AlertTitle>Optimization Tip</AlertTitle>
                  <AlertDescription>
                    Use a compressed MP4 video (under 5MB) for faster initial page load.
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Direct URL</Label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="https://example.com/video.mp4" 
                        value={heroVideoUrl}
                        onChange={(e) => setHeroVideoUrl(e.target.value)}
                        className="bg-black/20 border-white/10"
                      />
                      <Button variant="outline" onClick={() => window.open(getMediaUrl(heroVideoUrl), '_blank')} disabled={!heroVideoUrl}>
                        <Globe className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="relative flex flex-col items-center justify-center p-8 border-2 border-dashed border-white/10 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
                    <input 
                      type="file" 
                      accept="video/*" 
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                      onChange={handleVideoUpload}
                      disabled={isUploading}
                    />
                    <Upload className={`w-10 h-10 mb-4 text-muted-foreground group-hover:text-primary transition-colors ${isUploading ? 'animate-bounce' : ''}`} />
                    <p className="text-sm font-bold text-center">
                      {isUploading ? "Uploading..." : "Click to upload a new video"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">MP4, WebM (Max 20MB)</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-white/5 pt-6">
                <Button 
                  onClick={handleSave} 
                  disabled={isSaving}
                  className="w-full md:w-auto font-bold uppercase tracking-widest gap-2"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </Button>
              </CardFooter>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="glass border-white/10 overflow-hidden h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="w-5 h-5 text-primary" />
                  Live Preview
                </CardTitle>
                <CardDescription>
                  How it looks on your home page with current settings.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative aspect-video rounded-xl bg-black overflow-hidden border border-white/5 shadow-2xl">
                  {heroVideoUrl ? (
                    <video 
                      key={heroVideoUrl}
                      autoPlay 
                      muted 
                      loop 
                      className="w-full h-full object-cover"
                    >
                      <source src={getMediaUrl(heroVideoUrl)} />
                    </video>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                      No video source
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-8">
                     <div className="text-center space-y-2">
                        <div className="text-xl font-black uppercase italic tracking-tighter text-white/90">
                          KRIVVAS <span className="text-primary text-gradient">'26</span>
                        </div>
                        <div className="w-20 h-1 bg-primary mx-auto rounded-full" />
                        <p className="text-[8px] text-white/40 uppercase tracking-[0.2em]">Background Preview</p>
                     </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminHeroSettings;
