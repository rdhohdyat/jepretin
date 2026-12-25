"use client";
import { useState, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowLeft, Check } from "lucide-react";
import JepretinLogo from "@/components/JepretinLogo";
import { layouts } from "@/components/Print";
import LayoutSelector from "@/components/LayoutSelector";
import CameraCapture from "@/components/CameraCapture";
import PhotoEditor from "@/components/PhotoEditor";
import { useDesign } from "@/lib/design";

const steps = ["Layout", "Foto", "Edit"];
export default function Booth({ initial }: { initial?: string }) {
  const preset = layouts.find((l) => l.id === initial);
  const [layout, select] = useState(preset ?? layouts[0]);
  const [step, setStep] = useState(preset ? 1 : 0);
  const [photos, setPhotos] = useState<string[]>(() =>
    Array(layout.count).fill(""),
  );
  const history = useDesign();
  const main = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(main.current, {
        opacity: 0,
        y: 14,
        duration: 0.38,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    });
    return () => motion.revert();
  }, [step]);

  function choose(next: typeof layout) {
    if (next.id !== layout.id) {
      if (
        photos.some(Boolean) &&
        !window.confirm("Ganti layout dan hapus foto serta hiasan sesi ini?")
      )
        return;
      select(next);
      setPhotos(Array(next.count).fill(""));
      history.restart({ stickers: [], caption: { text: "", date: "" } });
    }
    setStep(1);
  }
  function leave() {
    return (
      !photos.some(Boolean) ||
      window.confirm(
        "Keluar dari booth? Foto dan editan yang belum diunduh akan hilang.",
      )
    );
  }

  return (
    <div className="studio">
      <header className="studio-nav">
        <Link
          href="/"
          aria-label="Beranda Jepretin"
          onClick={(e) => {
            if (!leave()) e.preventDefault();
          }}
        >
          <JepretinLogo className="logo" />
        </Link>
        <ol>
          {steps.map((label, i) => (
            <li
              key={label}
              aria-label={label}
              aria-current={step === i ? "step" : undefined}
              className={i <= step ? "reached" : ""}
            >
              <i>{step > i ? <Check size={16} /> : i + 1}</i>
              <span>{label}</span>
            </li>
          ))}
        </ol>
        {step > 0 ? (
          <button onClick={() => setStep(step - 1)}>
            <ArrowLeft size={18} />
            Kembali
          </button>
        ) : (
          <Link
            href="/"
            onClick={(e) => {
              if (!leave()) e.preventDefault();
            }}
          >
            <ArrowLeft size={18} />
            Beranda
          </Link>
        )}
      </header>
      <main ref={main} tabIndex={-1} aria-label={steps[step]}>
        {step === 0 && (
          <LayoutSelector selected={layout.id} onSelect={choose} />
        )}
        {step === 1 && (
          <CameraCapture
            photos={photos}
            setPhotos={setPhotos}
            name={layout.name}
            filter={history.design.filter}
            setFilter={(filter) => history.restart({ filter })}
            onNext={() => setStep(2)}
          />
        )}
        {step === 2 && (
          <PhotoEditor
            layoutId={layout.id}
            photos={photos}
            history={history}
            onBack={() => setStep(1)}
          />
        )}
      </main>
    </div>
  );
}
