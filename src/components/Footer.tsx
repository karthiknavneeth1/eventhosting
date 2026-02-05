 import { Sparkles, Github, Twitter, Instagram, Linkedin } from "lucide-react";
 
 const Footer = () => {
   return (
     <footer className="py-16 border-t border-border">
       <div className="container mx-auto px-4">
         <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
           {/* Brand */}
           <div className="md:col-span-2">
             <div className="flex items-center gap-2 mb-4">
               <Sparkles className="w-8 h-8 text-primary" />
               <span className="text-2xl font-bold text-gradient">
                 KRIVVAS'26
               </span>
             </div>
             <p className="text-muted-foreground max-w-sm mb-6">
               The ultimate tech fest experience. Join thousands of participants
               in celebrating innovation, creativity, and technology.
             </p>
             <div className="flex gap-4">
               <a
                 href="#"
                 className="w-10 h-10 rounded-full glass flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
               >
                 <Twitter className="w-5 h-5" />
               </a>
               <a
                 href="#"
                 className="w-10 h-10 rounded-full glass flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
               >
                 <Instagram className="w-5 h-5" />
               </a>
               <a
                 href="#"
                 className="w-10 h-10 rounded-full glass flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
               >
                 <Linkedin className="w-5 h-5" />
               </a>
               <a
                 href="#"
                 className="w-10 h-10 rounded-full glass flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
               >
                 <Github className="w-5 h-5" />
               </a>
             </div>
           </div>
 
           {/* Quick Links */}
           <div>
             <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
             <ul className="space-y-3">
               {["Home", "Events", "Schedule", "Gallery", "Contact"].map(
                 (link) => (
                   <li key={link}>
                     <a
                       href={`#${link.toLowerCase()}`}
                       className="text-muted-foreground hover:text-foreground transition-colors"
                     >
                       {link}
                     </a>
                   </li>
                 )
               )}
             </ul>
           </div>
 
           {/* Support */}
           <div>
             <h4 className="font-semibold text-foreground mb-4">Support</h4>
             <ul className="space-y-3">
               {["FAQs", "Help Center", "Privacy Policy", "Terms of Service"].map(
                 (link) => (
                   <li key={link}>
                     <a
                       href="#"
                       className="text-muted-foreground hover:text-foreground transition-colors"
                     >
                       {link}
                     </a>
                   </li>
                 )
               )}
             </ul>
           </div>
         </div>
 
         {/* Bottom Bar */}
         <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
           <p className="text-sm text-muted-foreground">
             © 2026 KRIVVAS. All rights reserved.
           </p>
           <p className="text-sm text-muted-foreground">
             Made with ❤️ for innovation
           </p>
         </div>
       </div>
     </footer>
   );
 };
 
 export default Footer;