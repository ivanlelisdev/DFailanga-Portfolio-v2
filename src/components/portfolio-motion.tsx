"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>("#portfolio");
    const dot = cursor.current;
    if (!root || !dot) return;
    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let x = -100, y = -100, renderedX = -100, renderedY = -100;
    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      const target = event.target instanceof Element ? event.target : null;
      root.classList.add("cursor-on");
      root.classList.toggle("cursor-open", !!target?.closest(".work-button, .professional-card button, .professional-brochure button"));
      root.classList.toggle("cursor-big", !!target?.closest("a, button, summary"));
      root.classList.toggle("cursor-view", !!target?.closest(".art, video"));
    };
    const leave = () => root.classList.remove("cursor-on");
    const animate = () => {
      renderedX += (x - renderedX) * 0.2;
      renderedY += (y - renderedY) * 0.2;
      dot.style.transform = `translate3d(${renderedX}px, ${renderedY}px, 0)`;
      frame = requestAnimationFrame(animate);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.classList.remove("cursor-enabled", "cursor-on", "cursor-open", "cursor-big", "cursor-view");
      if (media.matches) {
        root.classList.add("cursor-enabled");
        root.addEventListener("pointermove", move, { passive: true });
        root.addEventListener("pointerleave", leave);
        frame = requestAnimationFrame(animate);
      }
    };
    media.addEventListener("change", update);
    update();
    return () => {
      media.removeEventListener("change", update);
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.classList.remove("cursor-enabled", "cursor-on", "cursor-open", "cursor-big", "cursor-view");
    };
  }, []);

  return <div className="custom-cursor" ref={cursor} aria-hidden="true"><span>OPEN</span></div>;
}

export function MotionControl() {
  const [paused, setPaused] = useState(false);
  const loops = useRef<gsap.core.Tween[]>([]);
  const pausePreference = useRef(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let cleanup = () => {};
    const update = () => {
      cleanup();
      if (!media.matches) return;
      const lenis = new Lenis({ anchors: { offset: -28 } });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      cleanup = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    };
    media.addEventListener("change", update);
    update();
    return () => {
      media.removeEventListener("change", update);
      cleanup();
    };
  }, []);
  useGSAP(() => {
    const root = document.querySelector<HTMLElement>("#portfolio");
    if (!root) return;
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.from(".hero-title", {
          y: 32,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          clearProps: "all",
        });
        gsap.from(".hero-float", {
          y: 50,
          opacity: 0,
          duration: 1.25,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "opacity,translate",
        });
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 28,
            opacity: 0,
            filter: "blur(8px)",
            duration: 0.85,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 94%",
              toggleActions: "play none none reverse",
            },
          });
        });
        gsap.utils
          .toArray<HTMLElement>(
            ".identity-art, .chapter-card, .poster, .print-art, .merch-art",
          )
          .forEach((el) => {
            gsap.from(el, {
              y: 45,
              opacity: 0,
              filter: "blur(8px)",
              duration: 1.05,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 94%",
                toggleActions: "play none none reverse",
              },
            });
          });
        loops.current = gsap.utils
          .toArray<HTMLElement>(".hero-float")
          .map((el, index) =>
            gsap.to(el, {
              y: index % 2 ? -10 : 10,
              duration: 3 + index * 0.3,
              repeat: -1,
              yoyo: true,
              paused: pausePreference.current,
              ease: "sine.inOut",
              delay: 1.5,
            }),
          );
        const portrait = root.querySelector<HTMLElement>(".portrait-wrap");
        const photo = portrait?.querySelector<HTMLElement>(".portrait");
        const movePortrait = (event: PointerEvent) => {
          if (!portrait || !photo || pausePreference.current) return;
          const rect = portrait.getBoundingClientRect();
          gsap.to(photo, {
            x: ((event.clientX - rect.left) / rect.width - 0.5) * 16,
            y: ((event.clientY - rect.top) / rect.height - 0.5) * 12,
            rotation: ((event.clientX - rect.left) / rect.width - 0.5) * 3,
            duration: 0.45,
            overwrite: true,
          });
        };
        const resetPortrait = () => {
          if (photo) gsap.to(photo, { x: 0, y: 0, rotation: 0, duration: 0.45, overwrite: true });
        };
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          portrait?.addEventListener("pointermove", movePortrait);
          portrait?.addEventListener("pointerleave", resetPortrait);
        }
        return () => {
          portrait?.removeEventListener("pointermove", movePortrait);
          portrait?.removeEventListener("pointerleave", resetPortrait);
          if (photo) gsap.set(photo, { clearProps: "transform" });
          loops.current = [];
        };
      },
      root,
    );
    return () => {
      media.revert();
      root.removeAttribute("data-motion");
    };
  }, []);

  return (
    <button
      className="motion-control"
      type="button"
      aria-pressed={paused}
      aria-label={paused ? "Resume motion" : "Pause motion"}
      onClick={() => {
        const next = !paused;
        setPaused(next);
        pausePreference.current = next;
        if (next) gsap.to(".portrait", { x: 0, y: 0, rotation: 0, duration: 0.2, overwrite: true });
        document
          .querySelector("#portfolio")
          ?.setAttribute("data-motion", next ? "paused" : "playing");
        loops.current.forEach((tween) => tween.paused(next));
      }}
    >
      <span aria-hidden="true">{paused ? "▷" : "Ⅱ"}</span>
      <span className="motion-label">
        {paused ? "Resume motion" : "Pause motion"}
      </span>
    </button>
  );
}
