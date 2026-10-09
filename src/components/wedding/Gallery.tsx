"use client";
import { useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import { wedding } from "@/src/config/wedding";
export function Gallery() {
  const [index, setIndex] = useState(0);
  const move = (step: number) =>
    setIndex(
      (i) => (i + step + wedding.gallery.length) % wedding.gallery.length,
    );
  return (
    <Dialog.Root>
      <div className="gallery-grid">
        {wedding.gallery.map((photo, i) => (
          <Dialog.Trigger
            key={photo.src}
            className={`gallery-photo gallery-photo-${i}`}
            onClick={() => setIndex(i)}
            aria-label={`View photo: ${photo.alt}`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 600px) 80vw, 33vw"
            />
            <span>
              <Plus size={24} />
            </span>
          </Dialog.Trigger>
        ))}
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="lightbox-overlay" />
        <Dialog.Content
          className="lightbox"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") move(1);
            if (e.key === "ArrowLeft") move(-1);
          }}
        >
          <Dialog.Title className="sr-only">Our photo album</Dialog.Title>
          <Dialog.Description className="sr-only">
            Use the arrow keys to browse and Escape to close.
          </Dialog.Description>
          <Dialog.Close className="lightbox-close" aria-label="Close photo">
            <X />
          </Dialog.Close>
          <button
            className="lightbox-prev"
            onClick={() => move(-1)}
            aria-label="Previous photo"
          >
            <ArrowLeft />
          </button>
          <div className="lightbox-photo">
            <Image
              src={wedding.gallery[index].src}
              alt={wedding.gallery[index].alt}
              fill
              sizes="90vw"
            />
          </div>
          <button
            className="lightbox-next"
            onClick={() => move(1)}
            aria-label="Next photo"
          >
            <ArrowRight />
          </button>
          <p className="lightbox-caption" aria-live="polite">
            {index + 1} / {wedding.gallery.length} —{" "}
            {wedding.gallery[index].alt}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
