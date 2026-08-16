"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { FILTERS } from "@/lib/filters";

export interface StickerItem {
  id: string;
  type: "icon" | "text" | "png";
  color: string; // Icon name, text string, or PNG path
  scale: number; // percentage (0 to 100) relative to strip container
  value: string; // percentage (0 to 100) relative to strip container
  x: number; // size multiplier
  y: number;
}

interface PhotoEditorProps {
  activeFilter: string;
  capturedPhotos: string[];
  exportComponent: React.ReactNode;
  frameColor: string;
  layoutId: string;
  onBack: () => void;
  setActiveFilter: (filter: string) => void;
  setFrameColor: (color: string) => void;
  setStickers: (stickers: StickerItem[]) => void;
  stickers: StickerItem[];
}

// FILTERS is imported from @/lib/filters

import { FRAMES } from "@/lib/frames";

// PNG sticker list from public/stickers/
const PNG_STICKERS = Array.from({ length: 35 }, (_, i) => `/stickers/${i + 1}.png`);

const STICKER_OPTIONS = [
  "solar:heart-bold",
  "solar:stars-bold",
  "solar:star-bold",
  "solar:emoji-funny-square-bold",
  "solar:smile-circle-bold",
  "solar:crown-bold",
  "solar:cup-first-bold",
  "solar:sun-bold",
  "solar:moon-bold",
  "solar:paw-bold",
  "solar:balloon-bold",
  "solar:ribbon-bold",
  "solar:ufo-bold",
  "solar:star-rainbow-bold",
];

const STICKER_COLORS = [
  "#FF5A5F",
  "#FFD23F",
  "#4CAF50",
  "#00B4D8",
  "#9D4EDD",
  "#FF85A1",
  "#2D2A26",
  "#FFFFFF",
];

