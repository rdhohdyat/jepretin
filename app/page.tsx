import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  ArrowRight,
  Camera,
  Plus,
  Sparkle,
  ShieldCheck,
  ImagePlus,
  Download,
} from "lucide-react";
import JepretinLogo from "@/components/JepretinLogo";
import Motion from "@/components/Motion";
import { Print, layouts, Sample } from "@/components/Print";
import HomeNav from "@/components/HomeNav";
import InstantCamera from "@/components/InstantCamera";
import "./home.css";

function Collage() {
  return (
    <div
      className="collage"
      role="img"
      aria-label="Contoh hasil cetak foto Jepretin"
    >
      <div className="snapshot back-print">
        <Print layout="trio" poses={[1, 4, 7]} hero />
        <span className="tape" />
      </div>
      <div className="snapshot front-print">
        <Print layout="trio" poses={[0, 3, 6]} hero />
      </div>
      <InstantCamera />
      <svg className="doodle flower" viewBox="0 0 110 110" aria-hidden>
        <path
          d="M55 15C64 -4 86 4 84 25C105 20 115 46 95 55C115 65 104 89 84 85C87 107 62 115 55 95C46 115 23 106 26 85C4 89 -4 63 15 55C-4 46 5 20 26 25C23 3 47 -3 55 15Z"
          fill="var(--color-flash)"
          stroke="white"
          strokeWidth="5"
        />
        <g fill="var(--color-ink)">
          <ellipse cx="46" cy="45" rx="3.7" ry="8" />
          <ellipse cx="65" cy="45" rx="3.7" ry="8" />
        </g>
        <path
          d="M34 59 Q54 93 76 59"
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </svg>
      <svg className="doodle heart" viewBox="0 0 104 98" aria-hidden>
        <path
          d="M53 87C44 76 -8 27 9 13C25 0 45 30 51 45C57 14 82 -3 94 10C112 32 66 77 53 87ZM53 87L47 78"
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <svg className="doodle flash" viewBox="0 0 88 105" aria-hidden>
        <path
          d="M46 2C52 38 53 42 85 52C52 60 50 67 44 103C39 70 35 59 3 52C36 44 40 38 46 2Z"
          fill="var(--color-flash)"
          stroke="var(--color-ink)"
          strokeLinejoin="round"
          strokeWidth="4"
        />
      </svg>
    </div>
  );
}

