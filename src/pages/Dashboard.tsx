import { useMyRegistrations } from "@/hooks/useRegistrations";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getMediaUrl } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, QrCode, CreditCard, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogTrigger 
} from "@/components/ui/dialog";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";

const Dashboard = () => {
  const { user } = useAuth();
  const { data: registrations, isLoading } = useMyRegistrations();

  if (isLoading) return <Skeleton className="h-screen w-full" />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="container mx-auto px-4 pt-40 md:pt-52 pb-16">
        <div className="max-w-5xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
            <p className="text-muted-foreground">Manage your event registrations and passes.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {!Array.isArray(registrations) || registrations.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Clock className="w-12 h-12 text-muted-foreground mb-4" />
                  <h2 className="text-xl font-semibold">No registrations yet</h2>
                  <p className="text-muted-foreground mb-6">Explore our featured events and join the action!</p>
                  <Button asChild>
                    <Link to="/#events">Browse Events</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              registrations.map((reg) => (
                <Card key={reg.id} className="overflow-hidden border-border bg-card">
                  <div 
                    className="h-32 bg-cover bg-center"
                    style={{ backgroundImage: `url(${getMediaUrl(reg.Event?.posterImage) || 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800'})` }}
                  />
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-foreground">{reg.Event?.title}</CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {reg.Event?.venue}
                        </CardDescription>
                      </div>
                      <Badge 
                        variant={reg.paymentStatus === 'completed' ? 'secondary' : (reg.paymentStatus === 'pending_verification' ? 'outline' : 'destructive')}
                        className={
                          reg.paymentStatus === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
                          reg.paymentStatus === 'pending_verification' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : ''
                        }
                      >
                        {reg.paymentStatus === 'completed' ? 'Paid' : (reg.paymentStatus === 'pending_verification' ? 'Verifying...' : 'Pending')}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {reg.Event ? new Date(reg.Event.startDate).toLocaleDateString() : ''}
                      </div>
                      <Badge variant="outline" className="text-foreground/70">{reg.registrationType}</Badge>
                    </div>
                    
                    {reg.paymentStatus === 'completed' ? (
                      <div className="pt-4 border-t flex items-center justify-between">
                        <Dialog>
                          <DialogTrigger asChild>
                            <div className="flex items-center gap-2 text-primary font-medium cursor-pointer hover:underline">
                              <QrCode className="w-4 h-4" />
                              View Event Pass
                            </div>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-md text-center">
                            <DialogHeader>
                              <DialogTitle className="text-center">{reg.Event?.title} Pass</DialogTitle>
                              <DialogDescription className="text-center">
                                Present this QR code at the venue for check-in.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="flex flex-col items-center justify-center p-6 space-y-4">
                              <div className="bg-white p-4 rounded-xl shadow-lg border-4 border-primary/20">
                                <QRCodeSVG value={reg.ticketId} size={200} />
                              </div>
                              <div className="space-y-1">
                                <p className="font-bold text-lg">{user?.name}</p>
                                <p className="text-sm text-primary font-mono select-all bg-primary/5 px-2 py-1 rounded">
                                  ID: {reg.ticketId || reg.id.slice(0, 8)}
                                </p>
                                <p className="text-xs text-muted-foreground uppercase tracking-wider">{reg.registrationType} Entry</p>
                              </div>
                              <div className="w-full bg-muted p-3 rounded-lg text-xs text-left grid grid-cols-2 gap-2">
                                <div>
                                  <span className="block font-medium">Venue:</span>
                                  {reg.Event?.venue}
                                </div>
                                <div>
                                  <span className="block font-medium">Date:</span>
                                  {reg.Event ? new Date(reg.Event.startDate).toLocaleDateString() : ''}
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <span className="text-xs text-muted-foreground">Ref: {reg.id.slice(0, 8)}</span>
                      </div>
                    ) : reg.paymentStatus === 'pending_verification' ? (
                        <div className="pt-4 border-t">
                          <div className="bg-muted/50 p-3 rounded-lg flex items-center gap-3">
                            <Clock className="w-4 h-4 text-yellow-600 animate-pulse" />
                            <div className="text-xs">
                              <p className="font-semibold text-foreground">Verification in Progress</p>
                              <p className="text-muted-foreground">Reference: {reg.transactionId}</p>
                            </div>
                          </div>
                        </div>
                    ) : (
                        <Link to={`/payment/${reg.id}`} className="w-full">
                          <Button className="w-full gap-2" variant="hero">
                            <CreditCard className="w-4 h-4" />
                            Complete Payment
                          </Button>
                        </Link>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
