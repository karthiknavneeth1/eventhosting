import { motion, AnimatePresence } from "framer-motion";
import { Mail, Phone, ChevronLeft, ChevronRight, Share2, Instagram, Twitter } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getPublicCoordinators, getMediaUrl } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";

const CoordinatorsSection = () => {
  const { data: coordinators, isLoading } = useQuery({
    queryKey: ["coordinators-public"],
    queryFn: getPublicCoordinators,
    staleTime: 5 * 60 * 1000, // coordinators rarely change – stay fresh 5 min
  });

  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = useCallback(() => {
    if (!coordinators || coordinators.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % coordinators.length);
  }, [coordinators]);

  const handlePrev = useCallback(() => {
    if (!coordinators || coordinators.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + coordinators.length) % coordinators.length);
  }, [coordinators]);

  useEffect(() => {
    if (!coordinators || coordinators.length === 0) return;
    const timer = setInterval(handleNext, 8000);
    return () => clearInterval(timer);
  }, [coordinators, handleNext]);

  if (isLoading) {
    return (
      <section className="py-24 bg-black">
        <div className="container mx-auto px-4 text-center">
          <Skeleton className="h-10 w-64 mx-auto mb-16 bg-white/5" />
          <div className="flex justify-center items-center gap-8 h-[500px]">
            <Skeleton className="w-full max-w-4xl h-full rounded-[4rem] bg-white/5" />
          </div>
        </div>
      </section>
    );
  }

  if (!coordinators || coordinators.length === 0) return null;

  const activeCoordinator = coordinators[currentIndex];

  return (
    <section id="coordinators" className="py-8 md:py-20 relative bg-black overflow-hidden min-h-[450px] md:min-h-[550px] flex items-center">
      {/* Seamless transition to next section */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none" />
      
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-[radial-gradient(circle_at_50%_50%,rgba(73,255,0,0.03)_0%,transparent_50%)]" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-6 md:mb-14">
        
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-[8.5vw] sm:text-5xl md:text-7xl font-black text-white tracking-tighter uppercase italic leading-[1.2] md:leading-none font-heading"
          >
            The <span className="text-gradient">Team</span>
          </motion.h2>
        </div>

        <div className="relative max-w-4xl mx-auto flex items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCoordinator.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="w-full flex flex-col md:flex-row items-center gap-5 md:gap-14"
            >
              {/* Image Side - Compact Showcase */}
              <div className="w-[85%] mx-auto md:w-5/12 relative group">
                <div className="relative aspect-square md:aspect-[5/6] rounded-[2rem] md:rounded-[2.5rem] overflow-hidden border border-white/10 bg-white/[0.02]">
                  {/* Glowing backdrop circle */}
                  <motion.div 
                    animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 6, repeat: Infinity }}
                    className="absolute inset-0 bg-primary/20 blur-[80px] rounded-full" 
                  />
                  
                  <img
                    src={getMediaUrl(activeCoordinator.photo) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${activeCoordinator.name}`}
                    alt={activeCoordinator.name}
                    className="w-full h-full object-cover filter brightness-105 transition-transform duration-700 group-hover:scale-105"
                  />
                  
                  {/* Bottom Fade */}
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent opacity-80 z-10" />
                </div>

                {/* Vertical label */}
                <div className="absolute -left-10 top-1/2 -rotate-90 hidden lg:block opacity-20">
                  <span className="text-[8px] font-black text-white uppercase tracking-[1em] whitespace-nowrap">KRIVVAS 2026</span>
                </div>
              </div>

              {/* Text Side - Kinetic Typography & Info */}
              <div className="w-full md:w-7/12 space-y-4 md:space-y-5 text-center md:text-left px-2 md:px-0">
                <div className="space-y-1.5 md:space-y-1">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-primary font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-[7px] md:text-[9px] flex items-center justify-center md:justify-start gap-2 md:gap-3"
                  >
                    <span className="w-4 md:w-6 h-px bg-primary/30" />
                    {activeCoordinator.role || "Lead Executive"}
                  </motion.div>
                  <motion.h3 
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-[7vw] sm:text-3xl md:text-3xl lg:text-4xl font-black text-white tracking-tighter uppercase italic leading-[0.8] mb-4 break-words"
                  >
                    {activeCoordinator.name.split(' ').map((word, i) => (
                      <span key={i} className={i === 0 ? "block" : "block text-primary drop-shadow-[0_0_15px_rgba(var(--primary),0.3)]"}>
                        {word}
                      </span>
                    ))}
                  </motion.h3>
                </div>

                {/* High Impact Contact & Socials */}
                   <div className="space-y-3 md:space-y-4 group/item cursor-default p-3 md:p-0">
                    <p className="text-[8px] md:text-[10px] font-black text-primary/40 group-hover/item:text-primary transition-colors uppercase tracking-[0.4em] flex items-center justify-center md:justify-start gap-2">
                       <span className="w-3 h-[1px] bg-primary/20" /> Mobile No
                    </p>
                    <a href={`tel:${activeCoordinator.phone}`} className="flex items-center justify-center md:justify-start gap-4 md:gap-5 group/phone">
                      <div className="w-11 h-11 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-primary/5 border border-primary/20 flex items-center justify-center group-hover/phone:scale-110 group-hover/phone:bg-primary group-hover/phone:border-primary transition-all duration-500 shadow-[0_0_20px_rgba(var(--primary),0.05)]">
                        <Phone className="w-5 h-5 md:w-6 md:h-6 text-primary group-hover/phone:text-black group-hover/phone:rotate-12 transition-all" />
                      </div>
                      <div className="text-left">
                        <span className="block text-xl md:text-3xl font-black text-white group-hover/phone:text-primary transition-colors tracking-tighter leading-none mb-1">{activeCoordinator.phone}</span>
                        <span className="block text-[7px] md:text-[8px] font-black text-white/20 uppercase tracking-[0.1em]">Instant Connection</span>
                      </div>
                    </a>
                  </div>
                  
                      
 
                {/* Navigation Controls */}
                <div className="flex items-center justify-center md:justify-start gap-4 md:gap-6 pt-6 border-t border-white/5">
                  <div className="flex gap-2">
                    <button 
                      onClick={handlePrev} 
                      className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-primary hover:text-black transition-all group/nav"
                    >
                      <ChevronLeft className="w-4 h-4 group-hover/nav:-translate-x-0.5 transition-transform" />
                    </button>
                    <button 
                      onClick={handleNext} 
                      className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-primary hover:text-black transition-all group/nav"
                    >
                      <ChevronRight className="w-4 h-4 group-hover/nav:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                  <div className="flex-1 space-y-1.5 md:space-y-2 max-w-[140px] md:max-w-none">
                    <div className="h-[2px] bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        animate={{ width: `${((currentIndex + 1) / coordinators.length) * 100}%` }}
                        className="h-full bg-primary shadow-[0_0_15px_rgba(73,255,0,0.4)]" 
                      />
                    </div>
                    <div className="flex justify-between items-center text-[7px] md:text-[8px] font-black text-white/20 uppercase tracking-[0.2em]">
                      <span>Profile</span>
                      <span>0{currentIndex + 1} / 0{coordinators.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Compressed Selector */}
        <div className="mt-12 flex justify-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {coordinators.map((coord, i) => (
            <button
              key={coord.id}
              onClick={() => setCurrentIndex(i)}
              className={`relative h-12 md:h-14 transition-all duration-300 rounded-xl overflow-hidden border flex items-center gap-3 px-1.5 pr-4 ${
                currentIndex === i 
                  ? 'w-32 md:w-36 border-primary bg-primary/10' 
                  : 'w-12 md:w-14 border-white/10 bg-white/5 opacity-50'
              }`}
            >
              <img 
                src={getMediaUrl(coord.photo) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${coord.name}`}
                alt=""
                className="w-9 h-9 md:w-11 md:h-11 rounded-lg object-cover flex-shrink-0"
              />
              <div className={`text-left transition-all duration-300 overflow-hidden ${currentIndex === i ? 'opacity-100' : 'opacity-0 w-0'}`}>
                <p className="text-[9px] font-bold text-white uppercase truncate">{coord.name.split(' ')[0]}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CoordinatorsSection;
