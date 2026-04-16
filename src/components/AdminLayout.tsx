import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  Calendar,
  Users,
  QrCode,
  Settings,
  LogOut,
  Mail,
  Menu,
  X,
  Home,
  Globe,
  Sparkles,
  Image as ImageIcon,
  Video,
  Ticket,
  Archive,
  UserCheck,
  CreditCard,
  Send,
  ChevronLeft,
  ChevronRight,
  Terminal,
  FileSpreadsheet,
  Handshake
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

const LOGO_URL = "https://res.cloudinary.com/dwkelokhv/image/upload/f_auto,q_auto,w_800/v1770837165/krivvas26-logo_zoyxul.png";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Close mobile sidebar on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  if (!user || (user.role !== 'super_admin' && user.role !== 'event_admin' && user.role !== 'accounts' && user.role !== 'coordinator' && user.role !== 'developer')) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuGroups = [
    {
      label: "Admin Hub",
      items: [
        { title: "Dashboard", icon: LayoutDashboard, path: "/admin", roles: ["event_admin", "super_admin", "accounts", "developer"] },
        { title: "Traffic Insights", icon: Globe, path: "/admin/traffic", roles: ["super_admin", "developer"] },
        { title: "Accounts Summary", icon: CreditCard, path: "/admin/accounts", roles: ["super_admin", "accounts", "developer"] },
      ]
    },
    {
      label: "Festival Content",
      items: [
        { title: "Manage Events", icon: Calendar, path: "/admin/events", roles: ["event_admin", "super_admin"] },
        { title: "Gallery Hub", icon: ImageIcon, path: "/admin/gallery", roles: ["super_admin"] },
        { title: "Coordinators", icon: Users, path: "/admin/coordinators", roles: ["super_admin"] },
        { title: "Hero Settings", icon: Video, path: "/admin/hero", roles: ["super_admin"] },
        { title: "Sponsors", icon: Handshake, path: "/admin/sponsors", roles: ["super_admin"] },
        { title: "Feedback", icon: Sparkles, path: "/admin/feedback", roles: ["super_admin"] },
      ]
    },
    {
      label: "Participant Hub",
      items: [
        { title: "All Registrations", icon: Ticket, path: "/admin/registrations", roles: ["super_admin", "accounts"] },
        { title: "Export Students", icon: FileSpreadsheet, path: "/admin/export-students", roles: ["super_admin", "accounts", "event_admin", "coordinator"] },
        { title: "Archives", icon: Archive, path: "/admin/archives", roles: ["super_admin", "accounts"] },
      ]
    },
    {
      label: "Venue & Gate",
      items: [
        { title: "Gate Check-in", icon: QrCode, path: "/admin/check-in", roles: ["event_admin", "super_admin", "coordinator"] },
        { title: "Attendees List", icon: UserCheck, path: "/admin/attendees", roles: ["event_admin", "super_admin", "coordinator"] },
      ]
    },
    {
      label: "Communication",
      items: [
        { title: "Email Hub", icon: Mail, path: "/admin/email-management", roles: ["super_admin", "accounts", "developer"] },
      ]
    },
    {
      label: "System Control",
      items: [
        { title: "User Management", icon: Users, path: "/admin/users", roles: ["super_admin"] },
        { title: "Payment Setup", icon: CreditCard, path: "/admin/razorpay", roles: ["super_admin", "accounts"] },
        { title: "Global Settings", icon: Settings, path: "/admin/settings", roles: ["super_admin", "developer"] },
        { title: "Dev Console", icon: Terminal, path: "/admin/developer", roles: ["super_admin", "developer"] },
      ]
    }
  ];

  const filteredGroups = menuGroups.map(group => ({
    ...group,
    items: group.items.filter(item => item.roles.includes(user?.role || ""))
  })).filter(group => group.items.length > 0);

  const SidebarContent = ({ isCollapsed = false }: { isCollapsed?: boolean }) => (
    <div className="flex flex-col h-full py-4">
      <div className={`px-6 py-2 flex items-center gap-3 mb-6 ${isCollapsed ? 'justify-center px-0' : ''}`}>
        <img src={LOGO_URL} alt="Logo" className="w-8 h-8 object-contain" />
        {!isCollapsed && <span className="font-bold text-xl tracking-tight text-white">KRIVVAS Admin</span>}
      </div>

      {!isCollapsed && user && (
        <div className="px-6 mb-8">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-white/5 shadow-inner">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1 opacity-70">Logged in as</p>
            <h4 className="font-black text-sm text-foreground truncate">{user.name}</h4>
            <div className="flex items-center gap-1.5 mt-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_5px_rgba(73,255,0,0.8)]" />
              <span className="text-[10px] font-black uppercase tracking-tighter text-primary/80">
                {user.role.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 space-y-6 overflow-y-auto custom-scrollbar">
        {filteredGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            {!isCollapsed && (
              <h3 className="px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/50 mb-2">
                {group.label}
              </h3>
            )}
            {group.items.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 group ${location.pathname === item.path
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                    : "hover:bg-accent/50 text-muted-foreground hover:text-foreground"
                  } ${isCollapsed ? 'justify-center p-2' : ''}`}
                title={isCollapsed ? item.title : ""}
              >
                <item.icon className={`w-5 h-5 ${location.pathname === item.path ? "text-white" : "group-hover:text-primary transition-colors"}`} />
                {!isCollapsed && <span className="font-medium text-sm">{item.title}</span>}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      <div className="px-3 mt-auto pt-4 border-t border-border/50">
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 w-full p-2.5 rounded-xl text-destructive hover:bg-destructive/10 transition-all duration-200 group ${isCollapsed ? 'justify-center' : ''}`}
        >
          <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
          {!isCollapsed && <span className="font-medium text-sm">Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col border-r bg-card/50 backdrop-blur-xl transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <SidebarContent isCollapsed={!isSidebarOpen} />

        {/* Collapse Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!isSidebarOpen)}
          className="absolute -right-3 top-20 bg-primary text-primary-foreground rounded-full p-1 shadow-lg z-50 hover:scale-110 transition-transform"
        >
          {isSidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b bg-background/80 backdrop-blur-md flex items-center justify-between px-4 md:px-8 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            {/* Mobile Menu */}
            <div className="md:hidden">
              <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-72 bg-card">
                  <div className="sr-only">
                    <SheetHeader>
                      <SheetTitle>Admin Navigation</SheetTitle>
                      <SheetDescription>Access admin dashboard, events, and settings.</SheetDescription>
                    </SheetHeader>
                  </div>
                  <SidebarContent />
                </SheetContent>
              </Sheet>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-full border-primary/20 hover:border-primary/50 text-xs h-8"
              onClick={() => navigate("/")}
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Main Site</span>
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-accent/50 border border-border/50">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold leading-none mb-1">{user.name}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">{user.role.replace('_', ' ')}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs shadow-md shadow-primary/20">
                {user.name.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Content Viewport */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden bg-muted/20">
          <div className="container mx-auto p-4 md:p-8 max-w-7xl">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
