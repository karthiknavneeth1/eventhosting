import { useState, useEffect } from "react";
import AdminLayout from "@/components/AdminLayout";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger
} from "@/components/ui/tabs";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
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
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
    Mail,
    Send,
    History,
    FileText,
    Plus,
    Pencil,
    Trash2,
    Search,
    Filter,
    CheckCircle2,
    XCircle,
    Clock,
    Eye,
    AlertCircle,
    Loader2,
    Users
} from "lucide-react";
import { emailsApi, eventsApi, adminApi, EmailTemplate, EmailLog, Event, UserGroup, User } from "@/lib/api";
import { toast } from "sonner";

import { format } from "date-fns";

const AdminEmailManagement = () => {
    const [activeTab, setActiveTab] = useState("send");
    const [templates, setTemplates] = useState<EmailTemplate[]>([]);
    const [logs, setLogs] = useState<EmailLog[]>([]);
    const [events, setEvents] = useState<Event[]>([]);
    const [groups, setGroups] = useState<UserGroup[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pagination, setPagination] = useState({ total: 0, pages: 1, currentPage: 1 });


    // Send Email State
    const [sendData, setSendData] = useState({
        templateId: "",
        paymentStatus: "all",
        eventId: "all",
        groupId: "all",
        customSubject: "",
        customBody: ""
    });

    const [isSending, setIsSending] = useState(false);

    // Template Form State
    const [templateForm, setTemplateForm] = useState<Partial<EmailTemplate>>({
        name: "",
        subject: "",
        body: "",
        category: "general"
    });
    const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
    const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
    const [isSavingTemplate, setIsSavingTemplate] = useState(false);

    // Group Management State
    const [isGroupDialogOpen, setIsGroupDialogOpen] = useState(false);
    const [isSavingGroup, setIsSavingGroup] = useState(false);
    const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
    const [groupForm, setGroupForm] = useState({ name: "", description: "" });
    const [isManageMembersOpen, setIsManageMembersOpen] = useState(false);
    const [selectedGroupMembers, setSelectedGroupMembers] = useState<User[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [isFetchingUsers, setIsFetchingUsers] = useState(false);
    const [userSearchTerm, setUserSearchTerm] = useState("");


    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setIsLoading(true);
        try {
            const [templatesData, eventsRes, groupsData] = await Promise.all([
                emailsApi.getTemplates(),
                eventsApi.getAll(),
                emailsApi.getGroups()
            ]);
            setTemplates(templatesData);
            setEvents(eventsRes.events);
            setGroups(groupsData);
            await fetchLogs(1);
        } catch (error) {
            toast.error("Failed to load email data");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchLogs = async (page: number) => {
        try {
            const data = await emailsApi.getLogs({ page, limit: 15 });
            setLogs(data.logs);
            setPagination({
                total: data.total,
                pages: data.pages,
                currentPage: data.currentPage
            });
        } catch (error) {
            toast.error("Failed to fetch logs");
        }
    };

    const handleSendEmail = async () => {
        // Validation
        if (!sendData.templateId && (!sendData.customSubject || !sendData.customBody)) {
            toast.error("Please select a template or provide custom subject and body");
            return;
        }

        setIsSending(true);
        try {
            const payload = {
                templateId: sendData.templateId !== "none" ? sendData.templateId : undefined,
                paymentStatus: sendData.paymentStatus !== "all" ? sendData.paymentStatus : undefined,
                eventId: sendData.eventId !== "all" ? sendData.eventId : undefined,
                groupId: sendData.groupId !== "all" ? sendData.groupId : undefined,
                customSubject: sendData.templateId === "none" ? sendData.customSubject : undefined,
                customBody: sendData.templateId === "none" ? sendData.customBody : undefined
            };


            const res = await emailsApi.sendBulk(payload);
            toast.success(res.message);

            // Refresh logs after a delay
            setTimeout(() => fetchLogs(1), 2000);

            // Reset send data
            setSendData({
                templateId: "",
                paymentStatus: "all",
                eventId: "all",
                groupId: "all",
                customSubject: "",
                customBody: ""
            });

        } catch (error: any) {
            toast.error(error.message || "Failed to send emails");
        } finally {
            setIsSending(false);
        }
    };

    const handleSaveTemplate = async () => {
        if (!templateForm.name || !templateForm.subject || !templateForm.body) {
            toast.error("Template name, subject, and body are required");
            return;
        }

        setIsSavingTemplate(true);
        try {
            if (editingTemplateId) {
                await emailsApi.updateTemplate(editingTemplateId, templateForm);
                toast.success("Template updated successfully");
            } else {
                await emailsApi.createTemplate(templateForm);
                toast.success("Template created successfully");
            }
            setIsTemplateDialogOpen(false);
            const templatesData = await emailsApi.getTemplates();
            setTemplates(templatesData);
            setTemplateForm({ name: "", subject: "", body: "", category: "general" });
            setEditingTemplateId(null);
        } catch (error: any) {
            toast.error(error.message || "Failed to save template");
        } finally {
            setIsSavingTemplate(false);
        }
    };

    const handleDeleteTemplate = async (id: string) => {
        if (!confirm("Are you sure you want to delete this template?")) return;
        try {
            await emailsApi.deleteTemplate(id);
            toast.success("Template deleted");
            setTemplates(templates.filter(t => t.id !== id));
        } catch (error) {
            toast.error("Failed to delete template");
        }
    };

    const openEditTemplate = (template: EmailTemplate) => {
        setTemplateForm({
            name: template.name,
            subject: template.subject,
            body: template.body,
            category: template.category
        });
        setEditingTemplateId(template.id);
        setIsTemplateDialogOpen(true);
    };

    // Group Management Handlers
    const handleSaveGroup = async () => {
        if (!groupForm.name) {
            toast.error("Group name is required");
            return;
        }

        setIsSavingGroup(true);
        try {
            if (editingGroupId) {
                // Not implemented in API yet, but let's assume we can update group name/desc
                // For now, let's just focus on create/delete/members
                toast.error("Updating group info not fully implemented");
            } else {
                await emailsApi.createGroup(groupForm);
                toast.success("Group created successfully");
            }
            setIsGroupDialogOpen(false);
            const groupsData = await emailsApi.getGroups();
            setGroups(groupsData);
            setGroupForm({ name: "", description: "" });
            setEditingGroupId(null);
        } catch (error: any) {
            toast.error(error.message || "Failed to save group");
        } finally {
            setIsSavingGroup(false);
        }
    };

    const handleDeleteGroup = async (id: string) => {
        if (!confirm("Are you sure you want to delete this group?")) return;
        try {
            await emailsApi.deleteGroup(id);
            toast.success("Group deleted");
            setGroups(groups.filter(g => g.id !== id));
        } catch (error) {
            toast.error("Failed to delete group");
        }
    };

    const openManageMembers = async (group: UserGroup) => {
        setEditingGroupId(group.id);
        setIsManageMembersOpen(true);
        setIsFetchingUsers(true);
        try {
            const [members, allUsersData] = await Promise.all([
                emailsApi.getGroupMembers(group.id),
                adminApi.getUsers()
            ]);
            setSelectedGroupMembers(members);
            setAllUsers(allUsersData);
        } catch (error) {
            toast.error("Failed to load members");
        } finally {
            setIsFetchingUsers(false);
        }
    };

    const handleToggleMember = async (userId: string, isMember: boolean) => {
        if (!editingGroupId) return;

        try {
            if (isMember) {
                await emailsApi.removeMembers(editingGroupId, [userId]);
                setSelectedGroupMembers(selectedGroupMembers.filter(m => m.id !== userId));
            } else {
                await emailsApi.addMembers(editingGroupId, [userId]);
                const user = allUsers.find(u => u.id === userId);
                if (user) setSelectedGroupMembers([...selectedGroupMembers, user]);
            }
            toast.success(isMember ? "Member removed" : "Member added");
        } catch (error) {
            toast.error("Update failed");
        }
    };


    return (
        <AdminLayout>
            <div className="space-y-6 max-w-7xl mx-auto pb-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black italic uppercase tracking-tighter">Email <span className="text-primary">Management</span></h1>
                        <p className="text-muted-foreground">Send bulk emails, manage templates, and track delivery status.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={() => {
                                setTemplateForm({ name: "", subject: "", body: "", category: "general" });
                                setEditingTemplateId(null);
                                setIsTemplateDialogOpen(true);
                            }}
                            className="rounded-full px-6"
                        >
                            <Plus className="w-4 h-4 mr-2" /> New Template
                        </Button>
                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-4 rounded-[1.5rem] p-1 bg-muted/30">
                        <TabsTrigger value="send" className="rounded-2xl flex items-center gap-2">
                            <Send className="w-4 h-4" /> Send Email
                        </TabsTrigger>
                        <TabsTrigger value="groups" className="rounded-2xl flex items-center gap-2">
                            <Users className="w-4 h-4" /> User Groups
                        </TabsTrigger>
                        <TabsTrigger value="templates" className="rounded-2xl flex items-center gap-2">
                            <FileText className="w-4 h-4" /> Templates
                        </TabsTrigger>
                        <TabsTrigger value="logs" className="rounded-2xl flex items-center gap-2">
                            <History className="w-4 h-4" /> Success Logs
                        </TabsTrigger>

                    </TabsList>

                    <TabsContent value="send" className="mt-6">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            <div className="lg:col-span-12">
                                <Card className="border-white/5 bg-muted/20 backdrop-blur-md rounded-3xl">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Users className="w-5 h-5 text-primary" />
                                            Bulk Campaign Setup
                                        </CardTitle>
                                        <CardDescription>Configure filters and content for your email blast.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="space-y-2">
                                                <Label>Select Template</Label>
                                                <Select
                                                    value={sendData.templateId}
                                                    onValueChange={(v) => setSendData({ ...sendData, templateId: v })}
                                                >
                                                    <SelectTrigger className="rounded-xl">
                                                        <SelectValue placeholder="Choose a template..." />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="none">-- Use Custom Content --</SelectItem>
                                                        {templates.map(t => (
                                                            <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Filter by Payment Status</Label>
                                                <Select
                                                    value={sendData.paymentStatus}
                                                    onValueChange={(v) => setSendData({ ...sendData, paymentStatus: v })}
                                                >
                                                    <SelectTrigger className="rounded-xl">
                                                        <SelectValue placeholder="All Users" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="all">All Registered</SelectItem>
                                                        <SelectItem value="completed">Paid Users</SelectItem>
                                                        <SelectItem value="pending">Unpaid (Pending)</SelectItem>
                                                        <SelectItem value="pending_verification">Pending Verification</SelectItem>
                                                        <SelectItem value="failed">Payment Failed</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Filter by Event</Label>
                                                <Select
                                                    value={sendData.eventId}
                                                    onValueChange={(v) => {
                                                        setSendData({ ...sendData, eventId: v, groupId: "all" });
                                                    }}
                                                >
                                                    <SelectTrigger className="rounded-xl">
                                                        <SelectValue placeholder="All Events" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="all">All Events</SelectItem>
                                                        {events.map(e => (
                                                            <SelectItem key={e.id} value={e.id}>{e.title}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="space-y-2">
                                                <Label>OR Target Manual Group</Label>
                                                <Select
                                                    value={sendData.groupId}
                                                    onValueChange={(v) => {
                                                        setSendData({ ...sendData, groupId: v, eventId: "all", paymentStatus: "all" });
                                                    }}
                                                >
                                                    <SelectTrigger className="rounded-xl border-primary/20">
                                                        <SelectValue placeholder="Select a group..." />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="all">-- No Group Selected --</SelectItem>
                                                        {groups.map(g => (
                                                            <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>


                                        {sendData.templateId === "none" && (
                                            <div className="space-y-4 animate-in fade-in slide-in-from-top-4">
                                                <div className="space-y-2">
                                                    <Label>Subject</Label>
                                                    <Input
                                                        value={sendData.customSubject}
                                                        onChange={(e) => setSendData({ ...sendData, customSubject: e.target.value })}
                                                        placeholder="Email subject line"
                                                        className="rounded-xl"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Body (HTML Supported)</Label>
                                                    <Textarea
                                                        value={sendData.customBody}
                                                        onChange={(e) => setSendData({ ...sendData, customBody: e.target.value })}
                                                        placeholder="Write your email content here..."
                                                        className="min-h-[200px] rounded-2xl font-mono text-sm"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {sendData.templateId && sendData.templateId !== "none" && (
                                            <div className="p-4 bg-primary/5 border border-primary/10 rounded-2xl flex gap-3">
                                                <AlertCircle className="w-5 h-5 text-primary shrink-0" />
                                                <div className="text-sm">
                                                    <p className="font-bold">Using Template: {templates.find(t => t.id === sendData.templateId)?.name}</p>
                                                    <p className="text-muted-foreground mt-1">
                                                        This template will be personalized with {"{{user_name}}"} if present in the body.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                    <CardFooter className="flex justify-between border-t border-white/5 pt-6">
                                        <div className="text-xs text-muted-foreground flex items-center gap-1 italic">
                                            <AlertCircle className="w-3 h-3" /> Mass sending might take several minutes.
                                        </div>
                                        <Button
                                            onClick={handleSendEmail}
                                            disabled={isSending}
                                            className="rounded-full px-8 h-12 font-bold uppercase tracking-widest text-xs"
                                        >
                                            {isSending ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...
                                                </>
                                            ) : (
                                                <>
                                                    Start Delivery Campaign <Send className="w-4 h-4 ml-2" />
                                                </>
                                            )}
                                        </Button>
                                    </CardFooter>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="groups" className="mt-6">
                        <div className="space-y-6">
                            <Card className="border-white/5 bg-muted/20 rounded-3xl">
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle>Manual User Groups</CardTitle>
                                        <CardDescription>Create segments of students regardless of their event registration.</CardDescription>
                                    </div>
                                    <Button onClick={() => setIsGroupDialogOpen(true)} className="rounded-full">
                                        <Plus className="w-4 h-4 mr-2" /> New Group
                                    </Button>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="border-white/5">
                                                <TableHead>Group Name</TableHead>
                                                <TableHead>Description</TableHead>
                                                <TableHead>Last Updated</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {groups.map((group) => (
                                                <TableRow key={group.id} className="border-white/5 hover:bg-white/5">
                                                    <TableCell className="font-bold">{group.name}</TableCell>
                                                    <TableCell className="text-muted-foreground text-sm">{group.description || '-'}</TableCell>
                                                    <TableCell className="text-xs">{format(new Date(group.updatedAt), "MMM d, yyyy")}</TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="rounded-xl"
                                                                onClick={() => openManageMembers(group)}
                                                            >
                                                                <Users className="w-3.5 h-3.5 mr-2" /> Members
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 rounded-full text-destructive"
                                                                onClick={() => handleDeleteGroup(group.id)}
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                            {groups.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground italic">
                                                        No groups created yet.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="templates" className="mt-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {templates.map((template) => (
                                <Card key={template.id} className="border-white/5 bg-muted/20 rounded-3xl group overflow-hidden transition-all hover:bg-muted/30">
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <Badge variant="secondary" className="rounded-md uppercase tracking-tighter text-[10px]">
                                                {template.category}
                                            </Badge>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" onClick={() => openEditTemplate(template)}>
                                                    <Pencil className="w-3 h-3" />
                                                </Button>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full text-destructive" onClick={() => handleDeleteTemplate(template.id)}>
                                                    <Trash2 className="w-3 h-3" />
                                                </Button>
                                            </div>
                                        </div>
                                        <CardTitle className="text-lg mt-2">{template.name}</CardTitle>
                                        <CardDescription className="line-clamp-1">{template.subject}</CardDescription>
                                    </CardHeader>
                                    <CardFooter className="pt-0">
                                        <p className="text-[10px] text-muted-foreground font-mono">
                                            Created: {format(new Date(template.createdAt), "MMM d, yyyy")}
                                        </p>
                                    </CardFooter>
                                </Card>
                            ))}

                            <button
                                onClick={() => {
                                    setTemplateForm({ name: "", subject: "", body: "", category: "general" });
                                    setEditingTemplateId(null);
                                    setIsTemplateDialogOpen(true);
                                }}
                                className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-white/10 rounded-3xl hover:border-primary/50 hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary min-h-[160px]"
                            >
                                <Plus className="w-8 h-8 mb-2" />
                                <span className="font-bold text-sm uppercase tracking-widest">Add Template</span>
                            </button>
                        </div>
                    </TabsContent>

                    <TabsContent value="logs" className="mt-6">
                        <Card className="border-white/5 bg-muted/20 rounded-3xl overflow-hidden">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Delivery Logs</CardTitle>
                                    <CardDescription>History of all emails sent through the system.</CardDescription>
                                </div>
                                <Button variant="outline" size="sm" onClick={() => fetchLogs(1)} className="rounded-xl">
                                    Refresh
                                </Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent border-white/5">
                                            <TableHead>Recipient</TableHead>
                                            <TableHead>Subject</TableHead>
                                            <TableHead>Template</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Sent At</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {logs.map((log) => (
                                            <TableRow key={log.id} className="border-white/5 hover:bg-white/5">
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-sm">{log.User?.name || 'Manual'}</span>
                                                        <span className="text-xs text-muted-foreground">{log.recipientEmail}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="max-w-[200px] truncate">{log.subject}</TableCell>
                                                <TableCell>
                                                    {log.EmailTemplate?.name ? (
                                                        <Badge variant="outline" className="text-[10px]">{log.EmailTemplate.name}</Badge>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground italic">Custom</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {log.status === 'sent' ? (
                                                        <div className="flex items-center text-green-500 gap-1.5 font-bold text-xs">
                                                            <CheckCircle2 className="w-3 h-3" /> Delivered
                                                        </div>
                                                    ) : log.status === 'failed' ? (
                                                        <div className="flex items-center text-destructive gap-1.5 font-bold text-xs" title={log.error || ""}>
                                                            <XCircle className="w-3 h-3" /> Failed
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center text-blue-500 gap-1.5 font-bold text-xs uppercase tracking-tighter">
                                                            <Eye className="w-3 h-3" /> {log.status}
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex flex-col items-end">
                                                        <span className="text-sm font-medium">{format(new Date(log.sentAt), "MMM d HH:mm")}</span>
                                                        <span className="text-[10px] text-muted-foreground">{format(new Date(log.sentAt), "yyyy")}</span>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {logs.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground italic">
                                                    No delivery records found.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                            {pagination.pages > 1 && (
                                <CardFooter className="flex items-center justify-center p-4 border-t border-white/5">
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={pagination.currentPage === 1}
                                            onClick={() => fetchLogs(pagination.currentPage - 1)}
                                        >
                                            Previous
                                        </Button>
                                        <span className="flex items-center px-4 text-xs font-medium">
                                            Page {pagination.currentPage} of {pagination.pages}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={pagination.currentPage === pagination.pages}
                                            onClick={() => fetchLogs(pagination.currentPage + 1)}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </CardFooter>
                            )}
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Template Dialog */}
            <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2.5rem]">
                    <DialogHeader>
                        <DialogTitle>{editingTemplateId ? "Edit Template" : "Create New Template"}</DialogTitle>
                        <DialogDescription>
                            Design your email template with placeholders like {"{{user_name}}"}.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Internal Name</Label>
                                <Input
                                    value={templateForm.name}
                                    onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                                    placeholder="e.g., Payment Reminder"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Category</Label>
                                <Select
                                    value={templateForm.category}
                                    onValueChange={(v) => setTemplateForm({ ...templateForm, category: v })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="general">General</SelectItem>
                                        <SelectItem value="payment_reminder">Payment Reminder</SelectItem>
                                        <SelectItem value="announcement">Announcement</SelectItem>
                                        <SelectItem value="confirmation">Confirmation</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Email Subject</Label>
                            <Input
                                value={templateForm.subject}
                                onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })}
                                placeholder="What recipients will see in their inbox"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Email Body (HTML)</Label>
                            <Textarea
                                value={templateForm.body}
                                onChange={(e) => setTemplateForm({ ...templateForm, body: e.target.value })}
                                placeholder="HTML content..."
                                className="min-h-[300px] font-mono text-sm"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveTemplate} disabled={isSavingTemplate}>
                            {isSavingTemplate ? "Saving..." : "Save Template"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Group Dialog */}
            <Dialog open={isGroupDialogOpen} onOpenChange={setIsGroupDialogOpen}>
                <DialogContent className="rounded-[2.5rem]">
                    <DialogHeader>
                        <DialogTitle>Create New Group</DialogTitle>
                        <DialogDescription>
                            Create a custom segment for targeted emails.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Group Name</Label>
                            <Input
                                value={groupForm.name}
                                onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                                placeholder="e.g., Final Year Students"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea
                                value={groupForm.description}
                                onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
                                placeholder="Describe the purpose of this group..."
                                className="min-h-[100px]"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsGroupDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveGroup} disabled={isSavingGroup}>
                            {isSavingGroup ? "Saving..." : "Create Group"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Manage Members Dialog */}
            <Dialog open={isManageMembersOpen} onOpenChange={setIsManageMembersOpen}>
                <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col rounded-[2.5rem]">
                    <DialogHeader>
                        <DialogTitle>Manage Group Members</DialogTitle>
                        <DialogDescription>
                            Add or remove students from this group.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="px-1 py-4 space-y-4 flex-1 overflow-hidden flex flex-col">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                value={userSearchTerm}
                                onChange={(e) => setUserSearchTerm(e.target.value)}
                                placeholder="Search students by name or email..."
                                className="pl-10 rounded-xl"
                            />
                        </div>

                        <div className="border border-white/5 rounded-2xl flex-1 overflow-y-auto bg-black/20">
                            {isFetchingUsers ? (
                                <div className="p-8 flex items-center justify-center">
                                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10">
                                        <TableRow className="border-white/5">
                                            <TableHead>Student</TableHead>
                                            <TableHead>Department</TableHead>
                                            <TableHead className="text-right">Action</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {allUsers
                                            .filter(u =>
                                                u.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                                                u.email.toLowerCase().includes(userSearchTerm.toLowerCase())
                                            )
                                            .map((user) => {
                                                const isMember = selectedGroupMembers.some(m => m.id === user.id);
                                                return (
                                                    <TableRow key={user.id} className="border-white/5">
                                                        <TableCell>
                                                            <div className="flex flex-col">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-medium text-sm">{user.name}</span>
                                                                    <Badge variant="outline" className="text-[8px] h-4 leading-none uppercase px-1.5 opacity-70">
                                                                        {user.role}
                                                                    </Badge>
                                                                </div>
                                                                <span className="text-[10px] text-muted-foreground">{user.email}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-xs uppercase">{user.department || '-'}</TableCell>
                                                        <TableCell className="text-right">
                                                            <Button
                                                                size="sm"
                                                                variant={isMember ? "destructive" : "default"}
                                                                className="rounded-lg h-8 px-3 text-[10px] uppercase font-bold"
                                                                onClick={() => handleToggleMember(user.id, isMember)}
                                                            >
                                                                {isMember ? "Remove" : "Add"}
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                    </TableBody>
                                </Table>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="pt-4 border-t border-white/5">
                        <Button className="rounded-full px-8" onClick={() => setIsManageMembersOpen(false)}>
                            Done
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </AdminLayout>
    );
};

export default AdminEmailManagement;
