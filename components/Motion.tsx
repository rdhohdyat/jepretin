"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export default function Motion() {
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        anchors: true,
        lerp: 0.105,
        smoothWheel: true,
        stopInertiaOnNavigate: true,
      });
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);

      const intro = gsap.timeline({
        defaults: { ease: "power3.out", duration: 0.78 },
      });
      intro
        .from(".intro-part", { opacity: 0, y: 22, stagger: 0.075 })
        .from(
          ".snapshot",
          { opacity: 0, y: 45, rotation: 0, stagger: 0.12 },
          0.06,
        )
        .from(
          ".doodle",
          { scale: 0.45, opacity: 0, stagger: 0.06, ease: "back.out(2)" },
          0.32,
        )
        .from(".brush", { scaleX: 0, transformOrigin: "left" }, 0.36);

      gsap.to(".back-print", {
        yPercent: -12,
        rotate: -16,
        scrollTrigger: {
          trigger: ".collage",
          start: "center 42%",
          end: "bottom top",
          scrub: 0.8,
        },
      });
      gsap.to(".front-print", {
        yPercent: 8,
        rotate: 15,
        scrollTrigger: {
          trigger: ".collage",
          start: "center 42%",
          end: "bottom top",
          scrub: 0.8,
        },
      });
      gsap.to(".ribbon-track", {
        x: "-18vw",
        ease: "none",
        scrollTrigger: {
          trigger: ".ribbon",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((section) => {
        gsap.from(section.children, {
          opacity: 0,
          y: 32,
          duration: 0.68,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: { trigger: section, start: "top 93%", once: true },
        });
      });
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, []);
  return null;
}
