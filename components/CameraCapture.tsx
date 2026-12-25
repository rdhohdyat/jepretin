"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  ImagePlus,
  SwitchCamera,
  ArrowRight,
  Check,
  X,
  Timer,
  Aperture,
  Battery,
  RefreshCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import gsap from "gsap";
import { FILTERS } from "@/lib/filters";
import {
  playShutter,
  playTick,
  prepareSound,
  toggleSound,
  useSound,
} from "@/lib/sound";
import { Sample } from "./Print";
import InstantCamera from "./InstantCamera";

interface Props {
  photos: string[];
  name: string;
  setPhotos: (photos: string[]) => void;
  filter: string;
  setFilter: (id: string) => void;
  onNext: () => void;
}

type BatteryLevel = EventTarget & { level: number };

function Viewfinder({ pose, total }: { pose: number; total: number }) {
  const iris = useRef<HTMLDivElement>(null);
  const [battery, setBattery] = useState<number>();
  useEffect(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        iris.current,
        { "--opening": "0%", opacity: 1 },
        { "--opening": "100%", duration: 0.48, ease: "power2.out" },
      );
    });
    const device = navigator as Navigator & {
      getBattery?: () => Promise<BatteryLevel>;
    };
    let mounted = true;
    let battery: BatteryLevel | undefined;
    const update = () => {
      if (battery) setBattery(Math.round(battery.level * 100));
    };
    device
      .getBattery?.()
      .then((value) => {
        if (!mounted) return;
        battery = value;
        update();
        value.addEventListener("levelchange", update);
      })
      .catch(() => {});
    return () => {
      mounted = false;
      motion.revert();
      battery?.removeEventListener("levelchange", update);
    };
  }, []);
  return (
    <>
      <div ref={iris} className="iris" aria-hidden />
      <div className="viewfinder">
        <span>
          Pose {pose} / {total}
        </span>
        {battery !== undefined && (
          <span>
            <Battery size={18} />
            {battery}%
          </span>
        )}
      </div>
    </>
  );
}

