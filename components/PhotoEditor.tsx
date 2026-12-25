"use client";

import { useRef, useState, useEffect, useLayoutEffect } from "react";
import Image from "next/image";
import {
  SlidersHorizontal,
  Frame,
  Sticker,
  Type,
  Trash2,
  RefreshCw,
  Check,
  Plus,
} from "lucide-react";
import { FRAMES } from "@/lib/frames";
import {
  dimensions,
  renderPrint,
  paint,
  loadImage,
  type StickerItem,
} from "@/lib/render";
import { FilterList } from "./CameraCapture";
import ExportButton from "./ExportButton";

export type { StickerItem };
type Props = {
  layoutId: string;
  photos: string[];
  activeFilter: string;
  setActiveFilter: (value: string) => void;
  frameColor: string;
  setFrameColor: (value: string) => void;
  stickers: StickerItem[];
  setStickers: React.Dispatch<React.SetStateAction<StickerItem[]>>;
  onBack: () => void;
};
const tabs = [
  ["Filter", SlidersHorizontal],
  ["Bingkai", Frame],
  ["Stiker", Sticker],
  ["Teks", Type],
] as const;
const colors = [
  "#172448",
  "#3046CE",
  "#ab244a",
  "#6832b0",
  "#00664a",
  "#a34e00",
];
const clamp = (x: number) => Math.max(0, Math.min(1, x));

