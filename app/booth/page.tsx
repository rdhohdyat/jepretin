"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import LayoutSelector, { LAYOUTS } from "@/components/LayoutSelector";
import CameraCapture from "@/components/CameraCapture";
import PhotoEditor, { StickerItem } from "@/components/PhotoEditor";
import ExportButton from "@/components/ExportButton";

type BoothStep = "layout" | "capture" | "edit";

export default function BoothPage() {
  const [step, setStep] = useState<BoothStep>("layout");
  const [selectedLayout, setSelectedLayout] = useState<string>("classic");
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("normal");
  const [stickers, setStickers] = useState<StickerItem[]>([]);
  const [frameColor, setFrameColor] = useState<string>("classic-white");

  const selectedLayoutObj = LAYOUTS.find((l) => l.id === selectedLayout) || LAYOUTS[0];
  const photoCount = selectedLayoutObj.photoCount;

  const handleLayoutNext = () => {
    // Initialize captured photos array with empty strings
    setCapturedPhotos(new Array(photoCount).fill(""));
    setStep("capture");
  };

  const handleCaptureBack = () => {
    setStep("layout");
  };

  const handleCaptureNext = () => {
    setStep("edit");
  };

  const handleEditorBack = () => {
    // Retain captured photos, but reset editing details for clean retakes
    setStickers([]);
    setStep("capture");
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#2D2A26] flex flex-col justify-between overflow-x-hidden">
      {/* Header */}
      <header className="w-full border-b border-stone-200 bg-white/70 backdrop-blur-md sticky top-0 z-40">
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-[#FF5A5F] border-2 border-[#2D2A26] flex items-center justify-center shadow-[2px_2px_0px_0px_#2D2A26] group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:shadow-[1px_1px_0px_0px_#2D2A26] transition-all">
              <Icon icon="solar:camera-bold" className="text-white text-sm md:text-md" />
            </div>
            <span className="text-lg md:text-xl font-bold tracking-tight text-[#2D2A26]">
              next<span className="text-[#FF5A5F]">booth</span>
            </span>
          </Link>
          
          {/* Progress stepper */}
          <div className="flex items-center gap-1.5 sm:gap-4">
            <div className="flex items-center gap-1">
              <div className={`w-6 h-6 rounded-full font-bold text-xs flex items-center justify-center ${step === "layout" ? "bg-[#FF5A5F] text-white border border-[#2D2A26]" : "bg-stone-200 text-stone-600"}`}>
                1
              </div>
              <span className="text-xs font-semibold hidden sm:inline text-stone-600">Pilih Layout</span>
            </div>
            <div className="h-[2px] w-3 sm:w-4 bg-stone-200" />
            <div className="flex items-center gap-1">
              <div className={`w-6 h-6 rounded-full font-bold text-xs flex items-center justify-center ${step === "capture" ? "bg-[#FF5A5F] text-white border border-[#2D2A26]" : "bg-stone-200 text-stone-600"}`}>
                2
              </div>
              <span className="text-xs font-semibold hidden sm:inline text-stone-600">Ambil Foto</span>
            </div>
            <div className="h-[2px] w-3 sm:w-4 bg-stone-200" />
            <div className="flex items-center gap-1">
              <div className={`w-6 h-6 rounded-full font-bold text-xs flex items-center justify-center ${step === "edit" ? "bg-[#FF5A5F] text-white border border-[#2D2A26]" : "bg-stone-200 text-stone-600"}`}>
                3
              </div>
              <span className="text-xs font-semibold hidden sm:inline text-stone-600">Edit &amp; Download</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Flow Content */}
      <main className={`flex-1 w-full ${
        step === "edit" ? "max-w-7xl mx-auto" :
        step !== "capture" ? "max-w-7xl mx-auto py-4 md:py-6" : ""
      }`}>
        {step === "layout" && (
          <LayoutSelector
            selected={selectedLayout}
            onSelect={setSelectedLayout}
            onNext={handleLayoutNext}
          />
        )}
        {step === "capture" && (
          <CameraCapture
            photoCount={photoCount}
            capturedPhotos={capturedPhotos}
            setCapturedPhotos={setCapturedPhotos}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            onNext={handleCaptureNext}
            onBack={handleCaptureBack}
          />
        )}
        {step === "edit" && (
          <PhotoEditor
            layoutId={selectedLayout}
            capturedPhotos={capturedPhotos}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            stickers={stickers}
            setStickers={setStickers}
            frameColor={frameColor}
            setFrameColor={setFrameColor}
            onBack={handleEditorBack}
            exportComponent={
              <ExportButton
                layoutId={selectedLayout}
                capturedPhotos={capturedPhotos}
                activeFilter={activeFilter}
                stickers={stickers}
                frameColor={frameColor}
              />
            }
          />
        )}
      </main>

      {/* Mini Footer - Hidden on mobile */}
      <footer className="hidden md:block py-6 text-center border-t border-stone-200 text-stone-400 text-xs bg-white/40">
        <p>© 2026 nextbooth. Bikin strip foto retro vintage dengan mudah.</p>
      </footer>
    </div>
  );
}
