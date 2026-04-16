import { Github, Twitter, Instagram, Linkedin, Mail, MapPin, Phone, Heart, ArrowUp, Sparkles, ChevronRight } from "lucide-react";

const LOGO_URL = "https://res.cloudinary.com/dwkelokhv/image/upload/f_auto,q_auto,w_800/v1770837165/krivvas26-logo_zoyxul.png";

import smtLogo from "@/assets/smt-logo.png";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative pt-32 pb-10 overflow-hidden bg-background">
      {/* Premium Fading Transition */}
      <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-black to-transparent z-10 pointer-events-none" />



      {/* Grid Pattern Background - Fade in from top */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03] bg-[grid] [mask-image:linear-gradient(to_bottom,transparent,black_40%,black_60%,transparent)]"
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      {/* Background Glows shifted to match fade */}
      <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -z-10" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-secondary/10 blur-[120px] rounded-full -z-10 animate-pulse" style={{ animationDelay: '2s' }} />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          {/* Brand */}
          <div className="lg:col-span-1 space-y-6">
            <Link to="/" className="inline-block group relative">
              <div className="absolute -inset-4 bg-primary/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <motion.img
                src={LOGO_URL}
                alt="Logo"
                loading="lazy"
                decoding="async"
                width={128}
                height={128}
                className="h-24 md:h-28 lg:h-32 w-auto transition-transform duration-500 group-hover:scale-110 object-contain relative z-10"
              />
            </Link>
            <p className="text-muted-foreground leading-relaxed max-w-sm">
              An extraordinary fusion of technology and culture. Join us to witness the grand celebration of talent, innovation, and futuristic vision at <span className="text-primary font-semibold">KRIVVAS'26</span>.
            </p>
            <div className="flex gap-4">
              {[
                { icon: Twitter, href: "https://x.com/sonacollege" },
                { icon: Instagram, href: "https://www.instagram.com/smt_club_/" },
                { icon: Linkedin, href: "https://in.linkedin.com/school/sona-college-of-technology/" },
                { icon: Github, href: "https://github.com/kishoresharmaks" }
              ].map((social, i) => (
                <motion.a
                  key={i}
                  href={social.href}
                  whileHover={{ y: -5 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all group relative overflow-hidden shadow-xl"
                >
                  <div className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  <social.icon className="w-5 h-5 relative z-10" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:ml-12">
            <h4 className="font-black text-white text-xs mb-8 flex items-center gap-3 uppercase tracking-[0.2em] font-heading">
              <Sparkles className="w-5 h-5 text-primary" />
              Quick Links
            </h4>
            <ul className="space-y-4">
              {[
                { name: "Home", path: "/" },
                { name: "Events", path: "/events" },
                { name: "Gallery", path: "/gallery" },
                { name: "Register", path: "/register" }
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-muted-foreground hover:text-white transition-all flex items-center gap-2 group w-fit standout-text font-bold text-sm"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/40 group-hover:bg-primary transition-colors" />
                    <span className="relative overflow-hidden uppercase tracking-wider">
                      {link.name}
                      <span className="absolute bottom-0 left-0 w-full h-[1px] bg-primary -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-black text-white text-xs mb-8 flex items-center gap-3 uppercase tracking-[0.2em] font-heading">
              <Mail className="w-5 h-5 text-primary" />
              Get in Touch
            </h4>
            <ul className="space-y-6">
              {[
                { icon: MapPin, text: "Sona College Of Technology", href: "#", label: "Location" },
                { icon: Phone, text: "+91 86105 87389", href: "tel:+918610587389", label: "Phone" },
                { icon: Mail, text: "sonamoderntheatre@gmail.com", href: "mailto:sonamoderntheatre@gmail.com", label: "Email" }
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-4 text-muted-foreground group cursor-pointer hover:text-white transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/10 group-hover:border-primary/30 transition-all">
                    <item.icon className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-primary/60 font-medium uppercase tracking-wider mb-0.5">{item.label}</span>
                    <a href={item.href} className="text-sm leading-tight transition-colors">{item.text}</a>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* SMT Section */}
          <div className="bg-primary/5 border border-primary/10 rounded-3xl p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-32 h-32 bg-primary/20 blur-[60px] rounded-full group-hover:bg-primary/30 transition-colors" />
            <h4 className="font-bold text-white text-lg mb-4 relative z-10">Sona Modern Theatre</h4>
            <p className="text-sm text-muted-foreground mb-8 relative z-10">
              The cultural heartbeat of Sona. Empowering creativity and showcasing artistic excellence since inception.
            </p>
            <div className="flex justify-center relative z-10">
              <motion.img
                src={smtLogo}
                alt="SMT Logo"
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="w-24 h-24 object-contain opacity-90 group-hover:opacity-100 transition-all duration-300 drop-shadow-[0_0_15px_rgba(var(--primary),0.3)]"
              />
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
            <p className="text-sm text-muted-foreground">© 2026 KRIVVAS. All rights reserved.</p>
            {/* <div className="flex gap-6">
              <a href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Privacy Policy</a>
              <a href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Terms of Service</a>
            </div> */}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="flex items-center gap-3 text-sm text-muted-foreground bg-white/5 border border-white/5 px-6 py-3 rounded-2xl backdrop-blur-sm"
            >
              <span>Made with</span>
              <div className="flex items-center gap-1 group">
                <Heart className="w-4 h-4 text-primary fill-primary animate-pulse" />
              </div>
              <span>by</span>
              <span className="text-white font-black tracking-tight uppercase italic">SMT</span>
            </motion.div>

            <motion.a
              href="https://github.com/kishoresharmaks"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.02, y: -2 }}
              className="flex items-center gap-3 p-1 pr-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md group hover:border-primary/50 transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors shadow-[0_0_15px_rgba(73,255,0,0.1)]">
                <Github className="w-5 h-5 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/60 leading-none mb-1">Developer</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white group-hover:text-primary transition-colors">Kishoresharma</span>
                  <span className="w-1 h-1 rounded-full bg-white/20" />
                  <span className="text-[10px] font-bold text-primary px-1.5 py-0.5 rounded-md bg-primary/5">Dept of IT</span>
                </div>
              </div>
            </motion.a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

