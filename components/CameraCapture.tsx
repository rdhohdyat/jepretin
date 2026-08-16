"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";
import { FILTERS } from "@/lib/filters";

interface CameraCaptureProps {
  activeFilter: string;
  capturedPhotos: string[];
  onBack: () => void;
  onNext: () => void;
  photoCount: number;
  setActiveFilter: (f: string) => void;
  setCapturedPhotos: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function CameraCapture({
  photoCount,
  capturedPhotos,
  setCapturedPhotos,
  activeFilter,
  setActiveFilter,
  onNext,
  onBack,
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const thumbnailCanvasRef = useRef<HTMLCanvasElement>(null);
  const thumbIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [hasCameraAccess, setHasCameraAccess] = useState<boolean | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [currentPoseIndex, setCurrentPoseIndex] = useState<number>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCapturingSequence, setIsCapturingSequence] = useState<boolean>(false);
  const [flash, setFlash] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [filterThumbUrl, setFilterThumbUrl] = useState<string>("");

  // Start webcam
  const startCamera = useCallback(async (mode: "user" | "environment" = "user") => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Browser tidak mendukung akses kamera (pastikan menggunakan HTTPS)");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setHasCameraAccess(true);
      setErrorMsg("");
    } catch (err: any) {
      console.error("Camera access error:", err);
      // Fallback without specific resolution constraints
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw err;
        const fallbackStream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: mode }
        });
        streamRef.current = fallbackStream;
        if (videoRef.current) videoRef.current.srcObject = fallbackStream;
        setHasCameraAccess(true);
        setErrorMsg("");
      } catch (fallbackErr: any) {
        console.error("Fallback camera error:", fallbackErr);
        setHasCameraAccess(false);
        setErrorMsg(`Gagal: ${err.name || err.message || "Kamera tidak terdeteksi/izin ditolak"}.`);
      }
    }
  }, []);

  // Update filter thumbnail every 400ms for live preview
  const updateFilterThumb = useCallback(() => {
    if (!videoRef.current || !thumbnailCanvasRef.current) return;
    const video = videoRef.current;
    if (video.readyState < 2) return;
    const canvas = thumbnailCanvasRef.current;
    canvas.width = 120;
    canvas.height = 90;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (facingMode === "user") {
      ctx.translate(120, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, 120, 90);
    setFilterThumbUrl(canvas.toDataURL("image/jpeg", 0.6));
  }, [facingMode]);

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if (thumbIntervalRef.current) clearInterval(thumbIntervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (thumbIntervalRef.current) clearInterval(thumbIntervalRef.current);
    thumbIntervalRef.current = setInterval(updateFilterThumb, 400);
    return () => {
      if (thumbIntervalRef.current) clearInterval(thumbIntervalRef.current);
    };
  }, [updateFilterThumb]);

  const toggleCamera = () => {
    const next = facingMode === "user" ? "environment" : "user";
    setFacingMode(next);
    startCamera(next);
  };

  // Crucial fix: Bind stream to video AFTER React renders the <video> element
  useEffect(() => {
    if (hasCameraAccess && videoRef.current && streamRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
    }
  }, [hasCameraAccess]);

  // Capture single frame from video to dataUrl
  const captureFrame = (): string | null => {
    if (!videoRef.current) return null;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const targetRatio = 4 / 3;
    let sx = 0, sy = 0, sw = vw, sh = vh;
    if (vw / vh > targetRatio) { sw = vh * targetRatio; sx = (vw - sw) / 2; }
    else { sh = vw / targetRatio; sy = (vh - sh) / 2; }
    canvas.width = 800; canvas.height = 600;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    if (facingMode === "user") { ctx.translate(800, 0); ctx.scale(-1, 1); }
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, 800, 600);
    setFlash(true);
    setTimeout(() => setFlash(false), 150);
    return canvas.toDataURL("image/png");
  };

  // Run countdown then capture for a specific index
  const runCountdown = useCallback((targetIndex: number, nextIndex?: number) => {
    setCurrentPoseIndex(targetIndex);
    setCountdown(3);

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null) { clearInterval(interval); return null; }
        if (prev <= 1) {
          clearInterval(interval);
          // Use setTimeout to defer state updates out of the setCountdown updater
          // This prevents the "Cannot update while rendering" React error
          setTimeout(() => {
            const data = captureFrame();
            if (data) {
              setCapturedPhotos((prevPhotos) => {
                const updated = [...prevPhotos];
                updated[targetIndex] = data;
                return updated;
              });
            }
            setCountdown(null);
            if (nextIndex !== undefined && nextIndex < photoCount) {
              setTimeout(() => runCountdown(nextIndex, nextIndex + 1 < photoCount ? nextIndex + 1 : undefined), 1800);
            } else {
              setIsCapturingSequence(false);
            }
          }, 0);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  }, [photoCount, facingMode]);

  const startSequence = () => {
    setIsCapturingSequence(true);
    setCapturedPhotos(new Array(photoCount).fill(""));
    runCountdown(0, photoCount > 1 ? 1 : undefined);
  };

  const retakeSingle = (index: number) => {
    if (isCapturingSequence || countdown !== null) return;
    runCountdown(index);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
        setCapturedPhotos((prev) => {
          const updated = [...prev];
          updated[index] = ev.target!.result as string;
          return updated;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const isAllDone = capturedPhotos.length === photoCount && capturedPhotos.every((p) => p !== "");
  const activeFilterDef = FILTERS.find((f) => f.id === activeFilter);

  return (
    <div className="flex flex-col bg-[#FFFDF9] min-h-[calc(100vh-57px)] md:h-[calc(100vh-73px)] md:overflow-hidden relative">
      {/* Hidden canvas for thumbnail extraction */}
      <canvas ref={thumbnailCanvasRef} className="hidden" />

      {/* Decorative Grid Line Effect (Neo-brutalist) */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] bg-[size:40px_40px] opacity-30 pointer-events-none" />

      {/* ── Main area: vertical on mobile, horizontal on md+ ── */}
      <div className="flex-1 flex flex-col md:flex-row gap-0 md:gap-6 p-3 md:p-6 z-10 md:items-center md:justify-center md:max-h-[calc(100vh-220px)]">

        {/* ── Camera Viewfinder Column ── */}
        <div className="flex flex-col gap-2 md:gap-3 w-full md:max-w-xl md:h-full md:justify-center">
          {/* Camera Viewfinder */}
          <div className="relative aspect-[4/3] w-full border-4 border-[#2D2A26] rounded-2xl md:rounded-3xl overflow-hidden bg-stone-900 shadow-[6px_6px_0px_0px_#2D2A26] md:shadow-[8px_8px_0px_0px_#2D2A26] mx-auto md:max-h-[320px] lg:max-h-[360px]">
            {hasCameraAccess ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                onLoadedMetadata={(e) => {
                  const video = e.currentTarget;
                  video.play().catch(err => console.error("Video play failed:", err));
                  // Force an update to show debug info
                  setHasCameraAccess(true);
                }}
                className={`w-full h-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
                style={{ filter: activeFilterDef && activeFilterDef.canvasFilter !== "none" ? activeFilterDef.canvasFilter : undefined }}
              />
            ) : hasCameraAccess === false ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6 gap-3">
                <Icon icon="solar:camera-slash-bold-duotone" className="text-5xl text-stone-500" />
                <p className="font-bold text-stone-300">Akses Kamera Ditolak</p>
                <p className="text-xs text-stone-500 max-w-xs">{errorMsg}</p>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full gap-2 text-stone-400">
                <Icon icon="solar:spinner-bold" className="text-2xl animate-spin text-[#FF5A5F]" />
                <span>Memulai kamera...</span>
              </div>
            )}

            {/* 3x3 Grid Overlay */}
            {hasCameraAccess && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 grid grid-cols-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className={`${i < 2 ? "border-r border-white/20" : ""}`} />
                  ))}
                </div>
                <div className="absolute inset-0 grid grid-rows-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className={`${i < 2 ? "border-b border-white/20" : ""}`} />
                  ))}
                </div>
              </div>
            )}

            {/* Flash overlay */}
            {flash && <div className="absolute inset-0 bg-white z-40 pointer-events-none" />}

            {/* Countdown overlay */}
            <AnimatePresence>
              {countdown !== null && (
                <motion.div
                  key={countdown}
                  initial={{ opacity: 0, scale: 1.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 z-30 pointer-events-none"
                >
                  <span className="text-[80px] md:text-[100px] font-black text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.6)] leading-none">
                    {countdown}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Active Pose Badge */}
            {hasCameraAccess && (
              <div className="absolute top-3 left-3 z-20 bg-white border-2 border-[#2D2A26] text-[#2D2A26] text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-[2px_2px_0px_0px_#2D2A26]">
                <div className="w-2 h-2 rounded-full bg-[#FF5A5F] animate-pulse" />
                Pose {currentPoseIndex + 1} / {photoCount}
              </div>
            )}
          </div>
        </div>

        {/* ── DESKTOP: Captured Moments Sidebar ── */}
        <div className="hidden md:flex w-36 lg:w-44 flex-col shrink-0 h-full max-h-[320px] lg:max-h-[360px] justify-center mt-[30px]">
          <div className="bg-white border-3 border-[#2D2A26] rounded-3xl p-3 shadow-[6px_6px_0px_0px_#2D2A26] flex flex-col gap-2 h-full justify-between">
            <div className="text-center">
              <p className="font-bold text-stone-800 text-xs tracking-wider uppercase">Captured</p>
              <p className="text-xs font-extrabold text-[#FF5A5F]">
                {capturedPhotos.filter((p) => p !== "").length} / {photoCount}
              </p>
            </div>

            <div className="flex flex-col gap-2 justify-center items-center overflow-y-auto custom-scrollbar py-1">
              {[...Array(photoCount)].map((_, index) => {
                const photo = capturedPhotos[index];
                const isActive = currentPoseIndex === index && !isAllDone;
                const isCaptured = !!photo;

                return (
                  <div
                    key={index}
                    onClick={() => !isCapturingSequence && !isCaptured && setCurrentPoseIndex(index)}
                    className={`relative aspect-[4/3] w-full rounded-xl overflow-hidden flex items-center justify-center transition-all cursor-pointer
                      ${isActive && !isCaptured
                        ? "border-3 border-[#FF5A5F] bg-[#FF5A5F]/10 shadow-[2px_2px_0px_0px_#2D2A26]"
                        : isCaptured
                          ? "border-2 border-[#2D2A26] shadow-[2px_2px_0px_0px_#2D2A26]"
                          : "border-2 border-dashed border-stone-300 bg-stone-50"
                      }`}
                  >
                    {isCaptured ? (
                      <>
                        <img
                          src={photo}
                          className="w-full h-full object-cover"
                          style={{ filter: activeFilterDef && activeFilterDef.canvasFilter !== "none" ? activeFilterDef.canvasFilter : undefined }}
                          alt={`Pose ${index + 1}`}
                        />
                        <button
                          onClick={(e) => { e.stopPropagation(); retakeSingle(index); }}
                          disabled={isCapturingSequence || countdown !== null}
                          className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/40 transition-colors group cursor-pointer disabled:pointer-events-none"
                        >
                          <Icon icon="solar:refresh-bold" className="text-white opacity-0 group-hover:opacity-100 text-xl transition-opacity drop-shadow-md" />
                        </button>
                      </>
                    ) : (
                      <span className={`font-bold text-sm ${isActive && !isCaptured ? "text-[#FF5A5F]" : "text-stone-300"}`}>
                        {index + 1}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {isAllDone && (
              <button
                onClick={onNext}
                className="w-full py-2 bg-[#FF5A5F] text-white font-bold rounded-xl text-xs border-2 border-[#2D2A26] shadow-[3px_3px_0px_0px_#2D2A26] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#2D2A26] transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                Lanjut <Icon icon="solar:arrow-right-bold" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── MOBILE: Captured Moments horizontal strip ── */}
      <div className="md:hidden px-3 pb-1 z-10 shrink-0">
        <div className="bg-white border-3 border-[#2D2A26] rounded-2xl p-3 shadow-[4px_4px_0px_0px_#2D2A26]">
          <div className="flex items-center justify-between mb-2">
            <p className="font-bold text-stone-800 text-xs uppercase tracking-wide">
              Captured Moments
            </p>
            <p className="text-xs font-extrabold text-[#FF5A5F]">
              {capturedPhotos.filter((p) => p !== "").length} / {photoCount}
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-1">
            {[...Array(photoCount)].map((_, index) => {
              const photo = capturedPhotos[index];
              const isActive = currentPoseIndex === index && !isAllDone;
              const isCaptured = !!photo;

              return (
                <div
                  key={index}
                  onClick={() => !isCapturingSequence && !isCaptured && setCurrentPoseIndex(index)}
                  className={`relative aspect-[4/3] h-16 flex-shrink-0 rounded-xl overflow-hidden flex items-center justify-center transition-all cursor-pointer
                    ${isActive && !isCaptured
                      ? "border-3 border-[#FF5A5F] bg-[#FF5A5F]/10"
                      : isCaptured
                        ? "border-2 border-[#2D2A26]"
                        : "border-2 border-dashed border-stone-300 bg-stone-50"
                    }`}
                >
                  {isCaptured ? (
                    <>
                      <img
                        src={photo}
                        className="w-full h-full object-cover"
                        style={{ filter: activeFilterDef && activeFilterDef.canvasFilter !== "none" ? activeFilterDef.canvasFilter : undefined }}
                        alt={`Pose ${index + 1}`}
                      />
                      <button
                        onClick={(e) => { e.stopPropagation(); retakeSingle(index); }}
                        disabled={isCapturingSequence || countdown !== null}
                        className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/40 active:bg-black/40 transition-colors group cursor-pointer disabled:pointer-events-none"
                      >
                        <Icon icon="solar:refresh-bold" className="text-white opacity-0 group-hover:opacity-100 active:opacity-100 text-lg transition-opacity drop-shadow-md" />
                      </button>
                    </>
                  ) : (
                    <span className={`font-bold text-xs px-3 ${isActive && !isCaptured ? "text-[#FF5A5F]" : "text-stone-300"}`}>
                      {index + 1}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Controls Row ── */}
      <div className="flex items-center justify-center gap-4 md:gap-6 py-3 md:py-4 z-10 shrink-0">
        {/* Upload fallback */}
        <label className="w-11 h-11 md:w-12 md:h-12 rounded-full bg-[#FFD23F] border-3 border-[#2D2A26] flex items-center justify-center cursor-pointer hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#2D2A26] transition-all shadow-[4px_4px_0px_0px_#2D2A26]">
          <Icon icon="solar:upload-bold" className="text-[#2D2A26] text-lg md:text-xl" />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileUpload(e, currentPoseIndex)}
          />
        </label>

        {/* Main capture button */}
        <button
          onClick={startSequence}
          disabled={isCapturingSequence || countdown !== null}
          className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-[#FF5A5F] border-3 border-[#2D2A26] shadow-[5px_5px_0px_0px_#2D2A26] flex items-center justify-center hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#2D2A26] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          {isCapturingSequence ? (
            <Icon icon="solar:spinner-bold" className="text-white text-3xl animate-spin" />
          ) : (
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#FF5A5F] border-2 border-white" />
          )}
        </button>

        {/* Flip camera */}
        <button
          onClick={toggleCamera}
          disabled={isCapturingSequence || countdown !== null}
          className="w-11 h-11 md:w-12 md:h-12 rounded-full bg-[#FFB3C6] border-3 border-[#2D2A26] flex items-center justify-center cursor-pointer hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#2D2A26] transition-all shadow-[4px_4px_0px_0px_#2D2A26] disabled:opacity-40"
        >
          <Icon icon="solar:camera-rotate-bold" className="text-[#2D2A26] text-lg md:text-xl" />
        </button>
      </div>

      {/* ── MOBILE: Continue button ── */}
      {isAllDone && (
        <div className="md:hidden px-3 pb-2 z-10 shrink-0">
          <button
            onClick={onNext}
            className="w-full py-3 bg-[#FF5A5F] text-white font-bold rounded-2xl border-3 border-[#2D2A26] shadow-[4px_4px_0px_0px_#2D2A26] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#2D2A26] transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
          >
            <Icon icon="solar:magic-stick-bold" className="text-lg" />
            Lanjut ke Editor
            <Icon icon="solar:arrow-right-bold" />
          </button>
        </div>
      )}

      {/* ── Filter Strip ── */}
      <div className="bg-white border-t-3 border-[#2D2A26] w-full z-10 shrink-0">
        <div className="max-w-4xl mx-auto px-3 md:px-6 py-2">
          <div className="flex gap-3 md:gap-4 overflow-x-auto pb-1.5 custom-scrollbar snap-x snap-mandatory">
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                  className="flex flex-col items-center gap-1 flex-shrink-0 snap-start cursor-pointer group"
                >
                  <div
                    className={`w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl overflow-hidden border-3 transition-all ${isActive
                        ? "border-[#FF5A5F] shadow-[3px_3px_0px_0px_#2D2A26] scale-105"
                        : "border-[#2D2A26] group-hover:shadow-[2px_2px_0px_0px_#2D2A26]"
                      }`}
                  >
                    {filterThumbUrl ? (
                      <img
                        src={filterThumbUrl}
                        alt={filter.name}
                        className="w-full h-full object-cover"
                        style={{ filter: filter.canvasFilter !== "none" ? filter.canvasFilter : undefined }}
                      />
                    ) : (
                      <div className="w-full h-full bg-stone-100 flex items-center justify-center text-base md:text-xl">
                        {filter.emoji}
                      </div>
                    )}
                  </div>
                  <span className={`text-[8px] md:text-[9px] font-extrabold uppercase tracking-widest whitespace-nowrap ${isActive ? "text-[#FF5A5F]" : "text-[#2D2A26]"
                    }`}>
                    {filter.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
