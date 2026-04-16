import AdminLayout from "@/components/AdminLayout";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { apiRequest, API_URL, getMediaUrl } from "@/lib/api";
import { toast } from "sonner";
import { X, Shield, CreditCard, Save, Settings, Mail, Users, Landmark, Bell, Image as ImageIcon, Loader2, Star, Award, Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    RAZORPAY_KEY_ID: "",
    RAZORPAY_KEY_SECRET: "",
    maintenance_mode: "false",
    maintenance_message: "We're currently performing some scheduled maintenance to improve your experience. We'll be back online shortly!",
    BREVO_API_KEY: "",
    BREVO_SENDER_EMAIL: "",
    BREVO_SENDER_NAME: "KRIVVAS 26 Event Hub",
    MAX_TOTAL_EVENTS: "2",
    payment_method_online: "true",
    payment_method_offline: "false",
    offline_upi_id: "",
    offline_qr_url: "",
    offline_bank_details: "",
    home_notification_enabled: "false",
    home_notification_title: "Important Update",
    home_notification_message: "",
    home_notification_type: "info",
    home_notification_link: "",
    home_notification_image: "",
    feedback_enabled: "true",
    chief_guest_enabled: "false",
    chief_guest_name: "",
    chief_guest_designation: "",
    chief_guest_description: "",
    chief_guest_photo: "",
    chief_guest_event_date: "",
    guest2_name: "",
    guest2_designation: "",
    guest2_description: "",
    guest2_photo: "",
    guest2_role: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingChiefGuest, setIsUploadingChiefGuest] = useState(false);
  const [isUploadingGuest2, setIsUploadingGuest2] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleNotificationImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadFormData = new FormData();
    uploadFormData.append("image", file);

    setIsUploading(true);
    try {
      const response = await fetch(`${API_URL}/upload/image?folder=settings`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`
        },
        body: uploadFormData,
      });

      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      setSettings({ ...settings, home_notification_image: data.url });
      toast.success("Notification image uploaded");
    } catch (error) {
      toast.error("Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleChiefGuestPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadFormData = new FormData();
    uploadFormData.append("image", file);

    setIsUploadingChiefGuest(true);
    try {
      const response = await fetch(`${API_URL}/upload/image?folder=settings`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`
        },
        body: uploadFormData,
      });

      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      setSettings({ ...settings, chief_guest_photo: data.url });
      toast.success("Chief guest photo uploaded");
    } catch (error) {
      toast.error("Failed to upload photo");
    } finally {
      setIsUploadingChiefGuest(false);
    }
  };

  const handleGuest2PhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploadFormData = new FormData();
    uploadFormData.append("image", file);
    setIsUploadingGuest2(true);
    try {
      const response = await fetch(`${API_URL}/upload/image?folder=settings`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${localStorage.getItem("auth_token")}` },
        body: uploadFormData,
      });
      if (!response.ok) throw new Error("Upload failed");
      const data = await response.json();
      setSettings({ ...settings, guest2_photo: data.url });
      toast.success("Guest 2 photo uploaded");
    } catch (error) {
      toast.error("Failed to upload photo");
    } finally {
      setIsUploadingGuest2(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const data = await apiRequest<Record<string, string>>("/admin/settings");
      setSettings((prev) => ({
        ...prev,
        ...data,
        // Ensure defaults if keys are missing from backend
        payment_method_online: data.payment_method_online ?? "true",
        payment_method_offline: data.payment_method_offline ?? "false",
        feedback_enabled: data.feedback_enabled ?? "true",
      }));
    } catch (err) {
      toast.error("Failed to fetch settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await apiRequest("/admin/settings", {
        method: "POST",
        body: JSON.stringify(settings),
      });
      toast.success("Settings saved successfully");
    } catch (err) {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <AdminLayout><div className="flex justify-center p-8">Loading settings...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Admin Settings</h1>
        <p className="text-muted-foreground">Manage application configuration and payment credentials.</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              Home Screen Notification
            </CardTitle>
            <CardDescription>
              Display an important announcement or popup on the landing page for all users.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="notification-enabled">Notification Active</Label>
                <p className="text-xs text-muted-foreground">
                  Toggle to show or hide the notification popup on the home screen.
                </p>
              </div>
              <Switch 
                id="notification-enabled" 
                checked={settings.home_notification_enabled === "true"}
                onCheckedChange={(checked) => setSettings({...settings, home_notification_enabled: checked ? "true" : "false"})}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="notif_title">Popup Title</Label>
                <Input 
                  id="notif_title" 
                  value={settings.home_notification_title} 
                  onChange={(e) => setSettings({...settings, home_notification_title: e.target.value})}
                  placeholder="e.g., Registration Deadline Extended!"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notif_type">Notification Type</Label>
                <Select 
                  value={settings.home_notification_type} 
                  onValueChange={(value) => setSettings({...settings, home_notification_type: value})}
                >
                  <SelectTrigger id="notif_type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">Information (Blue)</SelectItem>
                    <SelectItem value="warning">Warning (Yellow)</SelectItem>
                    <SelectItem value="success">Success (Green)</SelectItem>
                    <SelectItem value="urgent">Urgent (Red)</SelectItem>
                  </SelectContent>
                </Select>
</div>
</div>

<div className="space-y-2">
              <Label htmlFor="notif_message">Message Content</Label>
              <Textarea 
                id="notif_message" 
                value={settings.home_notification_message} 
                onChange={(e) => setSettings({...settings, home_notification_message: e.target.value})}
                placeholder="Write your announcement here..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="notif_link">Action Link (Optional)</Label>
                <Input 
                  id="notif_link" 
                  value={settings.home_notification_link} 
                  onChange={(e) => setSettings({...settings, home_notification_link: e.target.value})}
                  placeholder="e.g., /register or https://..."
                />
              </div>

              <div className="space-y-2">
                <Label>Notification Image (Recommended)</Label>
                <div className="flex items-center gap-4">
                  {settings.home_notification_image ? (
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-white/10">
                      <img 
                        src={getMediaUrl(settings.home_notification_image)} 
                        className="w-full h-full object-cover" 
                        alt="Notif"
                      />
                      <button 
                        onClick={() => setSettings({...settings, home_notification_image: ""})}
                        className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-black transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1">
                      <Label
                        htmlFor="notif_image"
                        className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-white/10 rounded-xl hover:bg-white/5 cursor-pointer transition-colors"
                      >
                        {isUploading ? (
                          <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        ) : (
                          <>
                            <ImageIcon className="w-6 h-6 text-muted-foreground mb-1" />
                            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Upload Image</span>
                          </>
                        )}
                        <input
                          id="notif_image"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleNotificationImageUpload}
                          disabled={isUploading}
                        />
                      </Label>
                    </div>
                  )}
                  <p className="text-[10px] text-muted-foreground max-w-[150px]">
                    Use a high-quality landscape image for best results in the popup.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-4">
            <Button className="ml-auto" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Notification Settings</>}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Chief Guest Announcement
            </CardTitle>
            <CardDescription>
              Announce the chief guest on the homepage with a dramatic reveal section visible to all visitors.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="chief-guest-enabled">Show on Homepage</Label>
                <p className="text-xs text-muted-foreground">
                  Toggle to display or hide the chief guest section on the landing page.
                </p>
              </div>
              <Switch
                id="chief-guest-enabled"
                checked={settings.chief_guest_enabled === "true"}
                onCheckedChange={(checked) => setSettings({...settings, chief_guest_enabled: checked ? "true" : "false"})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cg_name">Guest Name</Label>
                <Input
                  id="cg_name"
                  value={settings.chief_guest_name}
                  onChange={(e) => setSettings({...settings, chief_guest_name: e.target.value})}
                  placeholder="e.g., Dr. A.P.J. Abdul Kalam"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cg_designation">Designation / Title</Label>
                <Input
                  id="cg_designation"
                  value={settings.chief_guest_designation}
                  onChange={(e) => setSettings({...settings, chief_guest_designation: e.target.value})}
                  placeholder="e.g., Former President of India"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cg_description">About the Guest</Label>
              <Textarea
                id="cg_description"
                value={settings.chief_guest_description}
                onChange={(e) => setSettings({...settings, chief_guest_description: e.target.value})}
                placeholder="A brief description about the chief guest..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="cg_event_date">Event Date & Time</Label>
                <Input
                  id="cg_event_date"
                  value={settings.chief_guest_event_date}
                  onChange={(e) => setSettings({...settings, chief_guest_event_date: e.target.value})}
                  placeholder="e.g., March 20, 2026 at 10:00 AM"
                />
                <p className="text-[10px] text-muted-foreground">Enter as readable text, e.g. "March 20, 2026 at 10:00 AM"</p>
              </div>

              <div className="space-y-2">
                <Label>Guest Photo</Label>
                <div className="flex items-center gap-4">
                  {settings.chief_guest_photo ? (
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-white/10">
                      <img
                        src={getMediaUrl(settings.chief_guest_photo)}
                        className="w-full h-full object-cover"
                        alt="Chief Guest"
                      />
                      <button
                        onClick={() => setSettings({...settings, chief_guest_photo: ""})}
                        className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-black transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1">
                      <Label
                        htmlFor="cg_photo"
                        className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-white/10 rounded-xl hover:bg-white/5 cursor-pointer transition-colors"
                      >
                        {isUploadingChiefGuest ? (
                          <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        ) : (
                          <>
                            <ImageIcon className="w-6 h-6 text-muted-foreground mb-1" />
                            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Upload Photo</span>
                          </>
                        )}
                        <input
                          id="cg_photo"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleChiefGuestPhotoUpload}
                          disabled={isUploadingChiefGuest}
                        />
                      </Label>
                    </div>
                  )}
                  <p className="text-[10px] text-muted-foreground max-w-[150px]">
                    Use a high-quality portrait photo for the best visual impact.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-4">
            <Button className="ml-auto" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Chief Guest Settings</>}
            </Button>
          </CardFooter>
        </Card>

        {/* ── Guest 2 (Actor / Singer / Special Guest) ── */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Special Guest 2
            </CardTitle>
            <CardDescription>
              Add a second honoured guest (e.g., actor, singer) displayed alongside the chief guest.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="g2_name">Guest Name</Label>
                <Input
                  id="g2_name"
                  value={settings.guest2_name}
                  onChange={(e) => setSettings({...settings, guest2_name: e.target.value})}
                  placeholder="e.g., Keerthi Suresh"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="g2_role">Role / Category</Label>
                <Input
                  id="g2_role"
                  value={settings.guest2_role}
                  onChange={(e) => setSettings({...settings, guest2_role: e.target.value})}
                  placeholder="e.g., Actor  |  Super Singer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="g2_designation">Designation / Title</Label>
              <Input
                id="g2_designation"
                value={settings.guest2_designation}
                onChange={(e) => setSettings({...settings, guest2_designation: e.target.value})}
                placeholder="e.g., South Indian Film Actress"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="g2_description">About</Label>
              <Textarea
                id="g2_description"
                value={settings.guest2_description}
                onChange={(e) => setSettings({...settings, guest2_description: e.target.value})}
                placeholder="A brief bio..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Guest Photo</Label>
              <div className="flex items-center gap-4">
                {settings.guest2_photo ? (
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-white/10">
                    <img src={getMediaUrl(settings.guest2_photo)} className="w-full h-full object-cover" alt="Guest 2" />
                    <button
                      onClick={() => setSettings({...settings, guest2_photo: ""})}
                      className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-black transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <div className="flex-1">
                    <Label
                      htmlFor="g2_photo"
                      className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-white/10 rounded-xl hover:bg-white/5 cursor-pointer transition-colors"
                    >
                      {isUploadingGuest2 ? (
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                      ) : (
                        <>
                          <ImageIcon className="w-6 h-6 text-muted-foreground mb-1" />
                          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Upload Photo</span>
                        </>
                      )}
                      <input id="g2_photo" type="file" accept="image/*" className="hidden" onChange={handleGuest2PhotoUpload} disabled={isUploadingGuest2} />
                    </Label>
                  </div>
                )}
                <p className="text-[10px] text-muted-foreground max-w-[150px]">Use a high-quality portrait for best results.</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-4">
            <Button className="ml-auto" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Guest 2 Settings</>}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              Maintenance Mode
            </CardTitle>
            <CardDescription>
              Toggle maintenance mode on or off. When enabled, non-admin users will see a maintenance page.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="maintenance-mode">Maintenance Mode</Label>
                <p className="text-xs text-muted-foreground">
                  Careful: Enabling this will block all public access to the platform.
                </p>
              </div>
              <Switch 
                id="maintenance-mode" 
                checked={settings.maintenance_mode === "true"}
                onCheckedChange={(checked) => setSettings({...settings, maintenance_mode: checked ? "true" : "false"})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maintenance_message">Maintenance Message</Label>
              <Textarea 
                id="maintenance_message" 
                value={settings.maintenance_message} 
                onChange={(e) => setSettings({...settings, maintenance_message: e.target.value})}
                placeholder="Message for users during maintenance..."
                rows={3}
              />
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-4">
            <Button className="ml-auto" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Maintenance Settings</>}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" />
              Email Service (Brevo)
            </CardTitle>
            <CardDescription>
              Configure the email service for sending registration confirmations and alerts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="brevo_api_key">Brevo API Key</Label>
              <Input 
                id="brevo_api_key" 
                type="password"
                value={settings.BREVO_API_KEY} 
                onChange={(e) => setSettings({...settings, BREVO_API_KEY: e.target.value})}
                placeholder="xkeysib-..."
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="brevo_sender_email">Sender Email</Label>
                <Input 
                  id="brevo_sender_email" 
                  value={settings.BREVO_SENDER_EMAIL} 
                  onChange={(e) => setSettings({...settings, BREVO_SENDER_EMAIL: e.target.value})}
                  placeholder="noreply@krivvas.in"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="brevo_sender_name">Sender Name</Label>
                <Input 
                  id="brevo_sender_name" 
                  value={settings.BREVO_SENDER_NAME} 
                  onChange={(e) => setSettings({...settings, BREVO_SENDER_NAME: e.target.value})}
                  placeholder="KRIVVAS 26"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-4">
            <Button className="ml-auto" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Email Settings</>}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              Razorpay Integration
            </CardTitle>
            <CardDescription>
              These credentials are used to process attendee payments. 
              Values set here will override the .env file.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="key_id">Razorpay Key ID</Label>
              <Input 
                id="key_id" 
                value={settings.RAZORPAY_KEY_ID} 
                onChange={(e) => setSettings({...settings, RAZORPAY_KEY_ID: e.target.value})}
                placeholder="rzp_test_..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="key_secret">Razorpay Key Secret</Label>
              <Input 
                id="key_secret" 
                type="password"
                value={settings.RAZORPAY_KEY_SECRET} 
                onChange={(e) => setSettings({...settings, RAZORPAY_KEY_SECRET: e.target.value})}
                placeholder="••••••••••••••••"
              />
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Shield className="w-4 h-4" />
              Credentials are encrypted at rest in the database.
            </div>
            <Button className="ml-auto" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Integration Settings</>}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Landmark className="w-5 h-5 text-primary" />
              Payment Methods & Offline Details
            </CardTitle>
            <CardDescription>
              Control available payment modes and configure offline payment instructions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
                <div className="space-y-0.5">
                  <Label htmlFor="online-mode">Online Payment (Razorpay)</Label>
                  <p className="text-xs text-muted-foreground">Enable instant payments via Razorpay.</p>
                </div>
                <Switch 
                  id="online-mode" 
                  checked={settings.payment_method_online === "true"}
                  onCheckedChange={(checked) => setSettings({...settings, payment_method_online: checked ? "true" : "false"})}
                />
              </div>
              <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
                <div className="space-y-0.5">
                  <Label htmlFor="offline-mode">Offline Payment (UPI/Bank)</Label>
                  <p className="text-xs text-muted-foreground">Enable manual verification workflow.</p>
                </div>
                <Switch 
                  id="offline-mode" 
                  checked={settings.payment_method_offline === "true"}
                  onCheckedChange={(checked) => setSettings({...settings, payment_method_offline: checked ? "true" : "false"})}
                />
              </div>
            </div>

            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold">Offline Payment Instructions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="upi_id">UPI ID</Label>
                  <Input 
                    id="upi_id" 
                    value={settings.offline_upi_id} 
                    onChange={(e) => setSettings({...settings, offline_upi_id: e.target.value})}
                    placeholder="e.g. 7293529344@ybl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="qr_url">QR Code URL (Optional)</Label>
                  <Input 
                    id="qr_url" 
                    value={settings.offline_qr_url} 
                    onChange={(e) => setSettings({...settings, offline_qr_url: e.target.value})}
                    placeholder="https://..."
                  />
                  <p className="text-[10px] text-muted-foreground">Leave empty to use auto-generated QR for the UPI ID.</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bank_details">Bank Account Details (Visible to users)</Label>
                <Textarea 
                  id="bank_details" 
                  value={settings.offline_bank_details} 
                  onChange={(e) => setSettings({...settings, offline_bank_details: e.target.value})}
                  placeholder="Bank: XYZ Bank, A/C: 123456789, IFSC: XYZB0001234..."
                  rows={3}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-4">
            <Button className="ml-auto" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Payment Settings</>}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Registration Limits
            </CardTitle>
            <CardDescription>
              Set the maximum number of events a single user can register for.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-1 gap-6">
            <div className="space-y-2">
              <Label htmlFor="max_total">Total Event Registration Limit</Label>
              <Input 
                id="max_total" 
                type="number"
                value={settings.MAX_TOTAL_EVENTS} 
                onChange={(e) => setSettings({...settings, MAX_TOTAL_EVENTS: e.target.value})}
                placeholder="2"
                min="1"
              />
              <p className="text-xs text-muted-foreground">Maximum number of events (Solo or Team) a single user can participate in total.</p>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-4">
            <Button className="ml-auto" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Limits</>}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-primary" />
              Feedback & Comments
            </CardTitle>
            <CardDescription>
              Control visibility of the attendee feedback section on event details pages.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between space-x-2 border p-4 rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="feedback-enabled">Enable Feedback Section</Label>
                <p className="text-xs text-muted-foreground">
                  When disabled, users cannot see or post comments on any event.
                </p>
              </div>
              <Switch 
                id="feedback-enabled" 
                checked={settings.feedback_enabled === "true"}
                onCheckedChange={(checked) => setSettings({...settings, feedback_enabled: checked ? "true" : "false"})}
              />
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-4">
            <Button className="ml-auto" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Feedback Settings</>}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