function crop(source: HTMLVideoElement | HTMLImageElement, mirror = false) {
  const canvas = document.createElement("canvas");
  const w =
    source instanceof HTMLVideoElement
      ? source.videoWidth
      : source.naturalWidth;
  const h =
    source instanceof HTMLVideoElement
      ? source.videoHeight
      : source.naturalHeight;
  if (!w || !h) throw new Error("Foto belum siap");
  canvas.width = 1200;
  canvas.height = 900;
  const ctx = canvas.getContext("2d")!;
  const scale = Math.max(1200 / w, 900 / h);
  if (mirror) {
    ctx.translate(1200, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(
    source,
    (1200 - w * scale) / 2,
    (900 - h * scale) / 2,
    w * scale,
    h * scale,
  );
  return canvas.toDataURL("image/jpeg", 0.96);
}

export function FilterList({
  active,
  onPick,
  photo,
}: {
  active: string;
  onPick: (id: string) => void;
  photo?: string;
}) {
  return (
    <div className="filter-list" aria-label="Filter" role="group">
      {FILTERS.map((f) => (
        <button
          key={f.id}
          aria-pressed={active === f.id}
          onClick={() => onPick(f.id)}
        >
          <span
            style={{
              filter: f.canvasFilter,
              backgroundImage: photo ? "url(" + photo + ")" : undefined,
            }}
          >
            {!photo && <Sample pose={0} />}
          </span>
          {f.name}
        </button>
      ))}
    </div>
  );
}

export default function CameraCapture({
  photos,
  setPhotos,
  name,
  filter,
  setFilter,
  onNext,
}: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const run = useRef(0);
  const request = useRef(0);
  const [camera, setCamera] = useState<"idle" | "loading" | "ready">("idle");
  const [front, setFront] = useState(true);
  const [index, select] = useState(Math.max(0, photos.indexOf("")));
  const [error, setError] = useState("");
  const [seconds, timer] = useState(3);
  const [count, setCount] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const sound = useSound();
  const busy = count !== null || uploading;
  const done = photos.every(Boolean);
  const active = FILTERS.find((f) => f.id === filter)?.canvasFilter;
  const filled = photos.filter(Boolean).length;

  useEffect(
    () => () => {
      request.current++;
      run.current++;
      stream.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  function stop() {
    request.current++;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    setCamera("idle");
  }

  async function enable(selfie: boolean) {
    stop();
    setCamera("loading");
    setError("");
    const id = request.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const next = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: selfie ? "user" : "environment",
          width: { ideal: 1600 },
          height: { ideal: 1200 },
        },
        audio: false,
      });
      if (id !== request.current || !video.current) {
        next.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = next;
      const track = next.getVideoTracks()[0];
      track.onended = () => {
        if (id === request.current) {
          cancel();
          stop();
          setError("Kamera terputus. Coba buka kembali.");
        }
      };
      setFront(
        (track.getSettings().facingMode ||
          (selfie ? "user" : "environment")) === "user",
      );
      video.current.srcObject = next;
      await video.current.play();
      if (id === request.current) setCamera("ready");
    } catch (e) {
      if (id !== request.current) return;
      stop();
      setError(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "Izinkan kamera di pengaturan browser atau gunakan galeri."
          : "Kamera belum tersedia. Cek koneksi kamera dan HTTPS, atau pilih dari galeri.",
      );
    }
  }

  function cancel() {
    run.current++;
    setCount(null);
  }
  async function shoot() {
    if (busy || camera !== "ready") return;
    prepareSound();
    const id = ++run.current;
    const order = photos[index]
      ? [index]
      : [index, ...photos.flatMap((p, i) => (!p && i !== index ? [i] : []))];
    const next = [...photos];
    setError("");
    try {
      for (const slot of order) {
        select(slot);
        for (let n = seconds; n > 0; n--) {
          setCount(n);
          playTick(n === 1);
          await new Promise((resolve) => setTimeout(resolve, 1000));
          if (id !== run.current) return;
        }
        if (!video.current || video.current.readyState < 2) throw new Error();
        playShutter();
        next[slot] = crop(video.current, front);
        setPhotos([...next]);
        setCount(0);
        await new Promise((resolve) => setTimeout(resolve, 370));
        if (id !== run.current) return;
      }
      if (next.every(Boolean)) stop();
    } catch {
      setError("Foto belum berhasil diambil. Coba lagi.");
    } finally {
      if (id === run.current) setCount(null);
    }
  }

  async function upload(files: File[]) {
    if (!files.length || busy) return;
    const id = ++run.current;
    const next = [...photos];
    const slots = [
      index,
      ...photos.flatMap((p, i) => (!p && i !== index ? [i] : [])),
    ];
    setUploading(true);
    setError("");
    try {
      for (const [i, file] of files.slice(0, slots.length).entries()) {
        const url = URL.createObjectURL(file);
        try {
          const img = new Image();
          img.src = url;
          await img.decode();
          if (run.current !== id) return;
          next[slots[i]] = crop(img);
        } finally {
          URL.revokeObjectURL(url);
        }
      }
      stop();
      select(next.includes("") ? next.indexOf("") : index);
      setPhotos(next);
      if (files.length > slots.length)
        setError(
          "Hanya " +
            slots.length +
            " foto pertama yang dimasukkan sesuai ruang yang tersedia.",
        );
    } catch {
      if (id === run.current)
        setError("Foto tidak bisa dibuka. Coba file JPG, PNG, atau WebP.");
    } finally {
      if (id === run.current) setUploading(false);
    }
  }
  return (
    <section className="capture">
      <div className="capture-title">
        <h1>{name}</h1>
        <span>
          {filled} dari {photos.length} foto
        </span>
      </div>
      <div className="capture-area">
        <div className="lens">
          <video
            ref={video}
            playsInline
            muted
            style={{
              display: camera === "ready" ? "block" : "none",
              filter: active,
              transform: front ? "scaleX(-1)" : "none",
            }}
          />
          {camera === "idle" && photos[index] && (
            <div
              className="review"
              style={{
                backgroundImage: "url(" + photos[index] + ")",
                filter: active,
              }}
            />
          )}
          {camera === "ready" && (
            <Viewfinder pose={index + 1} total={photos.length} />
          )}
          {count === 0 && <div className="flash-overlay" />}
          {(camera !== "idle" || !photos[index]) && (
            <div className={camera === "ready" ? "lens-live" : "lens-empty"}>
              <div
                className="booth-camera"
                inert
                data-counting={count !== null}
              >
                <InstantCamera capture={count ?? camera} />
                <div className="camera-placeholder" aria-hidden>
                  {count !== null ? (
                    count || <Check />
                  ) : camera === "ready" ? (
                    <Timer />
                  ) : (
                    <Aperture size={44} />
                  )}
                </div>
              </div>
              {camera === "ready" ? (
                <>
                  <span className="sr-only" role="status" aria-live="assertive">
                    {count === 0 ? "Foto diambil" : count}
                  </span>
                  {!busy && (
                    <button
                      className="timer-control"
                      onClick={() =>
                        timer(seconds === 3 ? 5 : seconds === 5 ? 10 : 3)
                      }
                      aria-label={`Ubah waktu hitung mundur, ${seconds} detik`}
                      title="Ubah waktu hitung mundur"
                    >
                      {seconds} dtk
                    </button>
                  )}
                </>
              ) : (
                <>
                  <h2>
                    {camera === "loading"
                      ? "Menunggu kamera…"
                      : uploading
                        ? "Memuat foto…"
                        : "Siap bergaya?"}
                  </h2>
                  <p>
                    {camera === "loading"
                      ? "Izinkan akses kamera di browser."
                      : "Gunakan kamera atau pilih foto dari galeri."}
                  </p>
                </>
              )}
            </div>
          )}
          {camera === "ready" && !busy && (
            <div className="camera-options">
              <button
                aria-label="Suara kamera"
                aria-pressed={sound}
                title={sound ? "Matikan suara" : "Nyalakan suara"}
                onClick={toggleSound}
              >
                {sound ? <Volume2 /> : <VolumeX />}
              </button>
              <button aria-label="Ganti kamera" onClick={() => enable(!front)}>
                <SwitchCamera />
              </button>
              <button aria-label="Matikan kamera" onClick={stop}>
                <X />
              </button>
            </div>
          )}
        </div>
        <aside className="capture-panel">
          <div className="slots">
            {photos.map((src, i) => (
              <button
                disabled={busy}
                key={i}
                aria-label={"Pose " + (i + 1) + (src ? ", terisi" : "")}
                aria-pressed={i === index}
                onClick={() => select(i)}
                style={{
                  backgroundImage: src ? "url(" + src + ")" : undefined,
                }}
              >
                {src ? <Check size={18} /> : i + 1}
              </button>
            ))}
          </div>
          <p aria-live="polite">
            {error ||
              (done
                ? "Pilih foto untuk mengganti pose atau lanjut ke editor."
                : photos[index]
                  ? "Foto ini akan diganti saat kamu memotret atau memilih foto lain."
                  : "Mulai dari pose " +
                    (index + 1) +
                    ". " +
                    (photos.length - filled > 1
                      ? "Kamera akan mengisi semua pose kosong."
                      : ""))}
          </p>
          <input
            hidden
            type="file"
            accept="image/*"
            multiple
            ref={input}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              void upload(files);
            }}
          />
          {count !== null || camera === "loading" ? (
            <button
              className="secondary"
              onClick={() => {
                cancel();
                if (camera === "loading") stop();
              }}
            >
              <X />
              Batalkan
            </button>
          ) : (
            <>
              {done && (
                <button className="primary" disabled={busy} onClick={onNext}>
                  Edit foto <ArrowRight />
                </button>
              )}
              <div className="sources">
                <button
                  className={done ? "secondary" : "primary"}
                  disabled={busy}
                  onClick={() => (camera === "ready" ? shoot() : enable(true))}
                >
                  {camera === "ready" && photos[index] ? (
                    <RefreshCw size={20} />
                  ) : (
                    <Camera size={20} />
                  )}
                  {camera === "ready"
                    ? photos[index]
                      ? "Ulangi"
                      : "Jepret"
                    : "Kamera"}
                </button>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => input.current?.click()}
                >
                  <ImagePlus size={20} />
                  Galeri
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
      <FilterList active={filter} onPick={setFilter} photo={photos[index]} />
    </section>
  );
}
