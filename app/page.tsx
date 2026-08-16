"use client";

import Link from "next/link";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col justify-between overflow-x-hidden relative bg-[#FFFDF9] text-[#2D2A26]">
      {/* Decorative Background Shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-[30vw] h-[30vw] rounded-full bg-[#FFD23F] opacity-20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-[#FF5A5F] opacity-10 blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6 flex items-center justify-between z-10">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-[#FF5A5F] border-2 border-[#2D2A26] flex items-center justify-center shadow-[3px_3px_0px_0px_#2D2A26] group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:shadow-[1px_1px_0px_0px_#2D2A26] transition-all">
            <Icon icon="solar:camera-bold" className="text-white text-lg md:text-xl" />
          </div>
          <span className="text-xl md:text-2xl font-bold tracking-tight text-[#2D2A26]">
            next<span className="text-[#FF5A5F]">booth</span>
          </span>
        </Link>
        <div className="flex gap-4">
          <Link
            href="/booth"
            className="px-4 py-2 md:px-5 md:py-2.5 bg-[#FFD23F] border-2 border-[#2D2A26] rounded-xl font-bold shadow-[3px_3px_0px_0px_#2D2A26] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#2D2A26] transition-all flex items-center gap-1.5 text-sm md:text-base"
          >
            Mulai Foto
            <Icon icon="solar:arrow-right-bold" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center py-6 md:py-12 z-10">
        {/* Left Column (Content) */}
        <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold leading-[1.1] mb-5 md:mb-6 text-[#2D2A26]">
              Bikin Photo Strip <br />
              <span className="text-[#FF5A5F] underline decoration-wavy decoration-[#FFD23F] underline-offset-8">
                Retro Vintage
              </span>{" "}
              Instan!
            </h1>
            <p className="text-lg md:text-xl text-stone-600 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Ubah browser kamu jadi kamera photo booth instan. Ambil foto lewat webcam, pakai filter jadul nan estetik, tempel stiker lucu, lalu download hasilnya langsung!
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center"
          >
            <Link
              href="/booth"
              className="w-full sm:w-auto px-8 py-4 bg-[#FF5A5F] text-white border-3 border-[#2D2A26] rounded-2xl text-xl font-bold shadow-[6px_6px_0px_0px_#2D2A26] hover:translate-x-1 hover:translate-y-1 hover:shadow-[2px_2px_0px_0px_#2D2A26] transition-all flex items-center justify-center gap-3 active:scale-95"
            >
              <Icon icon="solar:camera-minimalistic-bold" className="text-2xl animate-bounce" />
              Mulai Ambil Foto
            </Link>
          </motion.div>

          {/* Core Features Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-8 border-t border-stone-200"
          >
            {[
              { icon: "solar:magic-stick-bold-duotone", text: "Filter Vintage" },
              { icon: "solar:sticker-smile-square-bold-duotone", text: "Stiker Lucu" },
              { icon: "solar:refresh-square-bold-duotone", text: "Retake Sepuasnya" },
              { icon: "solar:download-square-bold-duotone", text: "HD Download" },
            ].map((feat, i) => (
              <div key={i} className="flex flex-col items-center lg:items-start gap-2">
                <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-[#FF5A5F]">
                  <Icon icon={feat.icon} className="text-2xl" />
                </div>
                <span className="font-semibold text-sm text-[#2D2A26]">{feat.text}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right Column (Visual Mockup) */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <motion.div
            initial={{ opacity: 0, rotate: 5, scale: 0.9 }}
            animate={{ opacity: 1, rotate: -2, scale: 1 }}
            transition={{ type: "spring", delay: 0.3, stiffness: 100 }}
            className="relative bg-white border-4 border-[#2D2A26] p-4 pb-12 w-64 md:w-72 shadow-[12px_12px_0px_0px_#FFD23F,12px_12px_0px_4px_#2D2A26] rounded-sm transform hover:rotate-2 transition-transform duration-300"
          >
            {/* Photostrip Frames */}
            <div className="flex flex-col gap-3">
              {[
                { bg: "bg-emerald-100", icon: "solar:emoji-funny-square-bold-duotone" },
                { bg: "bg-pink-100", icon: "solar:face-mask-bold-duotone" },
                { bg: "bg-sky-100", icon: "solar:ufo-bold-duotone" },
              ].map((item, idx) => (
                <div key={idx} className={`aspect-[4/3] ${item.bg} border-2 border-[#2D2A26] relative overflow-hidden flex items-center justify-center`}>
                  {/* Decorative Retro Grid or Photo representation */}
                  <div className="absolute inset-0 bg-[radial-gradient(#2D2A26_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />
                  <Icon icon={item.icon} className="text-[#2D2A26]/50 text-5xl relative z-10" />
                  {/* Small sticker mockup */}
                  {idx === 0 && (
                    <div className="absolute top-2 right-2 bg-[#FFD23F] border border-[#2D2A26] px-1.5 py-0.5 text-[8px] font-bold rotate-12 rounded">
                      YAY!
                    </div>
                  )}
                  {idx === 1 && (
                    <Icon icon="solar:star-bold" className="absolute bottom-2 left-2 text-[#FF5A5F] text-xl -rotate-12 animate-pulse" />
                  )}
                </div>
              ))}
            </div>

            {/* Footer of Photostrip */}
            <div className="absolute bottom-3 left-0 right-0 text-center font-bold tracking-widest text-[#2D2A26] text-xs uppercase flex items-center justify-center gap-1">
              <Icon icon="solar:star-rainbow-bold" className="text-[#FF5A5F]" />
              nextbooth
              <Icon icon="solar:star-rainbow-bold" className="text-[#FFD23F]" />
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 text-center border-t border-stone-200 text-stone-500 text-sm z-10 bg-white/50 backdrop-blur-sm">
        <p>© 2026 nextbooth. Made with Retro ❤️</p>
      </footer>
    </div>
  );
}
