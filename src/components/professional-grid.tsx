"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { Work } from "@/data/portfolio";
import { ImageViewer } from "./image-viewer";

export function ProfessionalGrid({ images }: { images: Work[] }) {
  const [selected, setSelected] = useState<Work | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const isBrochurePage = (asset: Work) => /^WORK DESIGNS\/HIGHLIGHT\/BROCHURE\/(3|8|9|10)\.png$/.test(asset.original);
  const button = (asset: Work) => (
    <button type="button" aria-label={`View ${asset.title}`} onClick={(event) => {
      opener.current = event.currentTarget;
      setSelected(asset);
    }}>
      <figure className="art"><Image src={asset.src} alt={asset.title} width={asset.width} height={asset.height} sizes="(max-width: 700px) 45vw, 45vw" unoptimized /></figure>
      <span className="professional-arrow" aria-hidden="true">↗</span>
    </button>
  );
  return (
    <>
      <div className="professional-grid">
        <div className="professional-brochure" aria-label="Brochure series">
          {images.filter(isBrochurePage).map((asset) => <div key={asset.id}>{button(asset)}</div>)}
        </div>
        <div className="professional-section-label professional-section-label-digital"><span>02 / MORE SELECTED WORK</span><span>DESIGNED TO CONNECT ↘</span></div>
        {images.filter((asset) => !isBrochurePage(asset)).map((asset) => <article className="professional-card" key={asset.id}>{button(asset)}</article>)}
      </div>
      <ImageViewer images={images} selected={selected} onSelect={setSelected} onClose={() => { setSelected(null); opener.current?.focus({ preventScroll: true }); }} />
    </>
  );
}
