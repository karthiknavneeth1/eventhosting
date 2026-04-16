import AdminLayout from "@/components/AdminLayout";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { toast } from "sonner";
import { Mail, Send, Users, User, Calendar, Loader2, Sparkles, AlertCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";

interface Event {
  id: string;
  title: string;
}

const AdminCustomMail = () => {
  const [recipientType, setRecipientType] = useState("single");
  const [recipientId, setRecipientId] = useState("");
  const [targetEmail, setTargetEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await apiRequest<{ events: Event[] }>("/events");
        setEvents(data.events || []);
      } catch (err) {
        console.error("Failed to fetch events");
        setEvents([]);
      }
    };
    fetchEvents();
  }, []);

  const handleSend = async () => {
    if (!subject || !body) {
      toast.error("Subject and Body are required");
      return;
    }

    if (recipientType === "single" && !targetEmail && !recipientId) {
      toast.error("Please specify a recipient");
      return;
    }

    if (recipientType === "event_attendees" && !recipientId) {
      toast.error("Please select an event");
      return;
    }

    setIsSending(true);
    try {
      await apiRequest("/admin/send-custom-email", {
        method: "POST",
        body: JSON.stringify({
          recipientType,
          recipientId,
          targetEmail,
          subject,
          body
        })
      });
      toast.success("Mail campaign initiated successfully");
      // Reset some fields but keep body for convenience
      setTargetEmail("");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to send email";
      toast.error(errorMessage);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AdminLayout>
      <style>
        {`
          .emails-preview-content * {
            color: black !important;
          }
          .emails-preview-content h1, 
          .emails-preview-content h2, 
          .emails-preview-content h3 {
            margin-top: 1em;
            margin-bottom: 0.5em;
            font-weight: bold;
          }
          .emails-preview-content p {
            margin-bottom: 1em;
          }
        `}
      </style>
      <div className="space-y-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black italic uppercase tracking-tighter">Custom Mail <span className="text-primary">Composer</span></h2>
            <p className="text-muted-foreground text-sm">Send personalized or mass emails to participants and registered students.</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setPreviewMode(!previewMode)}
              className="rounded-xl border-white/10 glass"
            >
              {previewMode ? "Edit Mode" : "Preview HTML"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Side */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border-white/5 bg-muted/30 backdrop-blur-xl rounded-[2rem] overflow-hidden">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Mail className="w-5 h-5 text-primary" />
                  Compose Message
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Recipient Target</Label>
                    <Select value={recipientType} onValueChange={setRecipientType}>
                      <SelectTrigger className="rounded-xl bg-background/50 border-white/10">
                        <SelectValue placeholder="Select target group" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-white/10 glass">
                        <SelectItem value="single">Single Recipient</SelectItem>
                        <SelectItem value="all_students">All Registered Students</SelectItem>
                        <SelectItem value="event_attendees">Event Specific Attendees</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <AnimatePresence mode="wait">
                    {recipientType === "single" && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-2"
                      >
                        <Label>Direct Email Address</Label>
                        <Input
                          placeholder="e.g. user@example.com"
                          value={targetEmail}
                          onChange={(e) => setTargetEmail(e.target.value)}
                          className="rounded-xl bg-background/50 border-white/10"
                        />
                      </motion.div>
                    )}

                    {recipientType === "event_attendees" && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-2"
                      >
                        <Label>Select Event</Label>
                        <Select value={recipientId} onValueChange={setRecipientId}>
                          <SelectTrigger className="rounded-xl bg-background/50 border-white/10">
                            <SelectValue placeholder="Choose event" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border-white/10 glass">
                            {events.map(event => (
                              <SelectItem key={event.id} value={event.id}>{event.title}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="space-y-2">
                  <Label>Email Subject</Label>
                  <Input
                    placeholder="Enter catchy subject line..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="rounded-xl bg-background/50 border-white/10 h-12 text-lg font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label>HTML Content / Body</Label>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Supports HTML Tags</span>
                  </div>
                  <Textarea
                    placeholder="Write your email content here. You can use HTML tags for styling..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="min-h-[400px] rounded-2xl bg-background/50 border-white/10 font-mono text-sm leading-relaxed resize-none p-6"
                  />
                </div>
              </CardContent>
              <CardFooter className="bg-primary/5 p-6 flex justify-between items-center border-t border-white/5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground italic">
                  <AlertCircle className="w-4 h-4" />
                  Double check recipients before sending mass mails.
                </div>
                <Button
                  onClick={handleSend}
                  disabled={isSending}
                  className="rounded-full px-8 h-12 font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20 transition-transform active:scale-95"
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>Send Mail Campaign <Send className="w-4 h-4 ml-2" /></>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>

          {/* Preview Side */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-card rounded-[2rem] border border-white/5 overflow-hidden flex flex-col h-full shadow-2xl">
              <div className="p-6 border-b border-white/5 bg-muted/20">
                <h3 className="font-black uppercase tracking-widest text-xs flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Real-time Preview
                </h3>
              </div>
              <div className="flex-1 p-0 overflow-hidden bg-white text-black">
                {/* Email Client Simulation */}
                <div className="bg-[#f2f2f2] p-4 flex items-center gap-2 border-b border-gray-200">
                  <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                  <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                  <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                  <div className="ml-4 text-[10px] text-gray-500 font-medium truncate max-w-[200px]">
                    {subject || "New Message"}
                  </div>
                </div>
                <div className="p-8 h-full overflow-y-auto custom-scrollbar text-black">
                  {body ? (
                    <div className="prose prose-sm max-w-none text-black emails-preview-content" dangerouslySetInnerHTML={{ __html: body }} />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4 py-20">
                      <Mail className="w-12 h-12 opacity-20 text-gray-400" />
                      <p className="text-xs font-medium italic">Body content will render here in real-time...</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Helper */}
            <Card className="rounded-2xl border-white/5 bg-primary/5">
              <CardContent className="p-4 space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Pro Tips</h4>
                <ul className="text-xs space-y-2 text-muted-foreground font-medium">
                  <li className="flex items-start gap-2">
                    <div className="w-1 h-1 rounded-full bg-primary mt-1.5" />
                    Use inline CSS for better compatibility across email clients.
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1 h-1 rounded-full bg-primary mt-1.5" />
                    Hosted images (like Cloudinary) work best for banners.
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1 h-1 rounded-full bg-primary mt-1.5" />
                    Mass sending might take a few moments depending on recipient count.
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminCustomMail;
