 import { motion } from "framer-motion";
 import EventCard from "./EventCard";
 
 const events = [
   {
     title: "CodeWars 2026",
     category: "Solo",
     date: "March 15",
     venue: "Main Hall",
     participants: "500+",
     image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60",
     isFeatured: true,
   },
   {
     title: "RoboRace Championship",
     category: "Team",
     date: "March 16",
     venue: "Tech Arena",
     participants: "200+",
     image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=60",
   },
   {
     title: "Design Sprint",
     category: "Solo",
     date: "March 15",
     venue: "Design Lab",
     participants: "150+",
     image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&auto=format&fit=crop&q=60",
   },
   {
     title: "Hackathon 48Hr",
     category: "Team",
     date: "March 15-16",
     venue: "Innovation Hub",
     participants: "300+",
     image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=60",
   },
   {
     title: "AI/ML Challenge",
     category: "Solo",
     date: "March 17",
     venue: "Data Center",
     participants: "250+",
     image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=60",
   },
 ];
 
 const EventsSection = () => {
   return (
     <section id="events" className="py-24 relative">
       {/* Background Elements */}
       <div className="absolute inset-0 overflow-hidden pointer-events-none">
         <div className="absolute top-1/2 left-0 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
         <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-secondary/5 blur-3xl" />
       </div>
 
       <div className="container mx-auto px-4 relative z-10">
         {/* Section Header */}
         <motion.div
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           transition={{ duration: 0.6 }}
           className="text-center mb-16"
         >
           <span className="inline-block px-4 py-2 rounded-full glass text-sm text-muted-foreground mb-4">
             Explore Events
           </span>
           <h2 className="text-4xl md:text-5xl font-bold mb-4">
             <span className="text-gradient">Featured</span> Events
           </h2>
           <p className="text-muted-foreground max-w-2xl mx-auto">
             From coding competitions to robotics challenges, discover events
             that match your passion and skill level.
           </p>
         </motion.div>
 
         {/* Events Grid */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {events.map((event, index) => (
             <motion.div
               key={event.title}
               initial={{ opacity: 0, y: 30 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ duration: 0.6, delay: index * 0.1 }}
               className={event.isFeatured ? "md:col-span-2 md:row-span-2" : ""}
             >
               <EventCard {...event} />
             </motion.div>
           ))}
         </div>
 
         {/* View All Button */}
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           transition={{ duration: 0.6, delay: 0.5 }}
           className="text-center mt-12"
         >
           <button className="text-primary hover:text-primary/80 font-semibold flex items-center gap-2 mx-auto group">
             View All Events
             <span className="group-hover:translate-x-1 transition-transform">
               →
             </span>
           </button>
         </motion.div>
       </div>
     </section>
   );
 };
 
 export default EventsSection;