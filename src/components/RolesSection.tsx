 import { motion } from "framer-motion";
 import { GraduationCap, UserCog, ShieldCheck } from "lucide-react";
 import { Button } from "@/components/ui/button";
 
 const roles = [
   {
     icon: GraduationCap,
     title: "Student",
     description: "Register for events, download QR passes, track your participation, and give feedback.",
     features: [
       "Register for events",
       "View registered events",
       "Download event pass (QR)",
       "Give feedback after events",
       "View participation history",
     ],
     color: "primary",
     cta: "Register as Student",
   },
   {
     icon: UserCog,
     title: "Event Admin",
     description: "Manage your events, check-in students, approve teams, and export data.",
     features: [
       "Edit event details",
       "View registrations",
       "Scan QR for check-in",
       "Manage teams",
       "Export data (CSV/Excel)",
     ],
     color: "secondary",
     cta: "Admin Login",
   },
   {
     icon: ShieldCheck,
     title: "Super Admin",
     description: "Full control over all events, admins, settings, and comprehensive analytics.",
     features: [
       "Create & delete events",
       "Manage Event Admins",
       "Global settings control",
       "Payment & revenue reports",
       "Analytics dashboards",
     ],
     color: "accent",
     cta: "Super Admin Access",
   },
 ];
 
 const colorClasses: Record<string, { bg: string; border: string; icon: string }> = {
   primary: {
     bg: "from-primary/20 to-primary/5",
     border: "border-primary/30 hover:border-primary",
     icon: "text-primary glow-primary",
   },
   secondary: {
     bg: "from-secondary/20 to-secondary/5",
     border: "border-secondary/30 hover:border-secondary",
     icon: "text-secondary",
   },
   accent: {
     bg: "from-accent/20 to-accent/5",
     border: "border-accent/30 hover:border-accent",
     icon: "text-accent glow-accent",
   },
 };
 
 const RolesSection = () => {
   return (
     <section id="about" className="py-24 relative">
       <div className="container mx-auto px-4">
         {/* Section Header */}
         <motion.div
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           transition={{ duration: 0.6 }}
           className="text-center mb-16"
         >
           <span className="inline-block px-4 py-2 rounded-full glass text-sm text-muted-foreground mb-4">
             User Roles
           </span>
           <h2 className="text-4xl md:text-5xl font-bold mb-4">
             Built for <span className="text-gradient">Everyone</span>
           </h2>
           <p className="text-muted-foreground max-w-2xl mx-auto">
             Whether you're a participant, organizer, or administrator - we've
             got you covered with role-specific features.
           </p>
         </motion.div>
 
         {/* Roles Grid */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {roles.map((role, index) => (
             <motion.div
               key={role.title}
               initial={{ opacity: 0, y: 30 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.6, delay: index * 0.15 }}
               whileHover={{ y: -10 }}
               className={`relative p-8 rounded-3xl border-2 ${colorClasses[role.color].border} bg-gradient-to-b ${colorClasses[role.color].bg} backdrop-blur-sm transition-all duration-300`}
             >
               {/* Icon */}
               <div
                 className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 bg-card ${colorClasses[role.color].icon}`}
               >
                 <role.icon className="w-8 h-8" />
               </div>
 
               {/* Title & Description */}
               <h3 className="text-2xl font-bold mb-3 text-foreground">
                 {role.title}
               </h3>
               <p className="text-muted-foreground mb-6">{role.description}</p>
 
               {/* Features List */}
               <ul className="space-y-3 mb-8">
                 {role.features.map((feature) => (
                   <li
                     key={feature}
                     className="flex items-center gap-2 text-sm text-muted-foreground"
                   >
                     <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                     {feature}
                   </li>
                 ))}
               </ul>
 
               {/* CTA Button */}
               <Button
                 variant={index === 0 ? "hero" : "heroOutline"}
                 className="w-full"
               >
                 {role.cta}
               </Button>
             </motion.div>
           ))}
         </div>
       </div>
     </section>
   );
 };
 
 export default RolesSection;