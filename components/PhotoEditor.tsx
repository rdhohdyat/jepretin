"use client";

import { useRef, useState, useEffect, useLayoutEffect, useMemo } from "react";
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
  Undo2,
  Redo2,
  CalendarDays,
} from "lucide-react";
import { FRAMES } from "@/lib/frames";
import {
  dimensions,
  renderPhotos,
  composePrint,
  paint,
  loadImage,
  type StickerItem,
} from "@/lib/render";
import type { useDesign } from "@/lib/design";
import { FilterList } from "./CameraCapture";
import ExportButton from "./ExportButton";

type Props = {
  layoutId: string;
  photos: string[];
  history: ReturnType<typeof useDesign>;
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
const clamp = (x: number, max = 1) => Math.max(0, Math.min(max, x));

export default function PhotoEditor({
  layoutId,
  photos,
  history,
  onBack,
}: Props) {
  const { design, edit, undo, redo, canUndo, canRedo } = history;
  const { filter: activeFilter, frame: frameColor, stickers, caption } = design;
  const canvas = useRef<HTMLCanvasElement>(null);
  const targets = useRef(new Map<string, HTMLButtonElement>());
  const drag = useRef<{ x: number; y: number } | null>(null);
  const gesture = useRef(0);
  const [tab, choose] = useState(0);
  const [selected, select] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [color, pick] = useState(colors[0]);
  const [cells, setCells] = useState<{
    layers: HTMLCanvasElement[];
    filter: string;
  }>();
  const [images, setImages] = useState(new Map<string, HTMLImageElement>());
  const [error, setError] = useState("");
  const { width, height } = dimensions(
    layoutId,
    Boolean(caption.text || caption.date),
  );
  const base = useMemo(
    () => cells && composePrint(layoutId, cells.layers, frameColor, caption),
    [cells, layoutId, frameColor, caption],
  );
  const current = stickers.find((s) => s.id === selected);
  const pending =
    cells?.filter !== activeFilter ||
    stickers.some((s) => s.type === "png" && !images.has(s.value));
  const sources = JSON.stringify([
    ...new Set(stickers.filter((s) => s.type === "png").map((s) => s.value)),
  ]);

  useEffect(() => {
    let ignore = false;
    // A missing caption font falls back, so it should not block the photos.
    const font = document.fonts.load('700 88px "Caveat"').catch(() => []);
    Promise.all([renderPhotos(layoutId, photos, activeFilter), font])
      .then(([layers]) => {
        if (!ignore) {
          setCells({ layers, filter: activeFilter });
          setError("");
        }
      })
      .catch(() => {
        if (!ignore)
          setError("Pratinjau gagal dimuat. Coba pilih filter lain.");
      });
    return () => {
      ignore = true;
    };
  }, [layoutId, photos, activeFilter]);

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
      base,
      stickers,
      images,
    );
    stickers.forEach((s, i) => {
      const target = targets.current.get(s.id);
      if (target) {
        target.style.width = rects[i].width * 100 + "%";
        target.style.height = rects[i].height * 100 + "%";
        target.style.top = rects[i].top * 100 + "%";
      }
    });
  }, [base, images, stickers]);

  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      if (document.querySelector("dialog[open]")) return;
      const field = e.target instanceof HTMLInputElement ? e.target : null;
      if (field && field.type !== "range") return;
      const key = e.key.toLowerCase();
      if (key !== "z" && key !== "y") return;
      e.preventDefault();
      if (key === "y" || e.shiftKey) redo();
      else undo();
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [undo, redo]);

  function add(type: StickerItem["type"], value: string) {
    if (!value) return;
    const id = crypto.randomUUID?.() ?? String(Date.now());
    const y = height / width / 2;
    edit((prev) => ({
      stickers: [
        ...prev.stickers,
        { id, type, value, color, x: 0.5, y, scale: 1, rotation: 0 },
      ],
    }));
    select(id);
    setText("");
  }
  function change(id: string, props: Partial<StickerItem>) {
    edit(
      (prev) => ({
        stickers: prev.stickers.map((s) =>
          s.id === id ? { ...s, ...props } : s,
        ),
      }),
      [id, Object.keys(props), gesture.current].join(),
    );
  }
  function remove(id: string) {
    edit((prev) => ({ stickers: prev.stickers.filter((s) => s.id !== id) }));
    select(null);
  }
  return (
    <section
      className="editor"
      onPointerDownCapture={() => {
        gesture.current++;
      }}
    >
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
              style={
                {
                  left: s.x * 100 + "%",
                  "--angle": s.rotation + "deg",
                } as React.CSSProperties
              }
              onFocus={() => select(s.id)}
              onPointerDown={(e) => {
                select(s.id);
                const r = canvas.current!.getBoundingClientRect();
                drag.current = {
                  x: e.clientX - s.x * r.width,
                  y: e.clientY - s.y * r.width,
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
                  y: clamp(
                    (e.clientY - drag.current.y) / r.width,
                    height / width,
                  ),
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
                    height / width,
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
            <label>
              Putar
              <input
                type="range"
                min="-180"
                max="180"
                step="3"
                value={current.rotation}
                onChange={(e) =>
                  change(current.id, { rotation: Number(e.target.value) })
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
              onPick={(filter) => edit({ filter })}
              photo={photos[0]}
            />
          )}
          {tab === 1 && (
            <div className="frames">
              {FRAMES.map((f) => (
                <button
                  key={f.id}
                  onClick={() => edit({ frame: f.id })}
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
            <>
              <div className="caption-tools">
                <label>
                  Tulisan di bawah foto
                  <input
                    maxLength={32}
                    value={caption.text}
                    placeholder={
                      FRAMES.find((f) => f.id === frameColor)?.greeting ??
                      "Contoh: Liburan bareng"
                    }
                    onChange={(e) =>
                      edit(
                        { caption: { ...caption, text: e.target.value } },
                        "caption" + gesture.current,
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  aria-pressed={Boolean(caption.date)}
                  onClick={() =>
                    edit({
                      caption: {
                        ...caption,
                        date: caption.date
                          ? ""
                          : new Date().toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }),
                      },
                    })
                  }
                >
                  <CalendarDays size={18} />
                  Tanggal
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  add("text", text.trim());
                }}
              >
                <label>
                  Stiker teks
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
            </>
          )}
        </div>
        <div className="editor-actions">
          <button onClick={onBack} aria-label="Ganti foto" title="Ganti foto">
            <RefreshCw size={17} />
            <span>Ganti foto</span>
          </button>
          <div className="history">
            <button
              aria-label="Urungkan"
              title="Urungkan (Ctrl+Z)"
              disabled={!canUndo}
              onClick={undo}
            >
              <Undo2 size={20} />
            </button>
            <button
              aria-label="Ulangi perubahan"
              title="Ulangi perubahan (Ctrl+Y)"
              disabled={!canRedo}
              onClick={redo}
            >
              <Redo2 size={20} />
            </button>
          </div>
          <ExportButton canvas={canvas} disabled={pending} />
        </div>
      </div>
    </section>
  );
}
