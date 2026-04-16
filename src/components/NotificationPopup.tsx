import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { getMediaUrl } from "@/lib/api";
import { usePublicSettings } from "@/hooks/usePublicSettings";

const NotificationPopup = () => {
  const [show, setShow] = useState(false);
  const [notifData, setNotifData] = useState({
    enabled: false,
    title: "",
    message: "",
    type: "info",
    link: "",
    image: ""
  });

  const { data: settings } = usePublicSettings();

  useEffect(() => {
    if (!settings) return;
    if (settings.home_notification_enabled === "true") {
      const currentVersion = `${settings.home_notification_title}_${settings.home_notification_message}_${settings.home_notification_image}`;
      const dismissedVersion = localStorage.getItem("dismissed_notification");

      if (dismissedVersion !== currentVersion) {
        setNotifData({
          enabled: true,
          title: settings.home_notification_title || "Announcement",
          message: settings.home_notification_message || "",
          type: settings.home_notification_type || "info",
          link: settings.home_notification_link || "",
          image: settings.home_notification_image || ""
        });

        setTimeout(() => setShow(true), 2000);
      }
    }
  }, [settings]);

  const handleDismiss = () => {
    setShow(false);
    const currentVersion = `${notifData.title}_${notifData.message}_${notifData.image}`;
    localStorage.setItem("dismissed_notification", currentVersion);
  };

  if (!notifData.enabled) return null;

  const getTypeStyles = () => {
    switch (notifData.type) {
      case "urgent":
        return {
          accent: "from-red-600 to-rose-400",
          border: "border-red-500/40",
          glow: "shadow-[0_0_60px_rgba(239,68,68,0.35)]",
        };
      case "warning":
        return {
          accent: "from-amber-600 to-yellow-400",
          border: "border-yellow-500/40",
          glow: "shadow-[0_0_60px_rgba(245,158,11,0.35)]",
        };
      case "success":
        return {
          accent: "from-emerald-600 to-teal-400",
          border: "border-emerald-500/40",
          glow: "shadow-[0_0_60px_rgba(16,185,129,0.35)]",
        };
      default:
        return {
          accent: "from-primary to-yellow-400",
          border: "border-white/10",
          glow: "shadow-[0_0_60px_rgba(0,0,0,0.8)]",
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleDismiss}
            className="absolute inset-0 bg-black/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 24 }}
            transition={{ type: "spring", damping: 22, stiffness: 160 }}
            className="relative w-full max-w-[480px] mx-auto z-[210]"
          >
            <div className={`relative overflow-hidden rounded-3xl bg-[#0d0d0d] border ${styles.border} ${styles.glow} flex flex-col group`}>

              {/* Full-bleed Image at Top */}
              {notifData.image && (
                <div className="relative w-full aspect-[16/9] overflow-hidden">
                  <img
                    src={getMediaUrl(notifData.image)}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    alt="Notification"
                  />
                  {/* Gradient fade into card body */}
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0d0d0d]" />

                  {/* Dismiss button overlaid on image */}
                  <button
                    onClick={handleDismiss}
                    className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm text-[10px] font-black tracking-widest text-white/70 hover:text-white hover:bg-black/80 transition-all"
                  >
                    DISMISS <X size={12} className="transition-transform group-hover/close:rotate-90" />
                  </button>
                </div>
              )}

              {/* If no image, show dismiss button in header */}
              {!notifData.image && (
                <div className="flex justify-end px-6 pt-5">
                  <button
                    onClick={handleDismiss}
                    className="flex items-center gap-1.5 text-[10px] font-black tracking-widest text-white/30 hover:text-white transition-all"
                  >
                    DISMISS <X size={13} />
                  </button>
                </div>
              )}

              {/* Text Content */}
              <div className="flex flex-col gap-3 px-6 pt-4 pb-6">
                {/* Title */}
                <div className="flex flex-col gap-2">
                  <h4 className="text-3xl sm:text-4xl font-black text-white italic uppercase leading-tight tracking-tighter group-hover:text-primary transition-colors">
                    {notifData.title}
                  </h4>
                  <div className={`h-[3px] w-16 bg-gradient-to-r ${styles.accent} rounded-full`} />
                </div>

                {/* Message */}
                {notifData.message && (
                  <p className="text-sm sm:text-base text-white/60 font-medium leading-relaxed italic">
                    {notifData.message}
                  </p>
                )}

                {/* CTA */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-2">
                  {notifData.link && (
                    <Button
                      asChild
                      className="flex-1 sm:flex-none rounded-2xl px-8 h-12 bg-white text-black font-black uppercase tracking-widest text-xs hover:bg-primary hover:text-black transition-all active:scale-95 shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
                    >
                      {notifData.link.startsWith("http") ? (
                        <a href={notifData.link} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2">
                          GET STARTED <ArrowRight className="w-4 h-4" />
                        </a>
                      ) : (
                        <Link to={notifData.link} onClick={() => setShow(false)} className="flex items-center justify-center gap-2">
                          VIEW DETAILS <ArrowRight className="w-4 h-4" />
                        </Link>
                      )}
                    </Button>
                  )}
                  <button
                    onClick={handleDismiss}
                    className="text-[11px] font-black uppercase tracking-[0.2em] text-white/30 hover:text-white transition-colors py-2 text-center"
                  >
                    REMIND ME LATER
                  </button>
                </div>
              </div>

              {/* Background glow decor */}
              <div className={`absolute top-0 right-0 w-56 h-56 bg-gradient-to-br ${styles.accent} blur-[100px] opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none -z-10`} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default NotificationPopup;