export default function PhotoEditor({
  layoutId,
  photos,
  activeFilter,
  setActiveFilter,
  frameColor,
  setFrameColor,
  stickers,
  setStickers,
  onBack,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const targets = useRef(new Map<string, HTMLButtonElement>());
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [tab, choose] = useState(0);
  const [selected, select] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [color, pick] = useState(colors[0]);
  const [base, setBase] = useState<{
    layer: HTMLCanvasElement;
    filter: string;
    frame: string;
  }>();
  const [images, setImages] = useState(new Map<string, HTMLImageElement>());
  const [error, setError] = useState("");
  const { width, height } = dimensions(layoutId);
  const current = stickers.find((s) => s.id === selected);
  const pending =
    base?.filter !== activeFilter ||
    base?.frame !== frameColor ||
    stickers.some((s) => s.type === "png" && !images.has(s.value));
  const sources = JSON.stringify([
    ...new Set(stickers.filter((s) => s.type === "png").map((s) => s.value)),
  ]);

  useEffect(() => {
    let ignore = false;
    renderPrint(layoutId, photos, activeFilter, frameColor)
      .then((layer) => {
        if (!ignore) {
          setBase({ layer, filter: activeFilter, frame: frameColor });
          setError("");
        }
      })
      .catch(() => {
        if (!ignore)
          setError("Pratinjau gagal dimuat. Coba pilih ulang bingkai.");
      });
    return () => {
      ignore = true;
    };
  }, [layoutId, photos, activeFilter, frameColor]);

  useEffect(() => {
    let ignore = false;
    const urls: string[] = JSON.parse(sources);
    Promise.all(urls.map(async (src) => [src, await loadImage(src)] as const))
      .then((entries) => {
        if (!ignore) setImages(new Map(entries));
      })
      .catch(() => {
        if (!ignore)
          setError("Stiker gagal dimuat. Hapus stiker dan coba lagi.");
      });
    return () => {
      ignore = true;
    };
  }, [sources]);

  useLayoutEffect(() => {
    if (!base || !canvas.current) return;
    const rects = paint(
      canvas.current.getContext("2d")!,
      base.layer,
      stickers,
      images,
    );
    stickers.forEach((s, i) => {
      const target = targets.current.get(s.id);
      if (target) {
        target.style.width = rects[i].width * 100 + "%";
        target.style.height = rects[i].height * 100 + "%";
      }
    });
  }, [base, images, stickers]);

  function add(type: StickerItem["type"], value: string) {
    if (!value) return;
    const id = crypto.randomUUID?.() ?? String(Date.now());
    setStickers((prev) => [
      ...prev,
      { id, type, value, color, x: 0.5, y: 0.5, scale: 1 },
    ]);
    select(id);
    setText("");
  }
  function change(id: string, props: Partial<StickerItem>) {
    setStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...props } : s)),
    );
  }
  function remove(id: string) {
    setStickers((prev) => prev.filter((s) => s.id !== id));
    select(null);
  }
  return (
    <section className="editor">
      <div className="workspace">
        <div
          className="artboard"
          style={
            {
              aspectRatio: width + "/" + height,
              "--ratio": width / height,
            } as React.CSSProperties
          }
        >
          <canvas
            width={width}
            height={height}
            ref={canvas}
            aria-label="Hasil foto"
            onClick={() => select(null)}
          />
          {stickers.map((s, i) => (
            <button
              key={s.id}
              className="sticker-target"
              ref={(el) => {
                if (el) targets.current.set(s.id, el);
                else targets.current.delete(s.id);
              }}
              aria-label={s.type === "text" ? s.value : "Stiker " + (i + 1)}
              aria-pressed={s.id === selected}
              style={{ left: s.x * 100 + "%", top: s.y * 100 + "%" }}
              onFocus={() => select(s.id)}
              onPointerDown={(e) => {
                select(s.id);
                const r = canvas.current!.getBoundingClientRect();
                drag.current = {
                  x: e.clientX - s.x * r.width,
                  y: e.clientY - s.y * r.height,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (
                  !drag.current ||
                  !e.currentTarget.hasPointerCapture(e.pointerId)
                )
                  return;
                const r = canvas.current!.getBoundingClientRect();
                change(s.id, {
                  x: clamp((e.clientX - drag.current.x) / r.width),
                  y: clamp((e.clientY - drag.current.y) / r.height),
                });
              }}
              onLostPointerCapture={() => {
                drag.current = null;
              }}
              onKeyDown={(e) => {
                if (e.key === "Delete" || e.key === "Backspace") remove(s.id);
                if (e.key === "Escape") select(null);
                if (!e.key.startsWith("Arrow")) return;
                e.preventDefault();
                change(s.id, {
                  x: clamp(
                    s.x +
                      (e.key === "ArrowRight"
                        ? 0.02
                        : e.key === "ArrowLeft"
                          ? -0.02
                          : 0),
                  ),
                  y: clamp(
                    s.y +
                      (e.key === "ArrowDown"
                        ? 0.02
                        : e.key === "ArrowUp"
                          ? -0.02
                          : 0),
                  ),
                });
              }}
            />
          ))}
        </div>
        {pending && <span role="status">{error || "Menyiapkan foto…"}</span>}
      </div>
      <div className="toolbox">
        <h1>
          Hias <em>fotomu</em>
        </h1>
        <div className="tools">
          {tabs.map(([title, Icon], i) => (
            <button
              key={title}
              onClick={() => {
                choose(i);
                select(null);
              }}
              aria-pressed={i === tab}
            >
              <Icon size={19} />
              {title}
            </button>
          ))}
        </div>
        {current && (
          <div className="selection-tools">
            <label>
              Ukuran
              <input
                type="range"
                min="0.4"
                max="3"
                step="0.1"
                value={current.scale}
                onChange={(e) =>
                  change(current.id, { scale: Number(e.target.value) })
                }
              />
            </label>
            <button
              aria-label="Hapus hiasan"
              onClick={() => remove(current.id)}
            >
              <Trash2 size={20} />
            </button>
          </div>
        )}
        <div className="tool-content">
          {tab === 0 && (
            <FilterList
              active={activeFilter}
              onPick={setActiveFilter}
              photo={photos[0]}
            />
          )}
          {tab === 1 && (
            <div className="frames">
              {FRAMES.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFrameColor(f.id)}
                  aria-pressed={frameColor === f.id}
                >
                  <span style={f.previewStyle}>
                    {frameColor === f.id && <Check />}
                  </span>
                  {f.name}
                </button>
              ))}
            </div>
          )}
          {tab === 2 && (
            <>
              <p>
                Tambahkan stiker, lalu geser di foto atau gunakan tombol panah.
              </p>
              <div className="stickers">
                {Array.from({ length: 35 }, (_, i) => (
                  <button
                    key={i}
                    aria-label={"Tambah stiker " + (i + 1)}
                    onClick={() => add("png", "/stickers/" + (i + 1) + ".png")}
                  >
                    <Image
                      src={"/stickers/" + (i + 1) + ".png"}
                      alt=""
                      width={64}
                      height={64}
                    />
                  </button>
                ))}
              </div>
            </>
          )}
          {tab === 3 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                add("text", text.trim());
              }}
            >
              <label>
                Pesan di foto
                <input
                  maxLength={36}
                  value={text}
                  placeholder="Tulis pesan singkat"
                  onChange={(e) => setText(e.target.value)}
                />
              </label>
              <div className="swatches">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={"Warna " + c}
                    aria-pressed={
                      c === (current?.type === "text" ? current.color : color)
                    }
                    onClick={() => {
                      pick(c);
                      if (current?.type === "text")
                        change(current.id, { color: c });
                    }}
                  >
                    <span style={{ background: c }} />
                  </button>
                ))}
              </div>
              <button disabled={!text.trim()} className="secondary">
                <Plus size={18} />
                Tambah teks
              </button>
            </form>
          )}
        </div>
        <div className="editor-actions">
          <button onClick={onBack}>
            <RefreshCw size={17} />
            Ganti foto
          </button>
          <ExportButton canvas={canvas} disabled={pending} />
        </div>
      </div>
    </section>
  );
}
