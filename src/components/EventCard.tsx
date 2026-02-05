 import { motion } from "framer-motion";
 import { Calendar, MapPin, Users, ArrowRight } from "lucide-react";
 import { Button } from "@/components/ui/button";
 
 interface EventCardProps {
   title: string;
   category: string;
   date: string;
   venue: string;
   participants: string;
   image: string;
   isFeatured?: boolean;
 }
 
 const EventCard = ({
   title,
   category,
   date,
   venue,
   participants,
   image,
   isFeatured = false,
 }: EventCardProps) => {
   return (
     <motion.div
       whileHover={{ y: -8 }}
       transition={{ duration: 0.3 }}
       className={`group relative overflow-hidden rounded-2xl ${
         isFeatured ? "md:col-span-2 md:row-span-2" : ""
       }`}
     >
       {/* Background Image */}
       <div
         className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
         style={{ backgroundImage: `url(${image})` }}
       />
       <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
 
       {/* Content */}
       <div className={`relative p-6 ${isFeatured ? "md:p-8" : ""} h-full flex flex-col justify-end min-h-[280px] ${isFeatured ? "md:min-h-[400px]" : ""}`}>
         {/* Category Badge */}
         <div className="mb-4">
           <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full gradient-primary text-primary-foreground">
             {category}
           </span>
         </div>
 
         {/* Title */}
         <h3 className={`font-bold mb-3 text-foreground ${isFeatured ? "text-2xl md:text-3xl" : "text-xl"}`}>
           {title}
         </h3>
 
         {/* Meta Info */}
         <div className="flex flex-wrap gap-4 mb-4 text-sm text-muted-foreground">
           <div className="flex items-center gap-1">
             <Calendar className="w-4 h-4" />
             <span>{date}</span>
           </div>
           <div className="flex items-center gap-1">
             <MapPin className="w-4 h-4" />
             <span>{venue}</span>
           </div>
           <div className="flex items-center gap-1">
             <Users className="w-4 h-4" />
             <span>{participants}</span>
           </div>
         </div>
 
         {/* CTA Button */}
         <Button
           variant="heroOutline"
           size="sm"
           className="w-fit group/btn"
         >
           Register
           <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
         </Button>
       </div>
 
       {/* Glow Effect on Hover */}
       <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
         <div className="absolute bottom-0 left-0 right-0 h-1 gradient-primary" />
       </div>
     </motion.div>
   );
 };
 
 export default EventCard;