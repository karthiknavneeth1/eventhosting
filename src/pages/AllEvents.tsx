import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EventCard from "@/components/EventCard";
import { getMediaUrl } from "@/lib/api";
import { useState } from "react";
import { useEvents } from "@/hooks/useEvents";
import { useMyRegistrations } from "@/hooks/useRegistrations";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const AllEvents = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const { data: eventsData, isLoading } = useEvents({
    search: searchTerm,
    category: categoryFilter === "all" ? undefined : categoryFilter,
    eventType: typeFilter === "all" ? undefined : typeFilter,
  });
  
  const events = eventsData?.events || [];
  const { user } = useAuth();
  const { data: registrations } = useMyRegistrations();

  const isFiltering = searchTerm || categoryFilter !== "all" || typeFilter !== "all";
  
  // Sort events: featured first, then by date (still client side for small fixed set)
  const displayEvents = [...events].sort((a, b) => {
    if (a.isShowcase && !b.isShowcase) return -1;
    if (!a.isShowcase && b.isShowcase) return 1;
    return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
  });

  const isAdmin = user?.role === "super_admin" || user?.role === "event_admin" || user?.role === "accounts";

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      <Navbar />

      {/* Background Decorative Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 blur-[150px] rounded-full translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-1/4 left-0 w-[500px] h-[500px] bg-secondary/10 blur-[130px] rounded-full -translate-x-1/2" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_20%,rgba(73,255,0,0.03)_0%,transparent_50%)]" />
      </div>
      
      <main className="flex-1 pt-40 md:pt-52 pb-16 relative z-10">
        <div className="container mx-auto px-4">
          <header className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="text-gradient">KRIVVAS'26</span>&nbsp;All Events
            </h1>
            <p className="text-muted-foreground text-lg">Browse and register for all technical and non-technical events.</p>
          </header>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search events..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-full md:w-48">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="solo">Solo</SelectItem>
                  <SelectItem value="team">Team</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {/* <div className="w-full md:w-48">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="non-tech">Non Tech</SelectItem>
                  <SelectItem value="workshop">Workshop</SelectItem>
                </SelectContent>
              </Select>
            </div> */}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-64 w-full rounded-xl" />
              ))
            ) : displayEvents && displayEvents.length > 0 ? (
              displayEvents.map((event, index) => {
                const userRegistration = registrations?.find(r => r.eventId === event.id);
                const isRegistered = !!userRegistration;
                const registrationStatus = userRegistration?.registrationStatus;

                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={event.isShowcase ? "md:col-span-2" : ""}
                  >
                    <EventCard 
                      id={event.id}
                      title={event.title}
                      description={event.description}
                      price={event.fees}
                      isOnline={event.isOnline}
                      category={event.category}
                      date={new Date(event.startDate).toLocaleDateString()}
                      venue={event.venue}
                      participants={isAdmin ? `${event.currentRegistrations}/${event.capacity}` : ""}
                      image={getMediaUrl(event.posterImage) || "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=60"}
                      isFeatured={event.isShowcase}
                      isRegistered={isRegistered}
                      registrationStatus={registrationStatus}
                    />
                  </motion.div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-20">
                <p className="text-xl text-muted-foreground">No events found matching your criteria.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AllEvents;
