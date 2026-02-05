 import { motion } from "framer-motion";
 import {
   QrCode,
   Users,
   CreditCard,
   BarChart3,
   Shield,
   Zap,
 } from "lucide-react";
 
 const features = [
   {
     icon: QrCode,
     title: "QR Check-in",
     description:
       "Seamless event check-in with QR codes. No more long queues or manual registrations.",
     color: "primary",
   },
   {
     icon: Users,
     title: "Team Management",
     description:
       "Create and manage teams effortlessly. Approve members, assign roles, and collaborate.",
     color: "secondary",
   },
   {
     icon: CreditCard,
     title: "Easy Payments",
     description:
       "Secure payment processing with instant confirmation and digital receipts.",
     color: "accent",
   },
   {
     icon: BarChart3,
     title: "Live Analytics",
     description:
       "Real-time dashboards for event organizers to track registrations and attendance.",
     color: "festival-pink",
   },
   {
     icon: Shield,
     title: "Role-Based Access",
     description:
       "Students, Event Admins, and Super Admins - each with tailored permissions.",
     color: "success",
   },
   {
     icon: Zap,
     title: "Instant Updates",
     description:
       "Get notified about event changes, deadlines, and important announcements.",
     color: "primary",
   },
 ];
 
 const colorClasses: Record<string, string> = {
   primary: "bg-primary/10 text-primary glow-primary",
   secondary: "bg-secondary/10 text-secondary",
   accent: "bg-accent/10 text-accent glow-accent",
   "festival-pink": "bg-festival-pink/10 text-festival-pink glow-pink",
   success: "bg-success/10 text-success",
 };
 
 const FeaturesSection = () => {
   return (
     <section id="features" className="py-24 relative gradient-hero">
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
             Why KRIVVAS'26
           </span>
           <h2 className="text-4xl md:text-5xl font-bold mb-4">
             Everything You Need
           </h2>
           <p className="text-muted-foreground max-w-2xl mx-auto">
             A complete event management platform designed for students,
             organizers, and administrators.
           </p>
         </motion.div>
 
         {/* Features Grid */}
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {features.map((feature, index) => (
             <motion.div
               key={feature.title}
               initial={{ opacity: 0, y: 30 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.6, delay: index * 0.1 }}
               whileHover={{ y: -5 }}
               className="group p-6 rounded-2xl glass hover:border-primary/50 transition-all duration-300"
             >
               <div
                 className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 ${
                   colorClasses[feature.color]
                 }`}
               >
                 <feature.icon className="w-7 h-7" />
               </div>
               <h3 className="text-xl font-semibold mb-3 text-foreground">
                 {feature.title}
               </h3>
               <p className="text-muted-foreground leading-relaxed">
                 {feature.description}
               </p>
             </motion.div>
           ))}
         </div>
       </div>
     </section>
   );
 };
 
 export default FeaturesSection;