import { Suspense, lazy } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import LazyChunkErrorBoundary from "@/components/ui/LazyChunkErrorBoundary";

// Below-fold sections: lazy-loaded to cut initial JS and reduce TBT / main-thread work
const ChiefGuestSection = lazy(() => import("@/components/ChiefGuestSection"));
const EventsSection = lazy(() => import("@/components/EventsSection"));
const GallerySection = lazy(() => import("@/components/GallerySection"));
const CoordinatorsSection = lazy(() => import("@/components/CoordinatorsSection"));
const SponsorsSection = lazy(() => import("@/components/SponsorsSection"));
const Footer = lazy(() => import("@/components/Footer"));
const NotificationPopup = lazy(() => import("@/components/NotificationPopup"));

const SectionFallback = () => (
  <div className="flex items-center justify-center py-24">
    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const Index = () => {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <LazyChunkErrorBoundary>
        <Suspense fallback={null}>
          <ChiefGuestSection />
        </Suspense>
      </LazyChunkErrorBoundary>
      <LazyChunkErrorBoundary>
        <Suspense fallback={<SectionFallback />}>
          <EventsSection />
        </Suspense>
      </LazyChunkErrorBoundary>
      <LazyChunkErrorBoundary>
        <Suspense fallback={<SectionFallback />}>
          <GallerySection />
        </Suspense>
      </LazyChunkErrorBoundary>
      <LazyChunkErrorBoundary>
        <Suspense fallback={<SectionFallback />}>
          <CoordinatorsSection />
        </Suspense>
      </LazyChunkErrorBoundary>
      <LazyChunkErrorBoundary>
        <Suspense fallback={null}>
          <SponsorsSection />
        </Suspense>
      </LazyChunkErrorBoundary>
      <LazyChunkErrorBoundary>
        <Suspense fallback={<SectionFallback />}>
          <Footer />
        </Suspense>
      </LazyChunkErrorBoundary>
      <LazyChunkErrorBoundary>
        <Suspense fallback={null}>
          <NotificationPopup />
        </Suspense>
      </LazyChunkErrorBoundary>
    </div>
  );
};

export default Index;