export default function PhotoEditor({
  layoutId,
  capturedPhotos,
  activeFilter,
  setActiveFilter,
  stickers,
  setStickers,
  frameColor,
  setFrameColor,
  onBack,
  exportComponent,
}: PhotoEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [showTextColorPicker, setShowTextColorPicker] = useState(false);
  const [textStickerColor, setTextStickerColor] = useState("#FF5A5F");

  // Interaction tracking state
  const [dragState, setDragState] = useState<{
    startLeft: number;
    startTop: number;
    startX: number;
    startY: number;
    stickerId: string;
  } | null>(null);

  const [resizeState, setResizeState] = useState<{
    startScale: number;
    startX: number;
    stickerId: string;
  } | null>(null);

  // Add sticker to the workspace
  const addIconSticker = (iconName: string) => {
    const newSticker: StickerItem = {
      id: `sticker-${Date.now()}`,
      type: "icon",
      color: "#FF5A5F",
      scale: 1,
      value: iconName,
      x: 40,
      y: 40,
    };
    setStickers([...stickers, newSticker]);
    setSelectedStickerId(newSticker.id);
  };

  const addPngSticker = (path: string) => {
    const newSticker: StickerItem = {
      id: `sticker-${Date.now()}`,
      type: "png",
      color: "",
      scale: 1,
      value: path,
      x: 40,
      y: 40,
    };
    setStickers([...stickers, newSticker]);
    setSelectedStickerId(newSticker.id);
  };

  const addTextSticker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newSticker: StickerItem = {
      id: `sticker-${Date.now()}`,
      type: "text",
      color: textStickerColor,
      scale: 1.2,
      value: inputText.trim(),
      x: 35,
      y: 45,
    };
    setStickers([...stickers, newSticker]);
    setSelectedStickerId(newSticker.id);
    setInputText("");
  };

  // Sticker dragging handlers
  const handleStickerDragStart = (e: React.MouseEvent | React.TouchEvent, sticker: StickerItem) => {
    e.stopPropagation();
    setSelectedStickerId(sticker.id);

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    setDragState({
      startLeft: sticker.x,
      startTop: sticker.y,
      startX: clientX,
      startY: clientY,
      stickerId: sticker.id,
    });
  };

  // Sticker resizing handlers
  const handleStickerResizeStart = (e: React.MouseEvent | React.TouchEvent, sticker: StickerItem) => {
    e.stopPropagation();
    e.preventDefault();

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;

    setResizeState({
      startScale: sticker.scale,
      startX: clientX,
      stickerId: sticker.id,
    });
  };

  // Handle movements globally
  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      // Handle Dragging
      if (dragState && containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();

        // Calculate deltas in pixels
        const deltaX = clientX - dragState.startX;
        const deltaY = clientY - dragState.startY;

        // Convert deltas to percentage
        const pctDeltaX = (deltaX / containerRect.width) * 100;
        const pctDeltaY = (deltaY / containerRect.height) * 100;

        let newX = Math.max(0, Math.min(100, dragState.startLeft + pctDeltaX));
        let newY = Math.max(0, Math.min(100, dragState.startTop + pctDeltaY));

        setStickers(
          stickers.map((s) => (s.id === dragState.stickerId ? { ...s, x: newX, y: newY } : s))
        );
      }

      // Handle Resizing
      if (resizeState) {
        const deltaX = clientX - resizeState.startX;
        // Scale factor changes by deltaX pixels
        const scaleChange = deltaX * 0.015;
        const newScale = Math.max(0.4, Math.min(4.0, resizeState.startScale + scaleChange));

        setStickers(
          stickers.map((s) => (s.id === resizeState.stickerId ? { ...s, scale: newScale } : s))
        );
      }
    };

    const handleEnd = () => {
      setDragState(null);
      setResizeState(null);
    };

    if (dragState || resizeState) {
      window.addEventListener("mousemove", handleMove, { passive: false });
      window.addEventListener("mouseup", handleEnd);
      window.addEventListener("touchmove", handleMove, { passive: false });
      window.addEventListener("touchend", handleEnd);
    }

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleEnd);
    };
  }, [dragState, resizeState, stickers]);

  const deleteSticker = (stickerId: string) => {
    setStickers(stickers.filter((s) => s.id !== stickerId));
    if (selectedStickerId === stickerId) {
      setSelectedStickerId(null);
    }
  };

  const changeStickerColor = (stickerId: string, color: string) => {
    setStickers(stickers.map((s) => (s.id === stickerId ? { ...s, color } : s)));
  };

  const selectedSticker = stickers.find((s) => s.id === selectedStickerId);
  const activeFilterDef = FILTERS.find((f) => f.id === activeFilter);

  // Render photostrip structure based on selected layout
  const renderPhotoStrip = () => {
    const isClassic = layoutId === "classic";
    const isTrio = layoutId === "trio";
    const isGrid = layoutId === "grid";
    const isPolaroid = layoutId === "polaroid";

    const frameInfo = FRAMES.find((fc) => fc.id === frameColor) || FRAMES[0];

    return (
      <div
        ref={containerRef}
        className="relative border-3 border-[#2D2A26] p-4 transition-all duration-200 select-none shadow-[8px_8px_0px_0px_#2D2A26]"
        style={{
          ...frameInfo.previewStyle,
          paddingBottom: isClassic || isTrio || isPolaroid ? "48px" : "16px",
          width: isClassic || isTrio ? "260px" : isGrid ? "340px" : "300px",
        }}
        onClick={() => setSelectedStickerId(null)}
      >
        {/* Photos grid */}
        <div
          className={`
            ${isClassic || isTrio ? "flex flex-col gap-3" : ""}
            ${isGrid ? "grid grid-cols-2 gap-3" : ""}
            ${isPolaroid ? "flex flex-col" : ""}
          `}
        >
          {capturedPhotos.map((photo, index) => (
            <div
              key={index}
              className={`aspect-[4/3] w-full border-2 border-[#2D2A26] overflow-hidden bg-stone-100 relative ${activeFilterDef?.extras?.includes("grain") ? "film-grain" : ""
                }`}
            >
              <img
                src={photo}
                alt={`Photo ${index + 1}`}
                className="w-full h-full object-cover select-none pointer-events-none"
                style={{ filter: activeFilterDef && activeFilterDef.canvasFilter !== "none" ? activeFilterDef.canvasFilter : undefined }}
              />
            </div>
          ))}
        </div>

        {/* Footer Brand text on Strip */}
        {(isClassic || isTrio || isPolaroid) && (
          <div
            className={`absolute bottom-3 left-0 right-0 text-center font-bold tracking-widest text-xs uppercase flex items-center justify-center gap-1 ${frameInfo.textClass}`}
          >
            <Icon icon="solar:star-rainbow-bold" className="text-[#FF5A5F]" />
            nextbooth
            <Icon icon="solar:star-rainbow-bold" className="text-[#FFD23F]" />
          </div>
        )}

        {/* Dynamic Sticker Overlays */}
        {stickers.map((sticker) => {
          const isSelected = selectedStickerId === sticker.id;

          return (
            <div
              key={sticker.id}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedStickerId(sticker.id);
              }}
              className={`absolute cursor-move select-none ${isSelected ? "outline-2 outline-dashed outline-[#FF5A5F] outline-offset-4 z-50" : "z-30 hover:outline-1 hover:outline-dashed hover:outline-stone-400"
                }`}
              style={{
                left: `${sticker.x}%`,
                top: `${sticker.y}%`,
                transform: `translate(-50%, -50%) scale(${sticker.scale})`,
                transformOrigin: "center center",
              }}
            >
              {/* Sticker Content */}
              {sticker.type === "icon" ? (
                <div
                  onMouseDown={(e) => handleStickerDragStart(e, sticker)}
                  onTouchStart={(e) => handleStickerDragStart(e, sticker)}
                >
                  <Icon
                    icon={sticker.value}
                    style={{ color: sticker.color }}
                    className="text-4xl pointer-events-none drop-shadow-[1px_2px_1px_rgba(0,0,0,0.15)]"
                  />
                </div>
              ) : sticker.type === "png" ? (
                <div
                  onMouseDown={(e) => handleStickerDragStart(e, sticker)}
                  onTouchStart={(e) => handleStickerDragStart(e, sticker)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sticker.value}
                    alt="sticker"
                    className="w-16 h-16 object-contain pointer-events-none drop-shadow-[1px_2px_3px_rgba(0,0,0,0.2)]"
                    draggable={false}
                  />
                </div>
              ) : (
                <div
                  onMouseDown={(e) => handleStickerDragStart(e, sticker)}
                  onTouchStart={(e) => handleStickerDragStart(e, sticker)}
                  style={{ color: sticker.color }}
                  className="font-bold text-lg whitespace-nowrap bg-white/95 px-2 py-0.5 rounded border border-[#2D2A26] drop-shadow-[2px_2px_0px_#2D2A26] pointer-events-auto"
                >
                  {sticker.value}
                </div>
              )}

              {/* Interaction Controls */}
              {isSelected && (
                <>
                  {/* Delete Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSticker(sticker.id);
                    }}
                    className="absolute -top-6 -right-6 w-5 h-5 bg-[#FF5A5F] text-white border border-[#2D2A26] rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:scale-110 active:scale-95 z-50"
                  >
                    <Icon icon="solar:trash-bin-trash-bold" className="text-[10px]" />
                  </button>

                  {/* Resize Handle */}
                  <div
                    onMouseDown={(e) => handleStickerResizeStart(e, sticker)}
                    onTouchStart={(e) => handleStickerResizeStart(e, sticker)}
                    className="absolute -bottom-6 -right-6 w-5 h-5 bg-[#FFD23F] border border-[#2D2A26] rounded-full flex items-center justify-center cursor-se-resize shadow-sm hover:scale-110 active:scale-95 z-50"
                  >
                    <Icon icon="solar:scale-bold" className="text-[10px] text-stone-800" />
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-4 md:py-8 px-3 md:px-4">
      {/* Editor Header */}
      <div className="flex items-center justify-between w-full mb-4 md:mb-8">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-stone-500 hover:text-stone-800 transition-colors font-semibold text-sm"
        >
          <Icon icon="solar:arrow-left-bold" />
          <span>Ulangi Foto</span>
        </button>
        <h2 className="font-bold text-base md:text-xl text-stone-800">Retro Photo Editor</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-8 items-start">
        {/* Left Column: Photo strip preview */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center min-h-[200px] md:min-h-[450px] p-3 md:p-6 bg-stone-100/40 border border-stone-200 rounded-2xl md:rounded-3xl">
          {renderPhotoStrip()}
          <p className="text-stone-400 text-[10px] mt-3 md:mt-6 text-center">
            Tips: Klik stiker untuk geser, resize, atau hapus.
          </p>
        </div>

        {/* Right Column: Customizer sidebar */}
        <div className="lg:col-span-7 space-y-4 md:space-y-6">
          {/* Filters Tab */}
          <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm">
            <h3 className="font-bold text-stone-800 mb-3 md:mb-4 flex items-center gap-2 text-sm md:text-base">
              <Icon icon="solar:magic-stick-bold-duotone" className="text-[#FF5A5F] text-xl" />
              1. Pilih Filter
            </h3>
            <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-5 xl:grid-cols-6 gap-2 max-h-52 md:max-h-72 overflow-y-auto pr-1 custom-scrollbar">
              {FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all cursor-pointer gap-1 ${isActive
                      ? "border-[#FF5A5F] bg-[#FF5A5F]/5"
                      : "border-stone-100 hover:border-stone-300 text-stone-600"
                      }`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-stone-100 border border-stone-200 overflow-hidden relative flex-shrink-0">
                      {capturedPhotos[0] ? (
                        <img
                          src={capturedPhotos[0]}
                          alt="preview"
                          className="w-full h-full object-cover scale-125"
                          style={{ filter: filter.canvasFilter === "none" ? undefined : filter.canvasFilter }}
                        />
                      ) : (
                        <span className="flex items-center justify-center w-full h-full text-lg">{filter.emoji}</span>
                      )}
                    </div>
                    <span className={`text-[9px] text-center leading-tight w-full font-semibold ${isActive ? "text-[#FF5A5F]" : "text-stone-500"
                      }`}>{filter.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Frame Colors Tab */}
          <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm">
            <h3 className="font-bold text-stone-800 mb-3 md:mb-4 flex items-center gap-2 text-sm md:text-base">
              <Icon icon="solar:palette-bold-duotone" className="text-[#FFD23F] text-xl" />
              2. Warna Bingkai
            </h3>
            <div className="flex gap-3 flex-wrap">
              {FRAMES.map((fc) => {
                const isActive = frameColor === fc.id;
                return (
                  <button
                    key={fc.id}
                    onClick={() => setFrameColor(fc.id)}
                    className={`w-10 h-10 rounded-full border-3 transition-transform cursor-pointer relative flex items-center justify-center shadow-[2px_2px_0px_0px_#2D2A26] hover:translate-y-[-2px] active:translate-y-0 ${isActive ? "border-[#FF5A5F] scale-110" : "border-[#2D2A26] hover:scale-105"
                      }`}
                    style={fc.previewStyle}
                    title={fc.name}
                  >
                    {isActive && (
                      <Icon
                        icon="solar:check-circle-bold"
                        className={fc.id === "retro-black" ? "text-white text-lg" : "text-stone-800 text-lg"}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stickers Tab */}
          <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm">
            <h3 className="font-bold text-stone-800 mb-3 md:mb-4 flex items-center gap-2 text-sm md:text-base">
              <Icon icon="solar:sticker-smile-square-bold-duotone" className="text-[#9D4EDD] text-xl" />
              3. Tambah Stiker
            </h3>

            {/* PNG Sticker Grid (primary) */}
            <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">🖼️ Stiker Gambar</p>
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 mb-4 max-h-44 overflow-y-auto custom-scrollbar pr-1">
              {PNG_STICKERS.map((path) => (
                <button
                  key={path}
                  onClick={() => addPngSticker(path)}
                  className="aspect-square rounded-xl bg-stone-50 border-2 border-stone-100 hover:border-[#FF5A5F] hover:scale-110 active:scale-95 transition-all flex items-center justify-center cursor-pointer p-1 overflow-hidden"
                  title={path}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={path} alt="sticker" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>


            {/* Sticker Color Modifier (Only shows if a sticker is active/selected) */}
            {selectedSticker && (
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="text-xs font-semibold text-stone-600 flex items-center gap-1">
                  <Icon icon="solar:paint-roller-bold" />
                  Warna Stiker Aktif:
                </span>
                <div className="flex gap-1.5 flex-wrap">
                  {STICKER_COLORS.map((col) => {
                    const isColActive = selectedSticker.color === col;
                    return (
                      <button
                        key={col}
                        onClick={() => changeStickerColor(selectedSticker.id, col)}
                        className={`w-6 h-6 rounded-full border border-stone-300 transition-transform ${isColActive ? "scale-110 ring-2 ring-[#FF5A5F]" : "hover:scale-105"
                          }`}
                        style={{ backgroundColor: col }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add Custom Text Sticker */}
            <form onSubmit={addTextSticker} className="pt-4 border-t border-stone-100">
              <span className="block text-xs font-semibold text-stone-600 mb-2">Tambah Tulisan Sendiri:</span>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Ketik tulisan retro..."
                    maxLength={20}
                    className="w-full px-4 py-2.5 bg-stone-50 border-2 border-stone-200 rounded-xl focus:border-[#FF5A5F] focus:bg-white outline-none transition-colors text-sm"
                  />
                  {/* Color circle triggers mini picker */}
                  <button
                    type="button"
                    onClick={() => setShowTextColorPicker(!showTextColorPicker)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border border-stone-300 cursor-pointer"
                    style={{ backgroundColor: textStickerColor }}
                    title="Pilih warna teks"
                  />

                  {/* Text Color Picker Overlay */}
                  {showTextColorPicker && (
                    <div className="absolute right-3 top-12 bg-white border border-stone-200 p-2.5 rounded-xl shadow-lg z-50 flex gap-1.5 flex-wrap w-44">
                      {STICKER_COLORS.map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => {
                            setTextStickerColor(col);
                            setShowTextColorPicker(false);
                          }}
                          className="w-6 h-6 rounded-full border border-stone-300 cursor-pointer"
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-stone-800 text-white font-bold rounded-xl text-sm border-2 border-stone-800 hover:bg-stone-700 hover:border-stone-700 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Icon icon="solar:text-bold" />
                  <span>Tambah</span>
                </button>
              </div>
            </form>
          </div>

          {/* Export / Download Component wrapper */}
          <div className="pt-2 md:pt-4 pb-6">{exportComponent}</div>
        </div>
      </div>
    </div>
  );
}
