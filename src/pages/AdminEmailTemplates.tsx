import AdminLayout from "@/components/AdminLayout";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { toast } from "sonner";
import { Mail, Save, FileText, Info } from "lucide-react";

interface Template {
  subject: string;
  body: string;
}

const AdminEmailTemplates = () => {
  const [templates, setTemplates] = useState({
    registration: {
      subject: "Registration Confirmed: {{event_name}}",
      body: `<div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 12px; color: #333; line-height: 1.6;">
  <div style="text-align: center; margin-bottom: 25px;">
    <h1 style="color: #1a73e8; margin: 0; font-size: 28px;">Registration Confirmed!</h1>
    <p style="color: #5f6368; margin-top: 5px;">We're excited to see you at the event.</p>
  </div>

  <p style="font-size: 16px;">Hi <strong>{{user_name}}</strong>,</p>
  <p style="font-size: 15px;">Your registration for <strong>{{event_name}}</strong> has been successful. Below are your official ticket details.</p>
  
  <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px; margin: 25px 0; border-left: 4px solid #1a73e8;">
    <h3 style="margin-top: 0; color: #1a73e8; font-size: 18px; border-bottom: 1px solid #dee2e6; padding-bottom: 10px; margin-bottom: 15px;">Ticket & Event Info</h3>
    <table style="width: 100%; border-collapse: collapse;">
      <tr>
        <td style="padding: 5px 0; color: #5f6368; width: 100px;"><strong>Ticket ID:</strong></td>
        <td style="padding: 5px 0; color: #202124;"><strong>{{ticket_id}}</strong></td>
      </tr>
      <tr>
        <td style="padding: 5px 0; color: #5f6368;"><strong>Event:</strong></td>
        <td style="padding: 5px 0; color: #202124;">{{event_name}}</td>
      </tr>
      <tr>
        <td style="padding: 5px 0; color: #5f6368;"><strong>Date:</strong></td>
        <td style="padding: 5px 0; color: #202124;">{{event_date}}</td>
      </tr>
      <tr>
        <td style="padding: 5px 0; color: #5f6368;"><strong>Venue:</strong></td>
        <td style="padding: 5px 0; color: #202124;">{{event_venue}}</td>
      </tr>
    </table>
  </div>

  <div style="text-align: center; margin: 30px 0;">
    <a href="https://sonatech.ac.in/krivvas26/dashboard" style="background-color: #1a73e8; color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">View Registered Events</a>
    <p style="font-size: 13px; color: #5f6368; margin-top: 15px;">You can view and manage all your event registrations from your dashboard.</p>
  </div>

  <div style="text-align: center; margin: 35px 0; padding: 20px; border: 2px dashed #e0e0e0; border-radius: 15px; background-color: #fff;">
    <p style="margin-top: 0; font-weight: bold; color: #1a73e8;">Your Entry QR Code</p>
    <img src="{{qr_code_url}}" alt="QR Code" width="220" height="220" style="display: block; margin: 0 auto; border: 1px solid #eee;" />
    <p style="font-size: 12px; color: #70757a; margin-top: 15px; letter-spacing: 1px;">SHOW THIS AT VENUE ENTRANCE</p>
  </div>
  
  <p style="text-align: center; font-size: 16px; color: #1a73e8; font-weight: bold;">See you at the event!</p>
  
  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
  <div style="text-align: center; font-size: 12px; color: #9aa0a6;">
    <p style="margin: 5px 0;">This is an automated confirmation email from <strong>KRIVVAS 26 Event Hub</strong>.</p>
    <p style="margin: 5px 0;">If you didn't register for this event, please disregard this email.</p>
  </div>
</div>`
    }
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchTemplates = async () => {
    try {
      const data = await apiRequest<Record<string, string>>("/admin/settings");
      
      setTemplates(prev => {
        const newTemplates = { ...prev };
        if (data.EMAIL_TEMPLATE_REGISTRATION_SUBJECT) {
          newTemplates.registration.subject = data.EMAIL_TEMPLATE_REGISTRATION_SUBJECT;
        }
        if (data.EMAIL_TEMPLATE_REGISTRATION_BODY) {
          newTemplates.registration.body = data.EMAIL_TEMPLATE_REGISTRATION_BODY;
        }
        return newTemplates;
      });
    } catch (err) {
      toast.error("Failed to fetch templates");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiRequest("/admin/settings", {
        method: "POST",
        body: JSON.stringify({
          EMAIL_TEMPLATE_REGISTRATION_SUBJECT: templates.registration.subject,
          EMAIL_TEMPLATE_REGISTRATION_BODY: templates.registration.body,
        }),
      });
      toast.success("Templates saved successfully");
    } catch (err) {
      toast.error("Failed to save templates");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <AdminLayout><div className="flex justify-center p-8">Loading templates...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Email Templates</h1>
        <p className="text-muted-foreground">Configure the automated emails sent to users.</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Event Registration Template
            </CardTitle>
            <CardDescription>
              This email is sent to attendees immediately after successful payment verification.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex gap-3">
              <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-semibold mb-1">Available placeholders:</p>
                <div className="flex flex-wrap gap-2">
                  <code className="bg-white px-1 rounded">{"{{user_name}}"}</code> 
                  <code className="bg-white px-1 rounded">{"{{event_name}}"}</code> 
                  <code className="bg-white px-1 rounded">{"{{qr_code_url}}"}</code>
                  <code className="bg-white px-1 rounded">{"{{ticket_id}}"}</code>
                  <code className="bg-white px-1 rounded">{"{{event_date}}"}</code>
                  <code className="bg-white px-1 rounded">{"{{event_venue}}"}</code>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg_subject">Email Subject</Label>
              <Input 
                id="reg_subject" 
                value={templates.registration.subject} 
                onChange={(e) => setTemplates({
                  ...templates, 
                  registration: { ...templates.registration, subject: e.target.value }
                })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="reg_body">Email Body (HTML supported)</Label>
              <Textarea 
                id="reg_body" 
                rows={12}
                value={templates.registration.body} 
                onChange={(e) => setTemplates({
                  ...templates, 
                  registration: { ...templates.registration, body: e.target.value }
                })}
              />
            </div>

            <div className="space-y-2">
              <Label className="flex justify-between items-center">
                <span>Template Preview</span>
                <span className="text-[10px] uppercase font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded">Desktop View</span>
              </Label>
              <div className="border rounded-xl shadow-inner bg-slate-100 p-4">
                <div 
                  className="bg-white border rounded-lg p-8 overflow-auto max-h-[500px] shadow-sm text-slate-900 prose prose-slate prose-sm max-w-none prose-headings:text-slate-900 prose-p:text-slate-700"
                  dangerouslySetInnerHTML={{ 
                    __html: templates.registration.body
                      .replace(/\{\{user_name\}\}/g, "John Doe")
                      .replace(/\{\{event_name\}\}/g, "Technical Symposium")
                      .replace(/\{\{qr_code\}\}/g, "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=PREVIEW")
                  }}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 border-t p-4">
            <Button className="ml-auto" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Templates</>}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminEmailTemplates;
