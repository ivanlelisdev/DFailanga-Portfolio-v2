"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { categories, type Work } from "@/data/portfolio";
import { ImageViewer } from "./image-viewer";

export function Gallery({ images, professional = false }: { images: Work[]; professional?: boolean }) {
  const filters = professional ? [...new Set(images.map((item) => item.category))] : categories;
  const [category, setCategory] = useState("All work");
  const [subcategory, setSubcategory] = useState("All");
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<Work | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const filtered = images.filter(
    (item) =>
      (category === "All work" || item.category === category) &&
      (subcategory === "All" || item.subcategory === subcategory),
  );
  const subcategories = [
    ...new Set(
      images
        .filter((item) => item.category === category)
        .map((item) => item.subcategory)
        .filter(Boolean),
    ),
  ];

  return (
    <section
      className="archive paper-grid"
      id={professional ? "professional-archive" : "archive"}
      aria-labelledby={professional ? "professional-archive-title" : "archive-title"}
    >
      <div className="archive-heading">
        <div>
          <span className="eyebrow">{professional ? "DESIGNED AT WORK" : "THE REST OF THE STORY"}</span>
          <h2 id={professional ? "professional-archive-title" : "archive-title"}>
            {professional ? <>Professional <em>work.</em></> : <>The work <em>archive.</em></>}
          </h2>
        </div>
        <p>
          {professional ? <>Design and photography<br />created in my current role.</> : <>Different formats.<br />The same love for design.</>}
        </p>
      </div>
      <div className="category-filters" aria-label="Work categories">
        {["All work", ...filters].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={category === name}
            onClick={() => {
              setCategory(name);
              setSubcategory("All");
              setExpanded(false);
            }}
          >
            {name}
            <span>
              {name === "All work"
                ? images.length
                : images.filter((item) => item.category === name).length}
            </span>
          </button>
        ))}
      </div>
      {subcategories.length > 0 && (
        <div
          className="subcategory-filters"
          aria-label={`${category} subcategories`}
        >
          {["All", ...subcategories].map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={subcategory === name}
              onClick={() => {
                setSubcategory(name);
                setExpanded(false);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <p className="archive-count" aria-live="polite">
        {filtered.length} pieces / {category}
        {subcategory !== "All" ? ` / ${subcategory}` : ""}
      </p>
      <div className="work-grid">
        {filtered.map((item, index) => (
          <button
            type="button"
            className="work-button"
            key={item.id}
            hidden={!expanded && index >= 12}
            aria-label={`View ${item.title}`}
            onClick={(event) => {
              opener.current = event.currentTarget;
              setSelected(item);
            }}
          >
            <span className="work-image">
              <Image
                src={item.thumbnail!}
                alt={item.title}
                width={item.width}
                height={item.height}
                sizes="(max-width: 600px) 45vw, (max-width: 1000px) 30vw, 23vw"
                unoptimized
              />
              <span className="image-open" aria-hidden="true">
                ↗
              </span>
            </span>
            <span className="work-caption">
              <span>{item.title}</span>
              <span>{item.subcategory || item.category}</span>
            </span>
          </button>
        ))}
      </div>
      {filtered.length > 12 && (
        <button
          className="archive-expand"
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded
            ? "Show fewer pieces ↑"
            : `Show all ${filtered.length} pieces ↓`}
        </button>
      )}
      <ImageViewer images={filtered} selected={selected} onSelect={setSelected} onClose={() => { setSelected(null); opener.current?.focus({ preventScroll: true }); }} />
    </section>
  );
}
