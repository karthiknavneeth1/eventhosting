import { useEffect, useState, lazy, Suspense } from "react";
import { API_URL, getMediaUrl } from "@/lib/api";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Play, X, Images } from "lucide-react";
import { motion } from "framer-motion";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// Lazy-loaded so the 3D ring's heavy dependencies are a separate sub-chunk.
// If this sub-chunk fails on a slow connection the rest of the gallery still renders.
const ThreeDImageRing = lazy(() => import("@/components/ui/ThreeDImageRing"));

interface GalleryItem {
  id: string;
  imageUrl: string;
  videoUrl?: string;
  type: "image" | "video";
  caption: string;
}

const GallerySection = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<GalleryItem | null>(null);
  const [ringImages, setRingImages] = useState<string[]>([]);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const response = await fetch(`${API_URL}/gallery`);
        if (response.ok) {
          const data = await response.json();
          setItems(data.slice(0, 8));
          const imgItems = (data as GalleryItem[])
            .filter((g) => g.type === "image" && g.imageUrl)
            .slice(0, 12)
            .map((g) => getMediaUrl(g.imageUrl) as string)
            .filter(Boolean);
          setRingImages(imgItems);
        }
      } catch (error) {
        console.error("Failed to fetch gallery:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  if (loading || items.length === 0) return null;

  const getEmbedUrl = (url: string) => {
    if (!url) return "";
    const ytMatch = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([\w-]{11})/
    );
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`;
    const vimeoMatch = url.match(
      /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)(?:$|\/|\?)/
    );
    if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
    return "";
  };

  const isExternalVideo = (url: string) =>
    url?.includes("youtube.com") ||
    url?.includes("youtu.be") ||
    url?.includes("vimeo.com");

  const handleClick = (item: GalleryItem) => {
    if (item.type === "video") setSelectedVideo(item);
    else setLightboxItem(item);
  };

  const [featured, ...rest] = items;

  return (
    <section
      id="gallery"
      className="py-20 md:py-32 relative overflow-hidden bg-background"
    >
      {/* Ambient background glows */}
      <div className="absolute top-0 right-0 w-[520px] h-[520px] bg-primary/[0.04] blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[420px] h-[420px] bg-secondary/[0.04] blur-[110px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative z-10">

        {/* ── Section Header ── */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 md:mb-14 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            {/* Eyebrow label */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-[9px] font-black uppercase tracking-[0.35em] text-primary mb-4">
              <Sparkles className="w-2.5 h-2.5 animate-pulse" />
              Captured Moments
            </div>

            {/* Heading */}
            <h2 className="text-4xl sm:text-5xl md:text-[5.5rem] font-black italic uppercase tracking-tighter leading-none font-heading">
              Visual{" "}
              <span className="text-gradient">Masterpieces</span>
            </h2>

            {/* Sub-copy */}
            <p className="text-white/40 text-sm md:text-base mt-3 max-w-md leading-relaxed">
              Reliving the energy, talent, and memories from KRIVVAS.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.5 }}
          >
            <Button
              asChild
              variant="outline"
              className="rounded-full px-7 h-12 border-white/10 bg-white/[0.03] hover:bg-white/[0.07] font-bold uppercase tracking-[0.18em] text-[10px] group transition-all hover:border-primary/40"
            >
              <Link to="/gallery" className="flex items-center gap-2.5">
                <Images className="w-3.5 h-3.5 text-primary" />
                View All
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-primary" />
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* ── 3D Spinner Ring ── */}
        {ringImages.length >= 3 && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative w-full mb-10 md:mb-14"
          >
            {/* Drag hint */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-[9px] font-black uppercase tracking-[0.3em] text-primary">
                <Sparkles className="w-2.5 h-2.5 animate-pulse" />
                Drag to Spin
              </span>
            </div>

            {/* Ring stage */}
            <div className="relative w-full h-[300px] sm:h-[400px] md:h-[460px] rounded-2xl md:rounded-3xl overflow-hidden border border-white/[0.06] bg-white/[0.02]">
              <Suspense fallback={
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              }>
                <ThreeDImageRing
                  images={ringImages}
                  width={260}
                  perspective={2200}
                  imageDistance={480}
                  initialRotation={180}
                  animationDuration={1.4}
                  staggerDelay={0.09}
                  hoverOpacity={0.45}
                  draggable={true}
                  mobileScaleFactor={0.72}
                  inertiaVelocityMultiplier={22}
                  gap={10}
                  containerClassName="w-full h-full"
                  imageClassName="rounded-xl shadow-2xl"
                />
              </Suspense>
              {/* Bottom fade */}
              <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-background to-transparent pointer-events-none" />
            </div>
          </motion.div>
        )}

        {/* ── Editorial Feature + Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-3 md:gap-4">

          {/* ── LEFT: Large featured card ── */}
          {featured && (
            <motion.div
              initial={{ opacity: 0, x: -28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              onClick={() => handleClick(featured)}
              className="group relative cursor-pointer overflow-hidden rounded-2xl md:rounded-3xl border border-white/[0.07] bg-white/[0.02] aspect-[4/3] lg:aspect-auto lg:h-[560px]"
            >
              {/* Image */}
              <img
                src={getMediaUrl(featured.imageUrl)}
                alt={featured.caption}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-105"
              />

              {/* Always-on bottom gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              {/* Video badge */}
              {featured.type === "video" && (
                <div className="absolute top-5 left-5 z-10 flex items-center gap-2 bg-primary text-black px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg">
                  <Play className="w-2.5 h-2.5 fill-black" />
                  Video
                </div>
              )}

              {/* Bottom info */}
              <div className="absolute bottom-0 inset-x-0 p-5 md:p-8 z-10">
                {/* Animated accent line */}
                <div className="w-8 h-[2px] bg-primary mb-3 rounded-full -translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-500" />
                {featured.caption && (
                  <p className="text-white font-bold text-xl md:text-3xl leading-tight tracking-tight">
                    {featured.caption}
                  </p>
                )}
                <p className="text-white/40 text-[10px] font-semibold uppercase tracking-[0.28em] mt-2">
                  KRIVVAS '26 · Featured
                </p>
              </div>

              {/* Hover rim glow */}
              <div className="absolute inset-0 ring-inset ring-0 group-hover:ring-1 group-hover:ring-primary/30 rounded-2xl md:rounded-3xl transition-all duration-500 pointer-events-none" />
            </motion.div>
          )}

          {/* ── RIGHT: 2×2 sub-grid ── */}
          <div className="grid grid-cols-2 gap-3 md:gap-4">
            {rest.slice(0, 4).map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.08 * idx,
                  duration: 0.5,
                  ease: "easeOut",
                }}
                onClick={() => handleClick(item)}
                className="group relative cursor-pointer overflow-hidden rounded-xl md:rounded-2xl border border-white/[0.06] bg-white/[0.02] aspect-square"
              >
                {/* Image */}
                {item.imageUrl ? (
                  <img
                    src={getMediaUrl(item.imageUrl)}
                    alt={item.caption}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full bg-white/[0.04] flex items-center justify-center">
                    <Play className="w-10 h-10 text-primary/40" />
                  </div>
                )}

                {/* Hover caption overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-3 md:p-4">
                  {item.caption && (
                    <p className="text-white text-xs md:text-sm font-semibold leading-tight line-clamp-2 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                      {item.caption}
                    </p>
                  )}
                </div>

                {/* Video play badge */}
                {item.type === "video" && (
                  <div className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-primary flex items-center justify-center shadow-lg">
                    <Play className="w-3 h-3 fill-black text-black ml-0.5" />
                  </div>
                )}

                {/* Hover rim */}
                <div className="absolute inset-0 ring-inset ring-0 group-hover:ring-1 group-hover:ring-primary/25 rounded-xl md:rounded-2xl transition-all duration-500 pointer-events-none" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Bottom strip: remaining items ── */}
        {rest.length > 4 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4 mt-3 md:mt-4">
            {rest.slice(4).map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.06 * idx, duration: 0.5 }}
                onClick={() => handleClick(item)}
                className="group relative cursor-pointer overflow-hidden rounded-xl md:rounded-2xl border border-white/[0.06] bg-white/[0.02] aspect-video"
              >
                {item.imageUrl && (
                  <img
                    src={getMediaUrl(item.imageUrl)}
                    alt={item.caption}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-[1000ms] group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
                {item.type === "video" && (
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                    <Play className="w-2.5 h-2.5 fill-black text-black ml-px" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* ── Image Lightbox ── */}
      <Dialog
        open={!!lightboxItem}
        onOpenChange={(open) => !open && setLightboxItem(null)}
      >
        <DialogContent className="max-w-5xl p-0 overflow-hidden bg-black/90 border border-white/10 rounded-2xl backdrop-blur-xl shadow-2xl">
          <Button
            className="absolute top-4 right-4 z-50 rounded-full bg-white/10 hover:bg-white/20 text-white w-9 h-9 p-0 border border-white/10"
            onClick={() => setLightboxItem(null)}
          >
            <X className="w-4 h-4" />
          </Button>
          {lightboxItem?.imageUrl && (
            <img
              src={getMediaUrl(lightboxItem.imageUrl)}
              alt={lightboxItem.caption}
              className="w-full max-h-[80vh] object-contain"
            />
          )}
          {lightboxItem?.caption && (
            <div className="px-6 py-4 border-t border-white/10">
              <p className="text-white font-semibold text-base">
                {lightboxItem.caption}
              </p>
              <p className="text-primary text-[10px] font-black uppercase tracking-[0.35em] mt-1">
                KRIVVAS '26
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Video Modal ── */}
      <Dialog
        open={!!selectedVideo}
        onOpenChange={(open) => !open && setSelectedVideo(null)}
      >
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black/90 border border-white/10 rounded-2xl backdrop-blur-xl shadow-2xl">
          <div className="relative aspect-video w-full">
            <Button
              className="absolute top-4 right-4 z-50 rounded-full bg-white/10 hover:bg-white/20 text-white w-9 h-9 p-0 border border-white/10"
              onClick={() => setSelectedVideo(null)}
            >
              <X className="w-4 h-4" />
            </Button>
            {selectedVideo &&
              (isExternalVideo(selectedVideo.videoUrl!) ? (
                <iframe
                  src={getEmbedUrl(selectedVideo.videoUrl!)}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={getMediaUrl(selectedVideo.videoUrl!)}
                  controls
                  autoPlay
                  className="w-full h-full"
                />
              ))}
          </div>
          {selectedVideo?.caption && (
            <div className="px-6 py-4 border-t border-white/10">
              <p className="text-white font-semibold text-base">
                {selectedVideo.caption}
              </p>
              <p className="text-primary text-[10px] font-black uppercase tracking-[0.35em] mt-1">
                KRIVVAS '26 Highlights
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default GallerySection;
