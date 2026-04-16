import { useState, useEffect, useRef } from "react";
import { Menu, X, Sparkles, LogOut, User as UserIcon, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const LOGO_URL = "https://res.cloudinary.com/dwkelokhv/image/upload/f_auto,q_auto,w_800/v1770837165/krivvas26-logo_zoyxul.png";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Events", href: "/events" },
  { name: "Gallery", href: "/gallery" },
  { name: "Organising", href: "/#coordinators" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navReady, setNavReady] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();

  // Trigger slide-down on mount (replaces framer initial/animate)
  useEffect(() => {
    requestAnimationFrame(() => setNavReady(true));
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      if (isOpen && window.scrollY > 20) {
        setIsOpen(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isOpen]);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${
          navReady ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
        } ${
          scrolled ? "py-2 bg-background/80 backdrop-blur-xl border-b border-white/5 shadow-2xl" : "py-4 bg-transparent"
        }`}
      >
        <div className="container mx-auto px-4">
          <div className={`flex items-center justify-between transition-all duration-300 ${scrolled ? "h-16 md:h-20" : "h-24 md:h-32"}`}>
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center group"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-primary/10 blur-xl rounded-full animate-pulse-glow" />
                <img 
                  src={LOGO_URL} 
                  alt="KRIVVAS'26 Logo" 
                  width={128}
                  height={128}
                  decoding="async"
                  className="h-16 md:h-24 lg:h-32 w-auto cursor-pointer relative z-10 transition-transform duration-500 group-hover:scale-105" 
                />
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-2 py-1 backdrop-blur-md">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href || (link.href.startsWith("/#") && location.hash === link.href.substring(1));
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    className={`relative px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 rounded-full font-heading ${
                      isActive ? "text-white" : "text-muted-foreground hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <div className="absolute inset-0 bg-primary/20 border border-primary/30 rounded-full -z-10 transition-all duration-300" />
                    )}
                    {link.name}
                  </Link>
                );
              })}
            </div>

            {/* CTA Buttons / User Menu */}
            <div className="hidden md:flex items-center gap-4">
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2 rounded-full border-white/20 bg-white/5 hover:bg-white/10 backdrop-blur-md">
                      <UserIcon className="w-4 h-4 text-primary" />
                      <span className="max-w-[100px] truncate">{user?.name}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 glass border-white/10">
                    <DropdownMenuLabel className="font-bold flex items-center gap-2 text-primary">
                      <Sparkles className="w-4 h-4" />
                      My Account
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem asChild className="cursor-pointer focus:bg-primary/20">
                      <Link to="/dashboard" className="w-full">My Registrations</Link>
                    </DropdownMenuItem>
                    {(user?.role === 'super_admin' || user?.role === 'event_admin' || user?.role === 'coordinator' || user?.role === 'accounts') && (
                      <DropdownMenuItem asChild className="cursor-pointer focus:bg-primary/20">
                        <Link to={user?.role === 'coordinator' ? "/admin/check-in" : "/admin"} className="w-full">
                          {user?.role === 'coordinator' ? 'Coordinator Panel' : 'Admin Panel'}
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem onClick={() => logout()} className="text-destructive cursor-pointer focus:bg-destructive/10">
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-3">
                  <Button variant="ghost" asChild className="text-white hover:bg-white/5 rounded-full px-6">
                    <Link to="/login">Login</Link>
                  </Button>
                  <Button variant="hero" size="lg" asChild className="rounded-full px-8 shadow-lg shadow-primary/20 group relative overflow-hidden">
                    <Link to="/register">
                      <span className="relative z-10 flex items-center gap-2">
                        Register Now
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                      <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
                    </Link>
                  </Button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-white w-12 h-12 flex items-center justify-center bg-white/5 border border-white/10 rounded-full backdrop-blur-md shadow-xl active:scale-90 active:bg-white/10 transition-all font-black"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X size={22} strokeWidth={3} /> : <Menu size={22} strokeWidth={3} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu — CSS transitions instead of AnimatePresence */}
      <div
        className={`md:hidden fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 overflow-y-auto transition-all duration-300 ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        }`}
      >
        {/* Backdrop */}
        <div 
          className={`fixed inset-0 bg-black/80 backdrop-blur-[100px] z-[101] transition-opacity duration-300 ${
            isOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setIsOpen(false)}
        />

        {/* Mobile Menu Header */}
        <div className="fixed top-0 left-0 right-0 p-5 md:p-6 flex justify-between items-center z-[110]">
          <Link to="/" onClick={() => setIsOpen(false)}>
            <img src={LOGO_URL} alt="Logo" className="h-10 md:h-14 w-auto drop-shadow-[0_0_15px_rgba(73,255,0,0.3)]" />
          </Link>
          <button
            className="w-12 h-12 flex items-center justify-center bg-white/10 border border-white/20 rounded-full backdrop-blur-xl text-white shadow-2xl hover:bg-white/20 active:scale-90 transition-all font-bold"
            onClick={() => setIsOpen(false)}
          >
            <X size={24} strokeWidth={3} />
          </button>
        </div>

        {/* Menu Content Card */}
        <div
          className={`relative z-[110] w-full max-w-sm bg-black/40 backdrop-blur-3xl border border-white/10 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] overflow-hidden my-auto mx-4 transition-all duration-300 ${
            isOpen ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 translate-y-4"
          }`}
        >
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link, idx) => {
              const isActive = location.pathname === link.href || (link.href.startsWith("/#") && location.hash === link.href.substring(1));
              return (
                <div
                  key={link.name}
                  className={`transition-all duration-300 ${isOpen ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-5"}`}
                  style={{ transitionDelay: isOpen ? `${idx * 75}ms` : "0ms" }}
                >
                  <Link
                    to={link.href}
                    className={`flex items-center justify-between text-[1.2rem] md:text-[1.4rem] font-bold transition-all py-3 px-5 md:px-6 rounded-2xl group font-heading uppercase tracking-tight ${
                      isActive ? "text-primary bg-primary/10 border border-primary/20" : "text-white/70 hover:text-white hover:bg-white/5"
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    {link.name}
                    <ChevronRight className={`w-5 h-5 transition-all ${isActive ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"} text-primary`} />
                  </Link>
                </div>
              );
            })}
            
            <div className="mt-4 pt-4 border-t border-white/5 flex flex-col gap-3">
              {isAuthenticated ? (
                <div className="space-y-3">
                  <div className="px-4 py-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-3 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-2 opacity-50">
                      <Sparkles className="w-8 h-8 text-primary/20" />
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-black font-black text-xl shadow-lg">
                        {user?.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] text-primary font-black uppercase tracking-[0.2em] leading-none mb-1.5 opacity-80">Online Session</p>
                        <h4 className="text-lg font-bold text-white truncate font-heading">{user?.name}</h4>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                       <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Access Role</span>
                       <span className="px-3 py-1 rounded-full bg-primary text-black text-[9px] font-black uppercase tracking-wider shadow-[0_0_15px_rgba(73,255,0,0.3)]">
                        {user?.role.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    <Button variant="outline" className="w-full rounded-xl md:rounded-2xl h-12 md:h-14 text-[11px] font-black bg-white/5 border-white/10 hover:bg-white/10 backdrop-blur-md font-heading uppercase tracking-widest" asChild onClick={() => setIsOpen(false)}>
                      <Link to="/dashboard">My Registrations</Link>
                    </Button>
                    
                    {(user?.role === 'super_admin' || user?.role === 'event_admin' || user?.role === 'coordinator' || user?.role === 'accounts') && (
                      <Button variant="outline" className="w-full rounded-xl md:rounded-2xl h-12 md:h-14 text-[11px] font-black bg-white/5 border-white/10 hover:bg-white/10 backdrop-blur-md font-heading uppercase tracking-widest" asChild onClick={() => setIsOpen(false)}>
                        <Link to={user?.role === 'coordinator' ? "/admin/check-in" : "/admin"}>{user?.role === 'coordinator' ? 'Coordinator Panel' : 'Admin Panel'}</Link>
                      </Button>
                    )}
                    
                    <Button 
                      variant="destructive" 
                      className="w-full rounded-xl md:rounded-2xl h-12 md:h-14 text-[11px] font-black shadow-xl shadow-destructive/10 active:scale-[0.98] transition-transform font-heading uppercase tracking-widest mt-1" 
                      onClick={() => { logout(); setIsOpen(false); }}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Log Out Session
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <Button variant="ghost" className="w-full rounded-xl h-12 text-sm font-bold border border-white/10 hover:bg-white/5 transition-all" asChild onClick={() => setIsOpen(false)}>
                    <Link to="/login">Login</Link>
                  </Button>
                  <Button variant="hero" className="w-full rounded-xl h-14 text-sm font-black uppercase tracking-widest shadow-2xl shadow-primary/20 font-heading" asChild onClick={() => setIsOpen(false)}>
                    <Link to="/register">Register Now</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;