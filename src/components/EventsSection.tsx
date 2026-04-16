import { motion, AnimatePresence } from "framer-motion";
import EventCard from "./EventCard";
import { useEvents } from "@/hooks/useEvents";
import { useMyRegistrations } from "@/hooks/useRegistrations";
import { useAuth } from "@/hooks/useAuth";
import { getMediaUrl } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const EventsSection = () => {
  const { data: eventsData, isLoading, error } = useEvents();
  const events = eventsData?.events || [];
  const { data: registrations } = useMyRegistrations();
  const { user } = useAuth();

  const sortedEvents = events.length > 0 ? [...events].sort((a, b) => {
    if (a.isShowcase && !b.isShowcase) return -1;
    if (!a.isShowcase && b.isShowcase) return 1;
    return 0;
  }) : [];

  const isAdmin = user?.role === "super_admin" || user?.role === "event_admin" || user?.role === "accounts";

  if (isLoading) {
    return (
      <section id="events" className="py-16 container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="events" className="py-16 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-0 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] -translate-x-1/2" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-secondary/10 blur-[120px] translate-x-1/4" />
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] rounded-full bg-primary/5 blur-[100px]" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="inline-block px-4 md:px-6 py-2 rounded-full glass border-primary/20 text-[10px] md:text-xs font-black uppercase tracking-[0.3em] text-primary mb-4 shadow-[0_0_20px_rgba(73,255,0,0.15)]"
          >
            Explore Events
          </motion.span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black mb-4 tracking-tighter uppercase italic leading-[1.1] md:leading-none font-heading">
            <span className="text-gradient">Featured</span><br className="block sm:hidden" />&nbsp;Events
          </h2>

          <motion.div
            initial={{ opacity: 0, width: 0 }}
            whileInView={{ opacity: 1, width: "100px" }}
            viewport={{ once: true }}
            className="h-1.5 bg-primary mx-auto rounded-full mt-4"
          />
        </motion.div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {sortedEvents && sortedEvents.length > 0 ? (
            sortedEvents.map((event, index) => {
              const userRegistration = registrations?.find(r => r.eventId === event.id);
              const isRegistered = !!userRegistration;
              const registrationStatus = userRegistration?.registrationStatus;

              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className={event.isShowcase ? "sm:col-span-2 sm:row-span-1 lg:row-span-2 xl:col-span-2 xl:row-span-2" : ""}
                >
                  <EventCard
                    title={event.title}
                    category={event.category}
                    date={new Date(event.startDate).toLocaleDateString()}
                    venue={event.venue}
                    participants={isAdmin ? `${event.currentRegistrations}/${event.capacity}` : ""}
                    image={getMediaUrl(event.posterImage) || "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=60"}
                    isFeatured={event.isShowcase}
                    id={event.id}
                    isRegistered={isRegistered}
                    registrationStatus={registrationStatus}
                  />
                </motion.div>
              );
            })
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground">No events found matching your criteria.</p>
            </div>
          )}
        </div>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-center mt-12 md:mt-20"
        >
          <Link to="/events" className="inline-flex items-center gap-4 group">
            <span className="text-xs md:text-sm font-black uppercase tracking-[0.4em] text-white/40 group-hover:text-primary transition-colors font-heading">
              View All Events
            </span>
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:border-primary/50 group-hover:bg-primary/5 transition-all">
              <ArrowRight className="w-4 h-4 md:w-5 md:h-5 text-primary group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default EventsSection;
