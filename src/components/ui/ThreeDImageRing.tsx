"use client";

import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, easeOut, animate } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ThreeDImageRingProps {
  images: string[];
  width?: number;
  perspective?: number;
  imageDistance?: number;
  initialRotation?: number;
  animationDuration?: number;
  staggerDelay?: number;
  hoverOpacity?: number;
  containerClassName?: string;
  ringClassName?: string;
  imageClassName?: string;
  backgroundColor?: string;
  draggable?: boolean;
  mobileBreakpoint?: number;
  mobileScaleFactor?: number;
  inertiaPower?: number;
  inertiaTimeConstant?: number;
  inertiaVelocityMultiplier?: number;
  /** Gap in pixels between each image panel (inset from all sides) */
  gap?: number;
}

export function ThreeDImageRing({
  images = [],
  width = 300,
  perspective = 2000,
  imageDistance = 500,
  initialRotation = 180,
  animationDuration = 1.5,
  staggerDelay = 0.1,
  hoverOpacity = 0.5,
  containerClassName,
  ringClassName,
  imageClassName,
  backgroundColor,
  draggable = true,
  mobileBreakpoint = 768,
  mobileScaleFactor = 0.65,
  inertiaPower = 0.8,
  inertiaTimeConstant = 300,
  inertiaVelocityMultiplier = 20,
  gap = 6,
}: ThreeDImageRingProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const rotationY = useMotionValue(initialRotation);
  const startX = useRef<number>(0);
  const currentRotationY = useRef<number>(initialRotation);
  const isDragging = useRef<boolean>(false);
  const velocity = useRef<number>(0);

  // Track actual container width via ResizeObserver for true responsiveness
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [showImages, setShowImages] = useState(false);

  // Safe guard: always ensure images is an array
  const safeImages = Array.isArray(images) ? images : [];

  const isMobile = containerWidth > 0 && containerWidth < mobileBreakpoint;

  // Ring width derived from container — no CSS scale() transform needed
  const ringWidth = containerWidth > 0
    ? Math.min(width, containerWidth * (isMobile ? 0.55 : 0.38))
    : width;

  const scaledDistance = imageDistance * (isMobile ? mobileScaleFactor : 1) * (ringWidth / width);

  const angle = useMemo(() => 360 / Math.max(safeImages.length, 1), [safeImages.length]);

  const getBgPos = useCallback(
    (imageIndex: number, currentRot: number) => {
      const effectiveRotation = currentRot - 180 - imageIndex * angle;
      const parallaxOffset = ((effectiveRotation % 360 + 360) % 360) / 360;
      return `${-(parallaxOffset * (scaledDistance / 1.5))}px 0px`;
    },
    [angle, scaledDistance]
  );

  // ResizeObserver — measures the real rendered width
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    setContainerWidth(el.offsetWidth);
    return () => ro.disconnect();
  }, []);

  // Keep background parallax in sync with rotation
  useEffect(() => {
    const unsubscribe = rotationY.on("change", (latestRotation) => {
      if (ringRef.current) {
        Array.from(ringRef.current.children).forEach((imgElement, i) => {
          (imgElement as HTMLElement).style.backgroundPosition = getBgPos(i, latestRotation);
        });
      }
      currentRotationY.current = latestRotation;
    });
    return () => unsubscribe();
  }, [rotationY, getBgPos]);

  useEffect(() => {
    setShowImages(true);
  }, []);

  const handleDragStart = (event: React.MouseEvent | React.TouchEvent) => {
    if (!draggable) return;
    isDragging.current = true;
    startX.current = "touches" in event ? event.touches[0].clientX : event.clientX;
    rotationY.stop();
    velocity.current = 0;
    if (ringRef.current) ringRef.current.style.cursor = "grabbing";
    document.addEventListener("mousemove", handleDrag);
    document.addEventListener("mouseup", handleDragEnd);
    document.addEventListener("touchmove", handleDrag);
    document.addEventListener("touchend", handleDragEnd);
  };

  const handleDrag = (event: MouseEvent | TouchEvent) => {
    if (!draggable || !isDragging.current) return;
    const clientX =
      "touches" in event
        ? (event as TouchEvent).touches[0].clientX
        : (event as MouseEvent).clientX;
    const deltaX = clientX - startX.current;
    velocity.current = -deltaX * 0.5;
    rotationY.set(currentRotationY.current + velocity.current);
    startX.current = clientX;
  };

  const handleDragEnd = () => {
    isDragging.current = false;
    if (ringRef.current) {
      ringRef.current.style.cursor = "grab";
      currentRotationY.current = rotationY.get();
    }
    document.removeEventListener("mousemove", handleDrag);
    document.removeEventListener("mouseup", handleDragEnd);
    document.removeEventListener("touchmove", handleDrag);
    document.removeEventListener("touchend", handleDragEnd);

    const initial = rotationY.get();
    const velocityBoost = velocity.current * inertiaVelocityMultiplier;
    const target = initial + velocityBoost;

    animate(initial, target, {
      type: "inertia",
      velocity: velocityBoost,
      power: inertiaPower,
      timeConstant: inertiaTimeConstant,
      restDelta: 0.5,
      modifyTarget: (t) => Math.round(t / angle) * angle,
      onUpdate: (latest) => rotationY.set(latest),
    });

    velocity.current = 0;
  };

  const imageVariants = {
    hidden: { y: 200, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  // Only render ring internals once the container is measured
  const ready = containerWidth > 0 && safeImages.length > 0;

  return (
    <div
      ref={containerRef}
      className={cn("w-full h-full overflow-hidden select-none relative", containerClassName)}
      style={{ backgroundColor }}
      onMouseDown={draggable ? handleDragStart : undefined}
      onTouchStart={draggable ? handleDragStart : undefined}
    >
      {ready && (
        <div
          style={{
            perspective: `${perspective}px`,
            width: `${ringWidth}px`,
            height: `${ringWidth * 1.33}px`,
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <motion.div
            ref={ringRef}
            className={cn("w-full h-full absolute", ringClassName)}
            style={{
              transformStyle: "preserve-3d",
              rotateY: rotationY,
              cursor: draggable ? "grab" : "default",
            }}
          >
            <AnimatePresence>
              {showImages &&
                safeImages.map((imageUrl, index) => (
                  <motion.div
                    key={index}
                    className={cn("absolute", imageClassName)}
                    style={{
                      transformStyle: "preserve-3d",
                      backgroundImage: `url(${imageUrl})`,
                      backgroundSize: "cover",
                      backgroundRepeat: "no-repeat",
                      backfaceVisibility: "hidden",
                      rotateY: index * -angle,
                      z: -scaledDistance,
                      transformOrigin: `50% 50% ${scaledDistance}px`,
                      backgroundPosition: getBgPos(index, currentRotationY.current),
                      // Gap: inset each panel so there's visible spacing between cards
                      top: gap,
                      left: gap,
                      right: gap,
                      bottom: gap,
                    }}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    variants={imageVariants}
                    transition={{
                      delay: index * staggerDelay,
                      duration: animationDuration,
                      ease: easeOut,
                    }}
                    whileHover={{ opacity: 1, transition: { duration: 0.15 } }}
                    onHoverStart={() => {
                      if (isDragging.current) return;
                      if (ringRef.current) {
                        Array.from(ringRef.current.children).forEach((el, i) => {
                          if (i !== index) (el as HTMLElement).style.opacity = `${hoverOpacity}`;
                        });
                      }
                    }}
                    onHoverEnd={() => {
                      if (isDragging.current) return;
                      if (ringRef.current) {
                        Array.from(ringRef.current.children).forEach((el) => {
                          (el as HTMLElement).style.opacity = "1";
                        });
                      }
                    }}
                  />
                ))}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default ThreeDImageRing;
