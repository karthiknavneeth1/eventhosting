import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, registrationsApi, Registration, API_URL, getMediaUrl } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { 
  CreditCard, 
  Landmark, 
  CheckCircle2, 
  Copy, 
  Check, 
  Clock, 
  IndianRupee, 
  X, 
  Upload,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  Smartphone
} from "lucide-react";

interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
}

interface PublicSettings {
  payment_method_online: string;
  payment_method_offline: string;
  offline_upi_id: string;
  offline_qr_url: string;
  offline_bank_details: string;
  maintenance_mode: string;
}

const PaymentPage = () => {
  const { registrationId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"online" | "offline">("online");
  const [transactionId, setTransactionId] = useState("");
  const [paymentProofImage, setPaymentProofImage] = useState("");
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [publicSettings, setPublicSettings] = useState<PublicSettings | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  useEffect(() => {
    const fetchRegistration = async () => {
      if (!registrationId) return;
      try {
        const data = await registrationsApi.getById(registrationId);
        setRegistration(data);
      } catch (err) {
        console.error("Failed to fetch registration", err);
        toast.error("Could not load registration details");
      }
    };
    fetchRegistration();

    const fetchPublicSettings = async () => {
      try {
        const data = await apiRequest<PublicSettings>("/settings/public");
        setPublicSettings(data);
        if (data.payment_method_online === "false" && data.payment_method_offline === "true") {
          setPaymentMethod("offline");
        }
      } catch (err) {
        console.error("Failed to fetch public settings", err);
      }
    };
    fetchPublicSettings();

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, [registrationId]);

  const handleOnlinePayment = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch public key from backend
      const { key } = await apiRequest<{ key: string }>("/payments/key");

      // 2. Create order
      // Using the backend order creation endpoint
      const order = await apiRequest<RazorpayOrder>("/payments/create-order", {
        method: "POST",
        body: JSON.stringify({ registrationId })
      });

      const options = {
        key: key, 
        amount: order.amount,
        currency: order.currency,
        name: "KRIVVAS'26",
        description: "Event Registration Fee",
        order_id: order.id,
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            await apiRequest("/payments/verify", {
              method: "POST",
              body: JSON.stringify(response)
            });
            toast.success("Payment successful!");
            navigate("/dashboard");
          } catch (err) {
            toast.error("Payment verification failed");
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: {
          color: "#0F172A",
        },
      };

      // @ts-expect-error Razorpay is injected via script tag
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error("Failed to initiate payment");
    } finally {
      setIsLoading(false);
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    const formDataUpload = new FormData();
    formDataUpload.append('image', file);

    setIsUploadingProof(true);
    try {
      const response = await fetch(`${API_URL}/upload/image?folder=transaction_proofs&transactionId=${encodeURIComponent(transactionId)}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: formDataUpload
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      setPaymentProofImage(data.url);
      toast.success("Payment proof uploaded successfully");
    } catch (err) {
      toast.error("Failed to upload payment proof");
    } finally {
      setIsUploadingProof(false);
    }
  };

  const handleOfflinePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionId.trim()) {
      toast.error("Please enter the Transaction ID");
      return;
    }

    if (!paymentProofImage) {
      toast.error("Please upload payment proof (screenshot)");
      return;
    }

    setIsLoading(true);
    try {
      if (!registrationId) throw new Error("Registration ID is missing");
      await registrationsApi.submitOfflinePayment(registrationId, { 
        transactionId, 
        paymentProofImage 
      });
      setIsSuccess(true);
      toast.success("Payment submitted for verification!");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to submit payment";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess || (registration?.paymentStatus === 'pending_verification')) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <main className="container mx-auto px-4 pt-40 flex items-center justify-center">
          <Card className="max-w-md w-full text-center p-8 bg-card border-border shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-yellow-500"></div>
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-yellow-500/10 rounded-full flex items-center justify-center border-4 border-yellow-500/20">
                <Clock className="w-12 h-12 text-yellow-500" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold mb-3 tracking-tight">Payment Pending Verification</CardTitle>
            <div className="space-y-4 mb-8">
              <p className="text-muted-foreground leading-relaxed">
                Your payment proof has been submitted and is currently under review by our team.
              </p>
              <div className="bg-muted p-4 rounded-xl border border-border inline-block min-w-[200px]">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Transaction ID</p>
                <p className="font-mono text-lg font-bold text-foreground tracking-wider">
                  {registration?.transactionId || transactionId}
                </p>
              </div>
              <div className="flex items-center gap-2 justify-center text-xs text-yellow-600 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                Wait 12-24 hours for manual verification
              </div>
            </div>
            <Button onClick={() => navigate("/dashboard")} className="w-full h-12 text-lg font-semibold shadow-lg shadow-primary/20">
              Go to Dashboard
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  if (registration?.paymentStatus === 'completed') {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <main className="container mx-auto px-4 pt-40 flex items-center justify-center">
          <Card className="max-w-md w-full text-center p-8 bg-card border-border shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-green-500"></div>
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center border-4 border-green-500/20 animate-pulse">
                <CheckCircle2 className="w-12 h-12 text-green-500" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold mb-3 tracking-tight">Payment Verified!</CardTitle>
            <div className="space-y-4 mb-8">
              <p className="text-muted-foreground leading-relaxed">
                Your registration for <strong>{registration.Event?.title}</strong> is confirmed.
              </p>
              <div className="bg-green-50 dark:bg-green-900/10 p-4 rounded-xl border border-green-100 dark:border-green-900/50">
                <p className="text-[10px] uppercase tracking-widest text-green-600 dark:text-green-400 mb-1 font-bold">Ticket ID</p>
                <p className="font-mono text-2xl font-black text-green-700 dark:text-green-300 tracking-[0.2em]">{registration.ticketId}</p>
              </div>
            </div>
            <Button onClick={() => navigate("/dashboard")} className="w-full h-12 text-lg font-semibold bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/20">
              Go to Dashboard
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  const isRejected = registration?.paymentStatus === 'failed';

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="container mx-auto px-4 pt-32 md:pt-40 pb-10">
        <div className="max-w-xl mx-auto">
          <Card className="border-t-4 border-t-primary shadow-lg bg-card border-border">
            <CardHeader>
              <CardTitle className="text-2xl">Complete Payment</CardTitle>
              <CardDescription>Select your preferred payment method to finalize registration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {isRejected && (
                <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-xl flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="p-2 bg-destructive/20 rounded-full shrink-0">
                    <AlertCircle className="w-5 h-5 text-destructive" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-destructive text-sm uppercase tracking-wider">Payment Rejected</h3>
                    <p className="text-sm text-destructive/80 leading-relaxed font-medium">
                      {registration?.rejectionReason || "Your payment proof was rejected. Please check the details and try again."}
                    </p>
                    <p className="text-[10px] text-destructive/60 italic mt-2 font-mono">
                      Admin comment: "{registration?.rejectionReason || "No specific reason provided"}"
                    </p>
                  </div>
                </div>
              )}

              <div className="p-3 bg-muted/50 rounded-lg flex justify-between items-center text-sm border border-border">
                <span className="text-muted-foreground">Registration ID</span>
                <span className="font-mono font-bold uppercase text-foreground">{registrationId}</span>
              </div>

              <RadioGroup 
                value={paymentMethod} 
                onValueChange={(v) => setPaymentMethod(v as "online" | "offline")}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {(!publicSettings || publicSettings.payment_method_online !== "false") && (
                  <div>
                    <RadioGroupItem value="online" id="online" className="peer sr-only" />
                    <Label
                      htmlFor="online"
                      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                    >
                      <CreditCard className="mb-3 h-6 w-6" />
                      <span className="font-semibold">Online Payment</span>
                      <span className="text-xs text-muted-foreground mt-1">UPI, Cards, Net Banking</span>
                    </Label>
                  </div>
                )}
                {(!publicSettings || publicSettings.payment_method_offline === "true") && (
                  <div>
                    <RadioGroupItem value="offline" id="offline" className="peer sr-only" />
                    <Label
                      htmlFor="offline"
                      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                    >
                      <Landmark className="mb-3 h-6 w-6" />
                      <span className="font-semibold">Offline / Bank</span>
                      <span className="text-xs text-muted-foreground mt-1">QR Scan, Bank Transfer</span>
                    </Label>
                  </div>
                )}
              </RadioGroup>

              {paymentMethod === "online" ? (
                <div className="space-y-4 pt-4 border-t border-border">
                  {registration && (
                    <div className="flex justify-between items-center p-4 bg-primary/5 rounded-lg border border-primary/20 mb-2">
                       <div>
                         <p className="text-xs text-muted-foreground uppercase tracking-wider">Amount to Pay</p>
                         <p className="text-xl font-bold text-foreground">{registration.Event?.title}</p>
                       </div>
                       <div className="text-2xl font-black text-primary flex items-center gap-1">
                         <IndianRupee className="w-5 h-5" />
                         {registration.paymentAmount}
                       </div>
                    </div>
                  )}
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800">
                    <p className="text-sm text-blue-800 dark:text-blue-300">
                      Faster processing and instant confirmation. Secured by Razorpay.
                    </p>
                  </div>
                  <Button 
                    onClick={handleOnlinePayment} 
                    className="w-full h-12 text-base" 
                    disabled={isLoading}
                  >
                    {isLoading ? "Processing..." : "Pay Now (Online)"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-6 pt-4 border-t border-border">
                  <div className="space-y-6">
                    <div className="flex flex-col items-center text-center p-6 bg-muted/30 rounded-lg border border-dashed border-muted-foreground/30">
                      {registration && (
                        <div className="mb-6 w-full">
                          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Total Amount to Pay</p>
                          <div className="text-3xl font-black text-primary flex items-center justify-center gap-1">
                            <IndianRupee className="w-6 h-6" />
                            {registration.paymentAmount}
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-1">for {registration.Event?.title}</p>
                        </div>
                      )}
                      <div className="w-48 h-48 bg-white p-3 rounded-xl mb-4 shadow-sm relative group">
                        {/* QR Code */}
                        <img 
                          src={publicSettings?.offline_qr_url || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${publicSettings?.offline_upi_id || '7293529344@ybl'}&pn=KRIVVAS26&cu=INR&am=${registration?.paymentAmount || ''}`} 
                          alt="Payment QR" 
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="space-y-3 w-full">
                        <div>
                          <p className="font-bold text-foreground mb-1.5 text-base">Scan to Pay via UPI</p>
                          <div className="inline-flex items-center gap-2 bg-background px-3 py-1.5 rounded-full border border-border shadow-sm">
                            <span className="text-sm font-mono font-bold text-primary">
                              {publicSettings?.offline_upi_id || '7293529344@ybl'}
                            </span>
                            <button 
                              onClick={() => copyToClipboard(publicSettings?.offline_upi_id || '7293529344@ybl', 'UPI ID')}
                              className="text-muted-foreground hover:text-primary transition-colors"
                            >
                              {copiedField === 'UPI ID' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>

                        {publicSettings?.offline_bank_details && (
                          <div className="pt-4 mt-2 border-t border-border/50 text-left w-full">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2.5 text-center">Bank Account Details</p>
                            <div className="grid grid-cols-1 gap-1.5 bg-background/50 p-4 rounded-xl border border-border/50">
                              {publicSettings.offline_bank_details.split('\n').filter(line => line.trim()).map((line, idx) => {
                                const parts = line.split(':');
                                if (parts.length >= 2) {
                                  return (
                                    <div key={idx} className="flex justify-between items-start text-[11px] border-b border-border/20 pb-1.5 last:border-0 last:pb-0">
                                      <span className="text-muted-foreground font-medium shrink-0 mr-4 lowercase italic">{parts[0].trim()}</span>
                                      <span className="text-foreground font-mono font-semibold text-right break-all">{parts.slice(1).join(':').trim()}</span>
                                    </div>
                                  );
                                }
                                return <p key={idx} className="text-[11px] text-foreground text-center py-1">{line}</p>;
                              })}
                            </div>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="w-full mt-2 h-7 text-[10px] gap-2 text-muted-foreground hover:text-primary transition-all"
                              onClick={() => copyToClipboard(publicSettings.offline_bank_details || '', 'Bank Details')}
                            >
                              {copiedField === 'Bank Details' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                              Copy Details
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>

                    <form onSubmit={handleOfflinePayment} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="paymentProof">Payment Proof (Screenshot)</Label>
                        <div className="space-y-3">
                          {paymentProofImage ? (
                            <div className="relative group overflow-hidden rounded-xl border-2 border-primary/20 bg-background h-40">
                              <img 
                                src={getMediaUrl(paymentProofImage)} 
                                alt="Payment Proof" 
                                className="w-full h-full object-contain"
                              />
                              <button
                                type="button"
                                onClick={() => setPaymentProofImage("")}
                                className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-md"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="relative">
                              <input
                                id="paymentProof"
                                type="file"
                                accept="image/*"
                                onChange={handleProofUpload}
                                className="hidden"
                                disabled={isUploadingProof}
                              />
                              <Label
                                htmlFor="paymentProof"
                                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
                              >
                                {isUploadingProof ? (
                                  <div className="flex flex-col items-center gap-2">
                                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                    <span className="text-xs font-medium">Uploading proof...</span>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center gap-2 text-muted-foreground group">
                                    <div className="p-3 rounded-full bg-secondary group-hover:bg-primary/10 transition-colors">
                                      <Upload className="w-5 h-5 group-hover:text-primary transition-colors" />
                                    </div>
                                    <div className="text-center">
                                      <span className="text-xs font-semibold block text-foreground">Click to upload screenshot</span>
                                      <span className="text-[10px]">Maximum size: 2MB</span>
                                    </div>
                                  </div>
                                )}
                              </Label>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="txid" className="text-foreground">Transaction ID / UTR Number</Label>
                        <Input 
                          id="txid"
                          placeholder="Enter 12-digit UTR or Txn ID" 
                          value={transactionId}
                          onChange={(e) => setTransactionId(e.target.value)}
                          required
                          className="h-11 bg-background border-border text-foreground"
                        />
                        <p className="text-[10px] text-muted-foreground">
                          Enter the unique 12-digit number found in your payment confirmation.
                        </p>
                      </div>
                      <Button 
                        type="submit" 
                        className={`w-full h-12 text-base font-bold shadow-lg transition-all ${isRejected ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-500/20' : 'shadow-primary/20'}`} 
                        disabled={isLoading || isUploadingProof}
                      >
                        {isLoading ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Processing...</span>
                          </div>
                        ) : isRejected ? (
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5" />
                            <span>Resubmit Payment Proof</span>
                          </div>
                        ) : (
                          "Submit Payment Details"
                        )}
                      </Button>
                      <div className="p-3 bg-yellow-50 dark:bg-yellow-900/10 rounded border border-yellow-100 dark:border-yellow-900/30">
                        <p className="text-[11px] text-yellow-800 dark:text-yellow-500 text-center leading-relaxed">
                          Note: Please ensure the ID is correct. Verification is a manual process and might take up to 24 hours.
                        </p>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default PaymentPage;
