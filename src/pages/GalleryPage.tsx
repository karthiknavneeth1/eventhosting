import { useEffect, useState } from "react";
import { API_URL, getMediaUrl } from "@/lib/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, X } from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface GalleryItem {
  id: string;
  imageUrl: string;
  videoUrl?: string;
  type: 'image' | 'video';
  caption: string;
}

const GalleryPage = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<GalleryItem | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchGallery = async () => {
      try {
        const response = await fetch(`${API_URL}/gallery`);
        if (response.ok) {
          const data = await response.json();
          setItems(data);
        }
      } catch (error) {
        console.error("Failed to fetch gallery:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchGallery();
  }, []);

  const getEmbedUrl = (url: string) => {
    if (!url) return "";
    const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([\w-]{11})/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`;
    const vimeoMatch = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)(?:$|\/|\?)/);
    if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
    return "";
  };

  const isExternalVideo = (url: string) => {
    return url?.includes('youtube.com') || url?.includes('youtu.be') || url?.includes('vimeo.com');
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <Navbar />

      {/* Background Decorative Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-primary/10 blur-[130px] rounded-full translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-secondary/10 blur-[150px] rounded-full -translate-x-1/3" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(73,255,0,0.05)_0%,transparent_50%)]" />
      </div>

      <main className="pt-40 md:pt-52 pb-20 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-bold mb-4"
            >
              Event&nbsp;<span className="text-gradient">Gallery</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-muted-foreground max-w-2xl mx-auto text-lg"
            >
              Explore all the captured moments and highlights from KRIVVAS'26.
            </motion.p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Skeleton key={i} className="aspect-video w-full rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg">No gallery items found yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map((item, index) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => item.type === 'video' && setSelectedVideo(item)}
                  className={`group relative overflow-hidden rounded-xl bg-background border aspect-video cursor-pointer ${item.type === 'video' ? 'ring-primary/20 hover:ring-4 transition-all' : ''}`}
                >
                  {item.type === 'video' && (
                    <div className="absolute top-3 right-3 z-30">
                      <div className="bg-primary text-primary-foreground px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-lg">
                        <Play className="w-3 h-3 fill-current" /> Video
                      </div>
                    </div>
                  )}

                  {item.imageUrl ? (
                    <img 
                      src={getMediaUrl(item.imageUrl)} 
                      alt={item.caption} 
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full w-full bg-muted flex items-center justify-center">
                      <Play className="w-12 h-12 text-primary opacity-50" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4">
                    {item.type === 'video' && (
                      <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center mb-3 transform scale-0 group-hover:scale-100 transition-transform duration-300 shadow-[0_0_20px_rgba(73,255,0,0.5)]">
                        <Play className="w-6 h-6 text-primary-foreground fill-current ml-1" />
                      </div>
                    )}
                    {item.caption && (
                      <p className="text-white text-center font-medium line-clamp-2">{item.caption}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Dialog open={!!selectedVideo} onOpenChange={(open) => !open && setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-transparent border-none ring-0 backdrop-blur-sm">
          <div className="relative aspect-video w-full bg-black/40 rounded-xl overflow-hidden shadow-2xl">
            <Button 
              className="absolute top-4 right-4 z-50 rounded-full bg-black/50 hover:bg-black/80 text-white w-10 h-10 p-0"
              onClick={() => setSelectedVideo(null)}
            >
              <X className="w-6 h-6" />
            </Button>
            
            {selectedVideo && (
              isExternalVideo(selectedVideo.videoUrl!) ? (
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
              )
            )}
          </div>
          {selectedVideo?.caption && (
            <div className="p-4 bg-background/95 backdrop-blur-md border-t">
              <p className="text-foreground font-medium">{selectedVideo.caption}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default GalleryPage;
