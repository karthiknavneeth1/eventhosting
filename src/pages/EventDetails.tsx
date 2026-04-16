import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useEvent } from "@/hooks/useEvents";
import { getMediaUrl } from "@/lib/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { useState, useEffect, useCallback } from "react";
import { TeamMember, TeamData, feedbackApi, Feedback, settingsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Info, ShieldCheck, CreditCard, Trash2, Plus, Star, Send, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useRegisterForEvent, useMyRegistrations } from "@/hooks/useRegistrations";

const StatusItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string }) => (
  <div className="flex items-center gap-4 group/item">
    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover/item:border-primary/50 transition-colors">
      <Icon className="w-5 h-5 text-primary/70 group-hover/item:text-primary transition-colors" />
    </div>
    <div className="min-w-0">
      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">{label}</p>
      <p className="text-sm font-bold text-white truncate">{value}</p>
    </div>
  </div>
);

const InfoCard = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string }) => (
  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center text-center gap-2">
    <Icon className="w-5 h-5 text-primary" />
    <div>
      <p className="text-[8px] font-black uppercase tracking-tight text-muted-foreground">{label}</p>
      <p className="text-xs font-bold text-white uppercase tracking-tighter">{value}</p>
    </div>
  </div>
);

const EventDetails = () => {
  const { id } = useParams();
  const { data: event, isLoading } = useEvent(id as string);
  const { user, isAuthenticated } = useAuth();
  const { data: registrations } = useMyRegistrations();
  const { mutate: register, isPending: isRegistering } = useRegisterForEvent();
  const navigate = useNavigate();
  const location = useLocation();

  const userRegistration = registrations?.find(r => r.eventId === id);
  const isRegistered = !!userRegistration;
  const registrationStatus = userRegistration?.registrationStatus;
  const isAdmin = user?.role === "super_admin" || user?.role === "event_admin" || user?.role === "accounts";

  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [teamData, setTeamData] = useState<{ teamName: string; members: TeamMember[] }>({
    teamName: "",
    members: []
  });

  // Feedback state
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [isFeedbackEnabled, setIsFeedbackEnabled] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const settings = await settingsApi.getPublic();
      if (settings.feedback_enabled === 'false') {
        setIsFeedbackEnabled(false);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  }, []);

  const fetchFeedbacks = useCallback(async () => {
    if (!id) return;
    try {
      const data = await feedbackApi.getForEvent(id);
      setFeedbacks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching feedbacks:", error);
      setFeedbacks([]);
    }
  }, [id]);

  useEffect(() => {
    fetchFeedbacks();
    fetchSettings();
  }, [fetchFeedbacks, fetchSettings]);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Please login to give feedback");
      return;
    }
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setIsSubmittingFeedback(true);
    try {
      await feedbackApi.submit({
        eventId: id!,
        rating,
        comment
      });

      toast.success("Feedback submitted successfully!");
      setRating(0);
      setComment("");
      fetchFeedbacks();
    } catch (error: unknown) {
      const err = error as Error;
      toast.error(err.message);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleFeedbackDelete = async (feedbackId: number | string) => {
    if (!window.confirm("Are you sure you want to delete this feedback?")) return;

    try {
      await feedbackApi.delete(Number(feedbackId));
      toast.success("Feedback deleted");
      fetchFeedbacks();
    } catch (error: unknown) {
      const err = error as Error;
      toast.error(err.message || "Failed to delete feedback");
    }
  };

  const [isHovered, setIsHovered] = useState(0);

  // Pre-fill leader data when modal opens
  useEffect(() => {
    if (isTeamModalOpen && user) {
      setTeamData(prev => {
        if (prev.members.length === 0) {
          return {
            ...prev,
            members: [{
              name: user.name,
              email: user.email,
              department: user.department || "",
              collegeName: user.collegeName || ""
            }]
          };
        }
        return prev;
      });
    }
  }, [isTeamModalOpen, user]);

  const handleRegister = () => {
    if (!isAuthenticated) {
      toast.error("Please register to signup event");
      navigate("/register", { state: { from: location.pathname } });
      return;
    }

    if (event?.category === "team") {
      setIsTeamModalOpen(true);
      return;
    }

    submitRegistration();
  };

  const submitRegistration = (finalTeamData?: TeamData) => {
    register({
      eventId: id as string,
      registrationType: event?.category,
      teamData: finalTeamData
    }, {
      onSuccess: (data) => {
        setIsTeamModalOpen(false);
        if (event?.fees && event.fees > 0) {
          navigate(`/payment/${data.id}`);
        } else {
          toast.success("Successfully registered!");
          navigate("/dashboard");
        }
      },
      onError: (err) => {
        const error = err as Error;
        toast.error(error.message || "Registration failed");
      }
    });
  };

  const handleTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamData.teamName) {
      toast.error("Team name is required");
      return;
    }

    if (teamData.members.length < (event?.minTeamSize || 1)) {
      toast.error(`At least ${event?.minTeamSize} members required`);
      return;
    }

    submitRegistration(teamData);
  };

  const updateMember = (idx: number, field: keyof TeamMember, value: string) => {
    const newMembers = [...teamData.members];
    newMembers[idx] = { ...newMembers[idx], [field]: value };
    setTeamData({ ...teamData, members: newMembers });
  };

  const removeMember = (idx: number) => {
    if (idx === 0) {
      toast.error("Team leader cannot be removed");
      return;
    }
    setTeamData({
      ...teamData,
      members: teamData.members.filter((_, i) => i !== idx)
    });
  };

  if (isLoading) return <Skeleton className="h-screen w-full" />;
  if (!event) return <div>Event not found</div>;

  const totalFee = event.category === "team" ? event.fees * teamData.members.length : event.fees;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      <Navbar />

      {/* Background Decorative Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 blur-[150px] rounded-full translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-1/4 left-0 w-[500px] h-[500px] bg-secondary/10 blur-[130px] rounded-full -translate-x-1/2" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_40%,rgba(73,255,0,0.04)_0%,transparent_60%)]" />
      </div>

      <main className="container mx-auto px-4 pt-32 md:pt-40 pb-16 relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            variant="ghost"
            className="mb-8 -ml-2 text-muted-foreground hover:text-primary transition-all hover:bg-primary/5 rounded-full px-6 group"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Events
          </Button>
        </motion.div>

        {/* Team Registration Modal */}
        <Dialog open={isTeamModalOpen} onOpenChange={setIsTeamModalOpen}>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Team Registration</DialogTitle>
              <DialogDescription>
                Register as a team for {event?.title}.
                Min: {event?.minTeamSize}, Max: {event?.maxTeamSize} members.
                Fee: ₹{event?.fees} per head.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleTeamSubmit} className="space-y-6 py-4">
              <div className="space-y-2">
                <Label htmlFor="teamName">Team Name</Label>
                <Input
                  id="teamName"
                  value={teamData.teamName}
                  onChange={(e) => setTeamData({ ...teamData, teamName: e.target.value })}
                  placeholder="Enter a cool team name"
                  required
                />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Team Members</Label>
                  <span className="text-xs text-muted-foreground">{teamData.members.length} / {event?.maxTeamSize}</span>
                </div>

                {teamData.members.map((member, idx) => (
                  <Card key={idx} className="p-4 relative">
                    {idx > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 text-destructive"
                        onClick={() => removeMember(idx)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                    <p className="text-xs font-semibold mb-2 text-primary">
                      {idx === 0 ? "Team Leader (You)" : `Member ${idx + 1}`}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Full Name</Label>
                        <Input
                          value={member.name}
                          onChange={(e) => updateMember(idx, 'name', e.target.value)}
                          placeholder="Name"
                          required
                          disabled={idx === 0}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Email Address</Label>
                        <Input
                          value={member.email}
                          onChange={(e) => updateMember(idx, 'email', e.target.value)}
                          placeholder="Email"
                          type="email"
                          required
                          disabled={idx === 0}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Department</Label>
                        <Input
                          value={member.department}
                          onChange={(e) => updateMember(idx, 'department', e.target.value)}
                          placeholder="e.g. CSE"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">College Name</Label>
                        <Input
                          value={member.collegeName}
                          onChange={(e) => updateMember(idx, 'collegeName', e.target.value)}
                          placeholder="College"
                          required
                        />
                      </div>
                    </div>
                  </Card>
                ))}

                {teamData.members.length < (event?.maxTeamSize || 1) && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full border-dashed"
                    onClick={() => setTeamData({ ...teamData, members: [...teamData.members, { name: "", email: "", department: "", collegeName: "" }] })}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Team Member
                  </Button>
                )}
              </div>

              <div className="p-4 bg-primary/5 rounded-lg">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm">Fee per head:</span>
                  <span className="text-sm font-semibold">₹{event?.fees}</span>
                </div>
                <div className="flex justify-between items-center text-lg font-bold border-t pt-2 mt-2">
                  <span>Total Payable:</span>
                  <span className="text-primary">₹{totalFee}</span>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsTeamModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isRegistering}>
                  {isRegistering ? "Registering..." : `Pay ₹${totalFee} & Register`}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column - Event Details */}
          <div className="lg:col-span-8 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative group h-[250px] md:h-[450px] w-full rounded-[2rem] overflow-hidden shadow-2xl border border-white/10"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: `url(${getMediaUrl(event.bannerImage || event.posterImage) || 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200'})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60" />

              <div className="absolute bottom-8 left-8 right-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/20 backdrop-blur-md font-black uppercase tracking-[0.2em] text-[10px] px-3 py-1">
                      {event.category}
                    </Badge>
                    <Badge variant="outline" className="bg-white/5 border-white/20 backdrop-blur-md text-white font-black uppercase tracking-[0.2em] text-[10px] px-3 py-1">
                      {event.eventType}
                    </Badge>
                  </div>
                  <h1 className="text-2xl md:text-5xl font-black text-white uppercase italic tracking-tighter leading-[0.95] font-heading drop-shadow-2xl">
                    {event.title}
                  </h1>
                </div>

                <div className="md:flex hidden items-center gap-4 bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-2xl">
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Entry fee Per Head</p>
                    <p className="text-2xl font-black text-white italic">
                      {event.fees > 0 ? `₹${event.fees}` : 'FREE'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:hidden">
              <InfoCard icon={Calendar} label="Date" value={new Date(event.startDate).toLocaleDateString()} />
              <InfoCard icon={MapPin} label="Venue" value={event.isOnline ? "Online" : event.venue} />
              <InfoCard icon={Users} label="Participation" value={event.category === 'team' ? `${event.minTeamSize}-${event.maxTeamSize} Members` : "Individual"} />
              <InfoCard icon={CreditCard} label="Fee" value={event.fees > 0 ? `₹${event.fees}` : 'FREE'} />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-6"
            >
              <div className="space-y-4">
                <h2 className="text-2xl font-black uppercase italic text-white flex items-center gap-3 font-heading">
                  <span className="w-8 h-[2px] bg-primary"></span>
                  Overview
                </h2>
                <div className="space-y-3">
                  {(event.description ?? '')
                    // handle both real newlines and escaped \n from DB strings
                    .split(/\\n|\n/)
                    .map((line: string) => line.trim())
                    .filter((line: string) => line.length > 0)
                    .map((line: string, idx: number) => (
                      <p
                        key={idx}
                        className="text-base text-muted-foreground leading-relaxed standout-text font-medium opacity-80"
                      >
                        {line}
                      </p>
                    ))}
                </div>
              </div>

              <Card className="glass border-white/5 overflow-hidden rounded-[2rem]">
                <CardHeader className="bg-white/[0.02] border-b border-white/5">
                  <CardTitle className="flex items-center gap-3 font-heading uppercase text-sm tracking-widest">
                    <Info className="w-5 h-5 text-primary" />
                    Protocol & Guidelines
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(() => {
                      const eventData = event as unknown as { rules?: string | string[] };
                      const rules = eventData.rules;

                      let rulesArray: string[] = [];
                      if (typeof rules === 'string') {
                        try {
                          const parsed = JSON.parse(rules);
                          rulesArray = Array.isArray(parsed) ? parsed : [rules];
                        } catch (e) {
                          rulesArray = rules.includes('\n')
                            ? rules.split('\n').filter(r => r.trim())
                            : rules.split(',').filter(r => r.trim());
                        }
                      } else if (Array.isArray(rules)) {
                        rulesArray = rules;
                      }

                      if (rulesArray.length === 0) {
                        rulesArray = ["Standard event protocol and common rules apply."];
                      }

                      return rulesArray.map((rule: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-3 group">
                          <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary/40 group-hover:bg-primary transition-colors shrink-0" />
                          <span className="text-sm text-muted-foreground group-hover:text-white transition-colors duration-300">
                            {rule}
                          </span>
                        </li>
                      ));
                    })()}
                  </ul>
                </CardContent>
              </Card>

              {/* Event Coordinators */}
              {event.EventCoordinators && event.EventCoordinators.length > 0 && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-black uppercase italic text-white flex items-center gap-3 font-heading">
                    <span className="w-8 h-[2px] bg-secondary"></span>
                    Event Coordinators
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {event.EventCoordinators.map((coordinator) => (
                      <Card key={coordinator.id} className="glass border-white/5 hover:border-secondary/30 transition-all rounded-2xl group overflow-hidden">
                        <CardContent className="p-4 flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center border border-secondary/20 group-hover:bg-secondary/20 transition-colors">
                            <Users className="w-6 h-6 text-secondary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-black text-white uppercase truncate">{coordinator.name}</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-1">{coordinator.role}</p>
                            <a
                              href={`tel:${coordinator.phone}`}
                              className="text-xs font-bold text-secondary hover:text-white transition-colors flex items-center gap-1.5"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                              {coordinator.phone}
                            </a>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* Right Column - Registration Info */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="glass border-primary/20 bg-primary/5 rounded-[2.5rem] overflow-hidden">
                <CardHeader className="text-center pb-2">


                </CardHeader>
                <CardContent className="space-y-8 pt-4">
                  <div className="space-y-5">
                    <StatusItem icon={Calendar} label="Commences On" value={new Date(event.startDate).toLocaleString(undefined, { dateStyle: 'medium' })} />
                    <StatusItem icon={MapPin} label="Battleground" value={event.isOnline ? "Virtual / Online" : event.venue} />
                    <StatusItem icon={Users} label="Slot Status" value={event.category === 'team' ? `${event.minTeamSize}-${event.maxTeamSize} Man Squad` : (isAdmin ? `${event.currentRegistrations} / ${event.capacity} Filled` : "Open to All")} />
                    <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Standard Entry Per Head</p>
                        <p className="text-2xl font-black text-white italic">
                          {event.fees > 0 ? `₹${event.fees}` : 'FREE'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Category</p>
                        <p className="text-xs font-bold text-primary uppercase">{event.category}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Button
                      className={`w-full text-sm font-black uppercase tracking-widest h-14 rounded-2xl shadow-2xl transition-all font-heading ${isRegistered
                        ? "bg-green-500 hover:bg-green-600 text-black shadow-green-500/20"
                        : "bg-primary hover:bg-primary/90 text-black shadow-primary/20"
                        }`}
                      onClick={isRegistered ? () => navigate('/dashboard') : handleRegister}
                      disabled={isRegistering || (!isRegistered && event.currentRegistrations >= event.capacity)}
                    >
                      {isRegistered
                        ? (registrationStatus === 'checked_in' ? 'MISSION ACCOMPLISHED' : 'GATEWAY SECURED')
                        : (event.currentRegistrations >= event.capacity ? 'BATTLEFIELD FULL' : 'SECURE YOUR SLOT')
                      }
                    </Button>

                    <p className="text-[9px] text-center font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center justify-center gap-2">
                      <ShieldCheck className="w-3 h-3 text-primary" />
                      Encrypted Payment Gateway
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>

        {/* Feedback Section */}
        {isFeedbackEnabled && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-20 space-y-10"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-8">
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[9px] font-black uppercase tracking-[0.3em] text-primary font-heading"
                >
                  <Star className="w-3 h-3 text-secondary animate-pulse" />
                  User Experience
                </motion.div>
                <h2 className="text-[10vw] md:text-6xl font-black uppercase italic tracking-tighter leading-none font-heading">
                  Attendee <span className="text-secondary">Feedback</span>
                </h2>
              </div>
              <Badge variant="outline" className="h-fit rounded-full px-4 py-1.5 border-white/10 bg-white/5 text-[10px] uppercase font-black tracking-widest text-muted-foreground">
                {feedbacks.length} Intel Reports
              </Badge>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Submit Feedback Form */}
              <div className="lg:col-span-4 lg:sticky lg:top-28">
                <Card className="glass border-white/10 rounded-[2.5rem] overflow-hidden">
                  <CardHeader className="bg-white/[0.02] border-b border-white/5">
                    <CardTitle className="font-heading uppercase text-sm tracking-widest">Share Transmission</CardTitle>
                    <CardDescription className="text-[10px] uppercase tracking-widest text-muted-foreground">Operational Feedback</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-8">
                    <form onSubmit={handleFeedbackSubmit} className="space-y-6">
                      <div className="space-y-4">
                        <Label className="uppercase text-[10px] font-black tracking-widest text-primary/70">Performance Rating</Label>
                        <div className="flex justify-between p-4 bg-white/5 border border-white/10 rounded-2xl">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              className="focus:outline-none transition-transform hover:scale-125"
                              onMouseEnter={() => setIsHovered(star)}
                              onMouseLeave={() => setIsHovered(0)}
                              onClick={() => setRating(star)}
                            >
                              <Star
                                className={`w-8 h-8 ${(isHovered || rating) >= star
                                  ? "text-primary fill-primary drop-shadow-[0_0_8px_rgba(73,255,0,0.5)]"
                                  : "text-white/10"
                                  }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="comment" className="uppercase text-[10px] font-black tracking-widest text-primary/70">Debriefing Notes</Label>
                        <Textarea
                          id="comment"
                          placeholder="Decrypt your thoughts here..."
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          className="min-h-[120px] rounded-2xl bg-white/5 border-white/10 focus:border-primary/50 transition-colors standout-text"
                        />
                      </div>
                      <Button
                        type="submit"
                        className="w-full h-14 rounded-2xl bg-white text-black font-black uppercase tracking-widest font-heading hover:bg-primary transition-all shadow-xl active:scale-95"
                        disabled={isSubmittingFeedback || !isAuthenticated}
                      >
                        {isSubmittingFeedback ? "transmitting..." : (
                          <>
                            <Send className="w-4 h-4 mr-3" />
                            Submit Intel
                          </>
                        )}
                      </Button>
                      {!isAuthenticated && (
                        <p className="text-[10px] text-center text-destructive uppercase font-black tracking-[0.2em] animate-pulse">
                          Authentication Required for Feedback
                        </p>
                      )}
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Feedback List */}
              <div className="lg:col-span-8 space-y-6">
                {!Array.isArray(feedbacks) || feedbacks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-white/5 rounded-[2.5rem] bg-white/[0.02]">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
                      <Star className="w-8 h-8 text-white/10" />
                    </div>
                    <p className="font-heading uppercase text-xs tracking-[0.4em] text-muted-foreground">No reports detected in this sector</p>
                  </div>
                ) : (
                  feedbacks.map((f: Feedback, idx: number) => (
                    <motion.div
                      key={f.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <Card className="glass border-white/5 rounded-[2rem] overflow-hidden group hover:border-primary/30 transition-all duration-500">
                        <CardHeader className="py-6 px-8 border-b border-white/5">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-black font-black text-xl shadow-lg shadow-black/40 group-hover:scale-110 transition-transform">
                                {f.User?.name?.charAt(0) || "U"}
                              </div>
                              <div className="min-w-0">
                                <p className="font-black text-lg text-white font-heading uppercase italic tracking-tighter leading-none">{f.User?.name || "Anonymous User"}</p>
                                <p className="text-[9px] font-black text-primary uppercase tracking-[0.3em] mt-1 opacity-70">
                                  Verified Attendee // {new Date(f.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex bg-black/40 px-4 py-2 rounded-full border border-white/5">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${i < f.rating ? "text-primary fill-primary" : "text-white/10"
                                    }`}
                                />
                              ))}
                            </div>
                          </div>
                        </CardHeader>
                        {f.comment && (
                          <CardContent className="p-8">
                            <div className="relative">
                              <span className="absolute -top-4 -left-4 text-6xl text-primary/10 font-serif leading-none">"</span>
                              <p className="text-lg text-muted-foreground italic leading-relaxed font-medium relative z-10 standout-text">
                                {f.comment}
                              </p>
                            </div>

                            {user?.role === 'super_admin' && (
                              <div className="mt-6 pt-6 border-t border-white/5 flex justify-end">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 text-[9px] font-black uppercase tracking-[0.3em] text-destructive hover:bg-destructive/10"
                                  onClick={() => handleFeedbackDelete(f.id)}
                                >
                                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                                  Purge Transmission
                                </Button>
                              </div>
                            )}
                          </CardContent>
                        )}
                      </Card>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default EventDetails;