const steps = [
  [
    ImagePlus,
    "Pilih layout",
    "Mau satu foto ala Polaroid atau empat pose dalam satu strip? Pilih format yang kamu suka.",
  ],
  [
    Camera,
    "Ambil foto",
    "Pakai kamera dengan hitung mundur atau pilih foto dari galeri. Kamu bisa mengulang satu pose saja.",
  ],
  [
    Download,
    "Hias dan simpan",
    "Coba filter, pilih bingkai, lalu tambahkan stiker dan tulisan. Unduh hasilnya dalam format PNG.",
  ],
] as const;
const faq = [
  [
    "Apakah Jepretin gratis?",
    "Iya. Semua layout, filter, bingkai, dan stiker bisa kamu pakai tanpa biaya dan tanpa membuat akun.",
  ],
  [
    "Ke mana foto saya disimpan?",
    "Foto diproses di browser kamu. Jepretin tidak mengirimnya ke server. Unduh hasilnya sebelum menutup atau memuat ulang halaman.",
  ],
  [
    "Bisa pakai foto dari galeri?",
    "Bisa. Pilih layout, lalu pilih Galeri. Kamu bisa memilih beberapa foto sekaligus dan mengganti tiap pose sebelum mengedit.",
  ],
  [
    "Kenapa kamera saya tidak muncul?",
    "Pastikan izin kamera untuk situs ini aktif dan kamera tidak sedang digunakan aplikasi lain. Buka Jepretin melalui HTTPS, lalu coba lagi atau gunakan galeri.",
  ],
];
export default function Home() {
  return (
    <div className="home" id="beranda">
      <Motion />
      <HomeNav />
      <main>
        <section className="hero shell">
          <div className="intro">
            <h1>
              <span className="intro-part">Banyak gaya,</span>
              <span className="intro-part emphasis">
                satu strip.
                <svg viewBox="0 0 400 32" className="brush" aria-hidden>
                  <path
                    d="M3 25 Q173 -7 395 10 Q402 12 394 17 Q167 11 7 32Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <svg className="doodle rays" viewBox="0 0 65 60" aria-hidden>
                <path
                  d="M5 37L31 53M27 12L42 38M57 4L56 29"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>
            </h1>
            <p className="intro-part">
              Bikin photo strip sendiri atau bareng teman. Pilih layout, pasang
              gaya, lalu hias sesukamu.
            </p>
            <div className="hero-actions intro-part">
              <Link className="primary" href="/booth">
                <Camera />
                Mulai foto
              </Link>
              <span className="scribble">
                <svg
                  viewBox="0 0 65 36"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M61 3Q51 35 4 18L17 12M4 18L14 30" />
                </svg>
                Gratis, tanpa login!
              </span>
            </div>
          </div>
          <Collage />
        </section>
        <div className="ribbon" aria-hidden="true">
          <div className="ribbon-track">
            {Array.from({ length: 3 }, (_, i) =>
              [
                "Tanpa login",
                "18 filter",
                "35 stiker",
                "4 layout",
                "Unduh PNG",
                "Foto sepuasnya",
              ].map((t) => (
                <span key={i + t}>
                  {t}
                  <Sparkle fill="currentColor" />
                </span>
              )),
            )}
          </div>
        </div>
        <section className="formats shell" id="layout">
          <h2>
            Pilih <em>layout</em> kamu
          </h2>
          <div className="format-list" data-reveal>
            {layouts.map((l) => (
              <Link
                key={l.id}
                href={"/booth?layout=" + l.id}
                className="format-link"
              >
                <div>
                  <Print layout={l.id} poses={l.poses} />
                </div>
                <strong>
                  {l.name}
                  <ArrowUpRight size={20} />
                </strong>
                <span>{l.count} foto</span>
              </Link>
            ))}
          </div>
        </section>
        <section id="cara" className="how">
          <div className="shell how-inner">
            <div className="postcard">
              <Sample pose={8} />
              <span>Bareng bestie!</span>
            </div>
            <div>
              <h2>
                Cara pakai <em>Jepretin</em>
              </h2>
              <ol data-reveal>
                {steps.map(([Icon, title, body], i) => (
                  <li key={title}>
                    <Icon />
                    <div>
                      <h3>
                        {i + 1}. {title}
                      </h3>
                      <p>{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link href="/booth" className="primary">
                Coba sekarang <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </section>
        <section className="faq shell" id="faq">
          <div>
            <h2>Tanya jawab</h2>
            <span>
              <ShieldCheck /> Foto tetap di perangkatmu
            </span>
          </div>
          <div data-reveal>
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <svg
          className="footer-wave"
          viewBox="0 0 1440 50"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M0 27Q90 0 180 27T360 27T540 27T720 27T900 27T1080 27T1260 27T1440 27V50H0Z"
          />
        </svg>
        <div className="shell">
          <div className="footer-invite">
            <div>
              <h2>
                Siap <em>bergaya?</em>
              </h2>
              <Link href="/booth" className="footer-cta">
                <Camera size={22} aria-hidden="true" /> Mulai foto
              </Link>
            </div>
            <div className="footer-prints" aria-hidden="true" data-reveal>
              <div className="footer-photo">
                <Sample pose={0} />
                Satu, dua…
                <span className="tape" />
              </div>
              <div className="footer-photo">
                <Sample pose={9} />
                Jepret!
                <svg viewBox="0 0 62 62" fill="none">
                  <path
                    d="M8 30 12 6M24 36 44 11M32 51 56 42"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
          <div className="footer-bar">
            <div className="footer-brand">
              <JepretinLogo className="logo" light />
              <small>© 2026 Jepretin</small>
            </div>
            <nav aria-label="Navigasi footer">
              <a href="#layout">Layout</a>
              <a href="#cara">Cara pakai</a>
              <a href="#faq">FAQ</a>
            </nav>
            <a className="footer-top" href="#beranda">
              Kembali ke atas <ArrowUp size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
