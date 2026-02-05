 import { useState } from "react";
 import { motion } from "framer-motion";
 import { Menu, X, Sparkles } from "lucide-react";
 import { Button } from "@/components/ui/button";
 
 const navLinks = [
   { name: "Home", href: "#home" },
   { name: "Events", href: "#events" },
   { name: "Features", href: "#features" },
   { name: "About", href: "#about" },
 ];
 
 const Navbar = () => {
   const [isOpen, setIsOpen] = useState(false);
 
   return (
     <motion.nav
       initial={{ y: -100 }}
       animate={{ y: 0 }}
       transition={{ duration: 0.6, ease: "easeOut" }}
       className="fixed top-0 left-0 right-0 z-50 glass"
     >
       <div className="container mx-auto px-4">
         <div className="flex items-center justify-between h-16 md:h-20">
           {/* Logo */}
           <motion.a
             href="#home"
             className="flex items-center gap-2"
             whileHover={{ scale: 1.05 }}
           >
             <Sparkles className="w-8 h-8 text-primary" />
             <span className="text-xl md:text-2xl font-bold text-gradient">
               KRIVVAS'26
             </span>
           </motion.a>
 
           {/* Desktop Navigation */}
           <div className="hidden md:flex items-center gap-8">
             {navLinks.map((link) => (
               <motion.a
                 key={link.name}
                 href={link.href}
                 className="text-muted-foreground hover:text-foreground transition-colors duration-300 font-medium"
                 whileHover={{ y: -2 }}
               >
                 {link.name}
               </motion.a>
             ))}
           </div>
 
           {/* CTA Buttons */}
           <div className="hidden md:flex items-center gap-4">
             <Button variant="ghost">Login</Button>
             <Button variant="hero" size="lg">
               Register Now
             </Button>
           </div>
 
           {/* Mobile Menu Button */}
           <button
             className="md:hidden text-foreground p-2"
             onClick={() => setIsOpen(!isOpen)}
           >
             {isOpen ? <X size={24} /> : <Menu size={24} />}
           </button>
         </div>
 
         {/* Mobile Menu */}
         {isOpen && (
           <motion.div
             initial={{ opacity: 0, height: 0 }}
             animate={{ opacity: 1, height: "auto" }}
             exit={{ opacity: 0, height: 0 }}
             className="md:hidden py-4 border-t border-border"
           >
             <div className="flex flex-col gap-4">
               {navLinks.map((link) => (
                 <a
                   key={link.name}
                   href={link.href}
                   className="text-muted-foreground hover:text-foreground transition-colors py-2"
                   onClick={() => setIsOpen(false)}
                 >
                   {link.name}
                 </a>
               ))}
               <div className="flex flex-col gap-2 pt-4 border-t border-border">
                 <Button variant="ghost" className="w-full">
                   Login
                 </Button>
                 <Button variant="hero" className="w-full">
                   Register Now
                 </Button>
               </div>
             </div>
           </motion.div>
         )}
       </div>
     </motion.nav>
   );
 };
 
 export default Navbar;