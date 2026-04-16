import { cn } from "@/lib/utils";
import { createRef, ReactNode, useRef } from "react";

interface ImageTrailProps {
  imageSources: string[];
  content?: ReactNode;
  containerClassName?: string;
  imageClassName?: string;
  triggerDistance?: number;
  maxTrailImages?: number;
  useFadeEffect?: boolean;
}

export default function ImageTrailEffect({
  imageSources,
  content,
  containerClassName,
  maxTrailImages = 6,
  imageClassName = "w-36 h-44",
  triggerDistance = 18,
  useFadeEffect = true,
}: ImageTrailProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const imageRefs = useRef(
    imageSources.map(() => createRef<HTMLImageElement>())
  );
  const zIndexCounterRef = useRef(1);
  const imageIndexRef = useRef(0);
  const lastPositionRef = useRef({ x: 0, y: 0 });

  const calculateDistance = (x: number, y: number) => {
    return Math.hypot(
      x - lastPositionRef.current.x,
      y - lastPositionRef.current.y
    );
  };

  const activateImage = (img: HTMLImageElement, x: number, y: number) => {
    const containerBounds = wrapperRef.current?.getBoundingClientRect();
    if (!containerBounds) return;

    img.style.left = `${x - containerBounds.left}px`;
    img.style.top = `${y - containerBounds.top}px`;

    if (zIndexCounterRef.current > 40) zIndexCounterRef.current = 1;
    img.style.zIndex = String(zIndexCounterRef.current++);
    img.dataset.status = "active";

    if (useFadeEffect) {
      setTimeout(() => {
        img.dataset.status = "inactive";
      }, 1200);
    }

    lastPositionRef.current = { x, y };
  };

  const deactivateImage = (img: HTMLImageElement) => {
    img.dataset.status = "inactive";
  };

  const handleMouseMove = (e: React.MouseEvent | React.Touch) => {
    const clientX = (e as React.MouseEvent).clientX ?? (e as React.Touch).clientX;
    const clientY = (e as React.MouseEvent).clientY ?? (e as React.Touch).clientY;

    if (calculateDistance(clientX, clientY) > window.innerWidth / triggerDistance) {
      const idx = imageIndexRef.current;
      const total = imageRefs.current.length;

      const leadImage = imageRefs.current[idx % total]?.current;
      const tailImage = imageRefs.current[(idx - maxTrailImages + total) % total]?.current;

      if (leadImage) activateImage(leadImage, clientX, clientY);
      if (tailImage) deactivateImage(tailImage);

      imageIndexRef.current++;
    }
  };

  if (!imageSources.length) return <>{content}</>;

  return (
    <div
      ref={wrapperRef}
      onMouseMove={(e) => handleMouseMove(e)}
      onTouchMove={(e) => handleMouseMove(e.touches[0])}
      className={cn("absolute inset-0 overflow-hidden", containerClassName)}
    >
      {imageSources.map((src, i) => (
        <img
          key={i}
          ref={imageRefs.current[i]}
          src={src}
          alt=""
          aria-hidden="true"
          data-index={i}
          data-status="inactive"
          className={cn(
            // base: hidden / scaled-out
            "absolute -translate-x-1/2 -translate-y-1/2 object-cover rounded-xl pointer-events-none select-none",
            "scale-0 opacity-0",
            // active state
            "data-[status='active']:scale-100 data-[status='active']:opacity-100",
            // transitions
            "transition-[transform,opacity]",
            "data-[status='active']:duration-500 data-[status='active']:ease-out",
            "duration-300 ease-in",
            imageClassName
          )}
        />
      ))}
      {content}
    </div>
  );
}
