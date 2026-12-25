"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  Download,
  Printer,
  Share2,
  X,
  Copy,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import InstantCamera from "./InstantCamera";
import "./print.css";

type PrintFile = {
  canvas: HTMLCanvasElement;
  file: File;
  url: string;
};

function save(result: PrintFile) {
  const link = document.createElement("a");
  link.href = result.url;
  link.download = result.file.name;
  link.click();
}

function PrintResult({ result }: { result: PrintFile }) {
  const [status, message] = useState("");
  const [angle, rotate] = useState(0);
  const [offset, move] = useState({ x: 0, y: 0 });
  const start = useRef({ x: 0, y: 0 });
  const shareable = navigator.canShare?.({ files: [result.file] });
  async function share() {
    try {
      if (shareable) {
        await navigator.share({ files: [result.file], title: "Jepretin" });
      } else {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": result.file }),
        ]);
        message("Foto disalin. Tempel di aplikasi pilihanmu.");
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      message("Unduh PNG untuk membagikan foto dari perangkatmu.");
    }
  }
  return (
    <>
      <div className="print-preview">
        {/* The URL is a local snapshot of the editor canvas, including stickers. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={result.url}
          alt="Foto Jepretin siap diunduh"
          draggable={false}
          style={{
            transform:
              "translate(" +
              offset.x +
              "px," +
              offset.y +
              "px) rotate(" +
              angle +
              "deg)",
          }}
          onPointerDown={(e) => {
            start.current = {
              x: e.clientX - offset.x,
              y: e.clientY - offset.y,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const maxX = e.currentTarget.parentElement!.clientWidth * 0.28;
            const maxY = e.currentTarget.parentElement!.clientHeight * 0.28;
            move({
              x: Math.max(-maxX, Math.min(maxX, e.clientX - start.current.x)),
              y: Math.max(-maxY, Math.min(maxY, e.clientY - start.current.y)),
            });
          }}
        />
      </div>
      <div className="print-adjust">
        <label>
          Putar{" "}
          <input
            type="range"
            min="-35"
            max="35"
            value={angle}
            onChange={(e) => rotate(Number(e.target.value))}
          />
        </label>
        <button
          aria-label="Atur ulang posisi foto"
          onClick={() => {
            rotate(0);
            move({ x: 0, y: 0 });
          }}
        >
          <RotateCcw size={18} />
        </button>
      </div>
      <div className="print-actions">
        <button className="primary" onClick={() => save(result)}>
          <Download size={18} />
          Unduh PNG
        </button>
        {(shareable ||
          (typeof ClipboardItem !== "undefined" &&
            typeof navigator.clipboard?.write === "function")) && (
          <button className="secondary" onClick={share}>
            {shareable ? <Share2 size={18} /> : <Copy size={18} />}
            {shareable ? "Bagikan" : "Salin foto"}
          </button>
        )}
      </div>
      <p role="status">
        {status || "Geser atau putar pratinjau. File asli tetap tegak."}
      </p>
    </>
  );
}

export default function ExportButton({
  canvas,
  disabled,
}: {
  canvas: RefObject<HTMLCanvasElement | null>;
  disabled: boolean;
}) {
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<PrintFile | null>(null);
  const [done, setDone] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const finish = useCallback(() => setDone(true), []);
  useEffect(() => {
    if (result) return () => URL.revokeObjectURL(result.url);
  }, [result]);

  function exportPhoto(animate: boolean) {
    const el = canvas.current;
    if (!el || disabled || saving) return;
    setSaving(true);
    setFailed(false);
    const snapshot = document.createElement("canvas");
    snapshot.width = el.width;
    snapshot.height = el.height;
    snapshot.getContext("2d")!.drawImage(el, 0, 0);
    snapshot.toBlob((blob) => {
      setSaving(false);
      if (!blob) {
        setFailed(true);
        return;
      }
      if (!dialog.current) return;
      const file = new File([blob], "jepretin-" + Date.now() + ".png", {
        type: "image/png",
      });
      const url = URL.createObjectURL(file);
      const output = { canvas: snapshot, file, url };
      if (!animate) {
        save(output);
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        return;
      }
      setDone(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      setResult(output);
      dialog.current.showModal();
    }, "image/png");
  }

  return (
    <>
      <div className="export-controls">
        <button
          className="direct-save"
          title="Unduh PNG langsung"
          aria-label="Unduh PNG langsung"
          disabled={disabled || saving}
          onClick={() => exportPhoto(false)}
        >
          <Download size={20} />
        </button>
        <button
          className="primary"
          disabled={disabled || saving}
          onClick={() => exportPhoto(true)}
        >
          <Printer size={20} />
          {saving ? "Menyiapkan…" : "Cetak foto"}
        </button>
      </div>
      {failed && <p role="alert">Gagal menyimpan. Silakan coba lagi.</p>}
      <dialog
        className="print-dialog"
        ref={dialog}
        aria-labelledby="print-title"
        onClose={() => setResult(null)}
      >
        <button
          className="print-close"
          aria-label="Kembali ke editor"
          onClick={() => dialog.current?.close()}
        >
          <X size={22} />
        </button>
        <h2 id="print-title" aria-live="polite">
          {done ? "Fotomu siap!" : "Mencetak foto…"}
        </h2>
        {result &&
          (done ? (
            <PrintResult result={result} />
          ) : (
            <>
              <div className="print-preview">
                <InstantCamera photo={result.canvas} onFinish={finish} />
                <span className="preparing">Menyiapkan kamera…</span>
              </div>
              <button className="skip-print" onClick={finish}>
                <SkipForward size={18} />
                Lewati animasi
              </button>
            </>
          ))}
      </dialog>
    </>
  );
}
