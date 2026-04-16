import { useEffect, useState, useCallback, useRef } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Html5Qrcode } from "html5-qrcode";
import { useCheckIn } from "@/hooks/useRegistrations";
import { Registration } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Scan, UserCheck, Camera, StopCircle, RefreshCw, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface RecentCheckIn {
  id: string;
  name: string;
  event: string;
  time: string;
}

const AdminCheckIn = () => {
  const [manualId, setManualId] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [recentCheckIns, setRecentCheckIns] = useState<RecentCheckIn[]>([]);
  const qrCodeInstance = useRef<Html5Qrcode | null>(null);
  const { mutate: checkIn, isPending } = useCheckIn();

  const handleCheckIn = useCallback((id: string) => {
    if (window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(100);
    }

    checkIn(id, {
      onSuccess: (data: { message: string, registration?: Registration }) => {
        const studentName = data?.registration?.User?.name || "Student";
        const eventTitle = data?.registration?.Event?.title || "Event";

        toast.success("Check-in successful!", {
          description: `${studentName} - ${eventTitle}`,
          icon: <CheckCircle2 className="w-5 h-5 text-primary" />,
        });

        // Add to recent activity
        setRecentCheckIns(prev => [
          {
            id: id,
            name: studentName,
            event: eventTitle,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          },
          ...prev.slice(0, 4)
        ]);
        
        setManualId("");
      },
      onError: (error) => {
        toast.error(error.message || "Failed to check in");
      }
    });
  }, [checkIn]);

  const stopScanner = async () => {
    if (qrCodeInstance.current && qrCodeInstance.current.isScanning) {
      try {
        await qrCodeInstance.current.stop();
        setIsScanning(false);
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
    }
  };

  const startScanner = async () => {
    try {
      if (!qrCodeInstance.current) {
        qrCodeInstance.current = new Html5Qrcode("scanner-container");
      }

      setIsScanning(true);

      const config = {
        fps: 20,
        qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
          const minEdgeSize = Math.min(viewfinderWidth, viewfinderHeight);
          const qrboxSize = Math.floor(minEdgeSize * 0.7);
          return {
            width: qrboxSize,
            height: qrboxSize
          };
        },
        aspectRatio: 1.0
      };

      await qrCodeInstance.current.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          try {
            const data = JSON.parse(decodedText);
            if (data.registrationId) {
              handleCheckIn(data.registrationId);
            } else {
              handleCheckIn(decodedText);
            }
          } catch (e) {
            handleCheckIn(decodedText);
          }
        },
        () => {}
      );
    } catch (err) {
      console.error("Camera access error:", err);
      setIsScanning(false);
      toast.error("Camera access denied or not found");
    }
  };

  useEffect(() => {
    return () => {
      if (qrCodeInstance.current && qrCodeInstance.current.isScanning) {
        qrCodeInstance.current.stop().catch(console.error);
      }
    };
  }, []);

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6 pb-20 px-4 md:px-0">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter italic font-syncopate">
              Event <span className="text-primary italic">Check-in</span>
            </h1>
            <p className="text-sm md:text-base text-muted-foreground font-outfit mt-1">
              Verify registrations instantly via QR scan or manual ID.
            </p>
          </div>
          
          {isScanning && (
            <Button 
              variant="destructive" 
              onClick={stopScanner}
              className="font-syncopate text-[10px] md:text-xs uppercase italic tracking-widest gap-2 h-10"
            >
              <StopCircle className="w-4 h-4" /> Stop Scanner
            </Button>
          )}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Scanner Section */}
          <Card className="lg:col-span-3 bg-black/40 border-white/10 shadow-2xl backdrop-blur-xl overflow-hidden">
            <CardHeader className="p-4 md:p-6 pb-2">
              <CardTitle className="flex items-center gap-3 font-syncopate text-lg md:text-xl uppercase italic">
                <Scan className="w-5 h-5 md:w-6 md:h-6 text-primary animate-pulse" />
                Live Scanner
              </CardTitle>
              <CardDescription className="font-outfit text-xs md:text-sm">
                Position the student's QR code within the frame.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 md:p-6">
              <div className="relative aspect-square w-full max-w-[400px] mx-auto rounded-xl md:rounded-2xl border-2 border-white/5 bg-black/60 overflow-hidden group">
                <div id="scanner-container" className="w-full h-full"></div>
                
                <AnimatePresence>
                  {!isScanning && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm z-20 p-6 text-center"
                    >
                      <div className="w-14 h-14 md:w-20 md:h-20 rounded-full bg-primary/20 flex items-center justify-center mb-4 md:mb-6">
                        <Camera className="w-7 h-7 md:w-10 md:h-10 text-primary" />
                      </div>
                      <h3 className="text-xl md:text-2xl font-syncopate font-black uppercase italic mb-1 md:mb-2 tracking-tighter">
                        Camera Ready
                      </h3>
                      <p className="font-outfit text-xs md:text-sm text-white/60 mb-6 md:mb-8 max-w-[240px]">
                        Initialize camera access to begin scanning.
                      </p>
                      <Button 
                        size="lg"
                        onClick={startScanner}
                        className="font-syncopate text-[10px] md:text-sm uppercase italic tracking-[0.2em] px-6 md:px-10 h-12 md:h-14 hover:scale-105 active:scale-95 transition-all duration-300"
                      >
                        Start Scanning
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {isScanning && (
                  <div className="absolute inset-0 pointer-events-none z-10">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] h-[70%] border-2 border-primary/50 rounded-2xl md:rounded-3xl">
                      <div className="absolute inset-0 border-2 border-primary animate-[ping_2s_infinite] opacity-20 rounded-2xl md:rounded-3xl"></div>
                      {/* Corner Accents */}
                      <div className="absolute -top-1 -left-1 w-4 h-4 md:w-6 md:h-6 border-t-4 border-l-4 border-primary rounded-tl-lg md:rounded-tl-xl"></div>
                      <div className="absolute -top-1 -right-1 w-4 h-4 md:w-6 md:h-6 border-t-4 border-r-4 border-primary rounded-tr-lg md:rounded-tr-xl"></div>
                      <div className="absolute -bottom-1 -left-1 w-4 h-4 md:w-6 md:h-6 border-b-4 border-l-4 border-primary rounded-bl-lg md:rounded-bl-xl"></div>
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 md:w-6 md:h-6 border-b-4 border-r-4 border-primary rounded-br-lg md:rounded-br-xl"></div>
                    </div>
                    {/* Scanning Line Animation */}
                    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[70%] h-[2px] bg-primary/60 shadow-[0_0_15px_rgba(var(--primary),0.8)] animate-[scan_3s_ease-in-out_infinite]"></div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Manual Entry Section */}
          <Card className="lg:col-span-2 bg-black/40 border-white/10 shadow-2xl backdrop-blur-xl h-fit">
            <CardHeader className="p-4 md:p-6 pb-2">
              <CardTitle className="flex items-center gap-3 font-syncopate text-lg md:text-xl uppercase italic">
                <UserCheck className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                Manual Entry
              </CardTitle>
              <CardDescription className="font-outfit text-xs md:text-sm">
                Enter ticket ID if QR is unscannable.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 md:p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-syncopate uppercase tracking-widest text-white/50">Ticket ID</label>
                <div className="relative group">
                  <Input 
                    placeholder="E.G. KRV-2026-XXXX" 
                    value={manualId}
                    onChange={(e) => setManualId(e.target.value.toUpperCase())}
                    className="bg-white/5 border-white/10 h-12 md:h-14 font-syncopate tracking-[0.1em] md:tracking-[0.2em] focus:border-primary/50 transition-all text-base md:text-lg pl-3"
                  />
                </div>
              </div>
              
              <Button 
                onClick={() => handleCheckIn(manualId)} 
                className="w-full h-14 md:h-16 font-syncopate text-[10px] md:text-sm uppercase italic tracking-[0.2em] disabled:bg-white/5 disabled:text-white/20 hover:scale-[1.01] active:scale-[0.99] transition-all bg-primary hover:bg-primary/90 text-black font-bold shadow-[0_10px_30px_-10px_rgba(var(--primary),0.5)]"
                disabled={isPending || !manualId}
              >
                {isPending ? (
                  <RefreshCw className="w-4 h-4 md:w-5 md:h-5 animate-spin mr-2" />
                ) : (
                  "Verify & Check-In"
                )}
              </Button>

              <div className="pt-4 md:pt-6 border-t border-white/5">
                <h4 className="text-[10px] font-syncopate uppercase tracking-[0.3em] text-white/30 mb-4 text-center">Recent Activity</h4>
                <div className="space-y-2">
                  {recentCheckIns.length > 0 ? (
                    recentCheckIns.map((ci, idx) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={idx} 
                        className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5"
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="text-[11px] md:text-xs font-syncopate uppercase italic text-primary truncate">{ci.name}</span>
                          <span className="text-[10px] font-outfit text-white/40 truncate">{ci.event}</span>
                        </div>
                        <span className="text-[9px] md:text-[10px] font-syncopate text-white/30 italic ml-2 shrink-0">{ci.time}</span>
                      </motion.div>
                    ))
                  ) : (
                    <div className="opacity-50 italic font-outfit text-xs md:text-sm text-center py-6 border-2 border-dashed border-white/5 rounded-xl">
                      Waiting for check-ins...
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0%, 100% { top: 25%; opacity: 0.2; }
          50% { top: 75%; opacity: 1; }
        }
        #scanner-container video {
          object-fit: cover !important;
          border-radius: 0.75rem;
        }
        #scanner-container {
           background: black !important;
        }
        /* Hide library injected buttons to maintain Super UI */
        #scanner-container button {
          display: none !important;
        }
      `}</style>
    </AdminLayout>
  );
};

export default AdminCheckIn;
