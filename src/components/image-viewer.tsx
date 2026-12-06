"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { Work } from "@/data/portfolio";

export function ImageViewer({ images, selected, onSelect, onClose }: { images: Work[]; selected: Work | null; onSelect: (item: Work) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!selected) return;
    const modal = dialog.current;
    if (modal && !modal.open) modal.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [selected]);
  function close() { dialog.current?.close(); onClose(); }
  function step(direction: number) {
    if (!selected) return;
    const index = images.findIndex((item) => item.id === selected.id);
    onSelect(images[(index + direction + images.length) % images.length]);
  }
  return (
      <dialog
        ref={dialog}
        className="image-dialog"
        data-lenis-prevent
        aria-label="Artwork viewer"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          onClose();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          }
        }}
      >
        <div className="viewer-bar">
          <span>
            {selected?.category} / {selected?.subcategory || "Selected work"}
          </span>
          <button
            type="button"
            onClick={close}
            aria-label="Close artwork viewer"
            autoFocus
          >
            Close ✕
          </button>
        </div>
        {selected && (
          <>
            <div className="viewer-image">
              <Image
                src={selected.src}
                alt={selected.title}
                width={selected.width}
                height={selected.height}
                unoptimized
              />
            </div>
            <div className="viewer-bottom">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous artwork"
              >
                ←
              </button>
              <p>
                {selected.title}
                <span>
                  {images.findIndex((item) => item.id === selected.id) + 1} /{" "}
                  {images.length}
                </span>
              </p>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next artwork"
              >
                →
              </button>
            </div>
          </>
        )}
      </dialog>
  );
}
