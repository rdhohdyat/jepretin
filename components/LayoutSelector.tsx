"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";

export interface LayoutOption {
  id: string;
  name: string;
  photoCount: number;
  description: string;
  icon: string;
  previewClass: string;
}

export const LAYOUTS: LayoutOption[] = [
  {
    id: "classic",
    name: "Classic Strip",
    photoCount: 4,
    description: "4 foto tersusun vertikal khas bilik foto vintage",
    icon: "solar:gallery-wide-bold-duotone",
    previewClass: "flex flex-col gap-1 w-16 h-36 bg-white border-2 border-[#2D2A26] p-1 rounded-sm shadow-sm",
  },
  {
    id: "trio",
    name: "Trio Strip",
    photoCount: 3,
    description: "3 foto vertikal, pas untuk komposisi minimalis",
    icon: "solar:gallery-bold-duotone",
    previewClass: "flex flex-col gap-1.5 w-16 h-32 bg-white border-2 border-[#2D2A26] p-1 rounded-sm shadow-sm",
  },
  {
    id: "grid",
    name: "2x2 Grid",
    photoCount: 4,
    description: "4 foto dalam layout kotak 2 baris 2 kolom",
    icon: "solar:widget-bold-duotone",
    previewClass: "grid grid-cols-2 gap-1.5 w-24 h-24 bg-white border-2 border-[#2D2A26] p-1.5 rounded-sm shadow-sm",
  },
  {
    id: "polaroid",
    name: "Classic Polaroid",
    photoCount: 1,
    description: "1 foto dengan bingkai retro ikonik",
    icon: "solar:card-2-bold-duotone",
    previewClass: "flex flex-col gap-1.5 w-24 h-28 bg-white border-2 border-[#2D2A26] p-1.5 pb-6 rounded-sm shadow-sm",
  },
];

interface LayoutSelectorProps {
  selected: string;
  onSelect: (id: string) => void;
  onNext: () => void;
}

