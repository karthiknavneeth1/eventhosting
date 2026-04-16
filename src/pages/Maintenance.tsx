import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

const KRIVVAS_LOGO_URL = "https://res.cloudinary.com/dwkelokhv/image/upload/f_auto,q_auto,w_800/v1770837165/krivvas26-logo_zoyxul.png";

import smtLogo from "@/assets/smt-logo.png";

const Maintenance = () => {
  const [maintenanceMessage, setMaintenanceMessage] = useState("We're currently performing some scheduled maintenance to improve your experience. We'll be back online shortly!");

  useEffect(() => {
    const fetchMaintenanceInfo = async () => {
      try {
        const data = await apiRequest<Record<string, string>>("/settings/public");
        if (data.maintenance_message) {
          setMaintenanceMessage(data.maintenance_message);
        }
      } catch (err) {
        console.error("Failed to fetch maintenance info", err);
      }
    };
    fetchMaintenanceInfo();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8 md:p-12 space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="flex justify-center items-center gap-8 mb-4">
          <img 
            src={KRIVVAS_LOGO_URL} 
            alt="Krivvas 26 Logo" 
            className="h-16 md:h-24 w-auto object-contain"
          />
          <div className="h-12 w-px bg-slate-200" />
          <img 
            src={smtLogo} 
            alt="SMT Logo" 
            className="h-12 md:h-16 w-auto object-contain"
          />
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
            Will be back soon!
          </h1>
          <div className="h-1.5 w-24 bg-primary mx-auto rounded-full" />
        </div>

        <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-lg mx-auto">
          {maintenanceMessage}
        </p>

        <div className="pt-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-sm font-medium text-slate-500">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
            Maintenance in progress
          </div>
        </div>

        <div className="pt-12 text-sm text-slate-400">
          © 2026 Krivvas. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default Maintenance;