export default function LayoutSelector({ selected, onSelect, onNext }: LayoutSelectorProps) {
  const currentIndex = LAYOUTS.findIndex((l) => l.id === selected);

  const handlePrev = () => {
    const prevIndex = (currentIndex - 1 + LAYOUTS.length) % LAYOUTS.length;
    onSelect(LAYOUTS[prevIndex].id);
  };

  const handleNext = () => {
    const nextIndex = (currentIndex + 1) % LAYOUTS.length;
    onSelect(LAYOUTS[nextIndex].id);
  };

  // Indices helper for stacked slider view
  const prevIdx = (currentIndex - 1 + LAYOUTS.length) % LAYOUTS.length;
  const nextIdx = (currentIndex + 1) % LAYOUTS.length;

  const renderLayoutPreview = (layout: LayoutOption) => {
    return (
      <div className="h-36 flex items-center justify-center">
        {layout.id === "classic" && (
          <div className={layout.previewClass}>
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex-1 bg-stone-100 border border-stone-200" />
            ))}
          </div>
        )}
        {layout.id === "trio" && (
          <div className={layout.previewClass}>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex-1 bg-stone-100 border border-stone-200" />
            ))}
          </div>
        )}
        {layout.id === "grid" && (
          <div className={layout.previewClass}>
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-stone-100 border border-stone-200 ratio-square" />
            ))}
          </div>
        )}
        {layout.id === "polaroid" && (
          <div className={layout.previewClass}>
            <div className="flex-1 bg-stone-100 border border-stone-200 aspect-square" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center max-w-5xl mx-auto py-8 px-4 overflow-hidden">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-[#2D2A26] mb-2 uppercase tracking-wide">Pilih Layout Photo Booth</h2>
        <p className="text-stone-500 font-semibold">Sesuaikan jumlah jepretan foto strip retro milikmu</p>
      </div>

      {/* Stacked Carousel Container */}
      <div className="relative w-full max-w-2xl h-[380px] flex items-center justify-center mb-10 px-12 select-none">

        {/* Left Arrow (Neobrutalist) */}
        <button
          onClick={handlePrev}
          className="absolute left-0 md:left-4 z-30 w-12 h-12 rounded-full bg-[#FFD23F] border-3 border-[#2D2A26] flex items-center justify-center cursor-pointer shadow-[3px_3px_0px_0px_#2D2A26] hover:translate-x-[-2px] hover:translate-y-[-2px] active:translate-x-0 active:translate-y-0 transition-all"
        >
          <Icon icon="solar:alt-arrow-left-bold" className="text-xl text-[#2D2A26]" />
        </button>

        {/* Outer Slider Deck */}
        <div className="relative flex items-center justify-center w-full h-full">

          {/* 1. Left Card Preview (Previous) */}
          <div 
            onClick={handlePrev}
            className="absolute left-2 md:left-12 w-20 sm:w-40 md:w-44 h-[180px] sm:h-[260px] md:h-[280px] bg-white/80 border-2 sm:border-3 border-stone-300 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center p-2 sm:p-4 opacity-30 scale-75 sm:scale-85 -translate-x-[40%] sm:translate-x-[-15%] rotate-[-6deg] pointer-events-auto cursor-pointer blur-[0.5px] transition-all duration-300 z-10"
          >
            <div className="scale-[0.5] sm:scale-75 origin-center">{renderLayoutPreview(LAYOUTS[prevIdx])}</div>
            <span className="font-extrabold text-[8px] sm:text-sm text-stone-400 mt-1 sm:mt-2 text-center whitespace-nowrap">{LAYOUTS[prevIdx].name}</span>
          </div>

          {/* 2. Middle Card (Active Selected - Large & Elevated) */}
          <div className="absolute z-20 w-48 sm:w-60 md:w-72 h-[260px] md:h-[340px] bg-white border-3 md:border-4 border-[#2D2A26] rounded-2xl md:rounded-3xl flex flex-col items-center justify-center p-3 md:p-6 shadow-[6px_6px_0px_0px_#FFD23F,6px_6px_0px_3px_#2D2A26] md:shadow-[10px_10px_0px_0px_#FFD23F,10px_10px_0px_4px_#2D2A26] transition-all duration-300">
            <div className="scale-[0.7] sm:scale-85 md:scale-100 origin-center">{renderLayoutPreview(LAYOUTS[currentIndex])}</div>
            <div className="flex items-center gap-1 mt-1 md:mt-4 mb-0.5">
              <Icon icon={LAYOUTS[currentIndex].icon} className="text-sm md:text-lg text-[#FF5A5F]" />
              <span className="font-black text-xs md:text-lg text-[#2D2A26] uppercase tracking-wide">{LAYOUTS[currentIndex].name}</span>
            </div>
            <p className="text-[9px] md:text-[11px] text-stone-500 font-medium text-center leading-tight md:leading-relaxed max-w-[170px] md:max-w-[210px]">{LAYOUTS[currentIndex].description}</p>
            <div className="mt-1.5 md:mt-3 px-2 py-0.5 md:px-3 md:py-1 bg-[#FFFDF9] border-2 border-[#2D2A26] rounded-full text-[9px] md:text-xs font-black text-[#2D2A26] shadow-[2px_2px_0px_0px_#2D2A26]">
              {LAYOUTS[currentIndex].photoCount} JEPRETAN
            </div>
          </div>

          {/* 3. Right Card Preview (Next) */}
          <div 
            onClick={handleNext}
            className="absolute right-2 md:right-12 w-20 sm:w-40 md:w-44 h-[180px] sm:h-[260px] md:h-[280px] bg-white/80 border-2 sm:border-3 border-stone-300 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center p-2 sm:p-4 opacity-30 scale-75 sm:scale-85 translate-x-[40%] sm:translate-x-[15%] rotate-[6deg] pointer-events-auto cursor-pointer blur-[0.5px] transition-all duration-300 z-10"
          >
            <div className="scale-[0.5] sm:scale-75 origin-center">{renderLayoutPreview(LAYOUTS[nextIdx])}</div>
            <span className="font-extrabold text-[8px] sm:text-sm text-stone-400 mt-1 sm:mt-2 text-center whitespace-nowrap">{LAYOUTS[nextIdx].name}</span>
          </div>

        </div>

        {/* Right Arrow (Neobrutalist) */}
        <button
          onClick={handleNext}
          className="absolute right-0 md:right-4 z-30 w-12 h-12 rounded-full bg-[#FFD23F] border-3 border-[#2D2A26] flex items-center justify-center cursor-pointer shadow-[3px_3px_0px_0px_#2D2A26] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-0 active:translate-y-0 transition-all"
        >
          <Icon icon="solar:alt-arrow-right-bold" className="text-xl text-[#2D2A26]" />
        </button>

      </div>

      <button
        onClick={onNext}
        className="w-full sm:w-auto px-12 py-4 bg-[#FF5A5F] text-white font-black text-lg border-3 border-[#2D2A26] rounded-2xl shadow-[6px_6px_0px_0px_#2D2A26] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#2D2A26] transition-all active:scale-95 flex items-center justify-center gap-3 cursor-pointer uppercase tracking-wider"
      >
        <Icon icon="solar:camera-minimalistic-bold" className="text-xl" />
        Mulai Jepret Foto!
      </button>
    </div>
  );
}
