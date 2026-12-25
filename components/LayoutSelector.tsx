import { ArrowUpRight } from "lucide-react";
import { layouts, Print } from "./Print";

export default function LayoutSelector({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (layout: (typeof layouts)[number]) => void;
}) {
  return (
    <section className="picker">
      <h1>
        Pilih <em>layout</em> kamu
      </h1>
      <p>Pilih satu format untuk mulai foto atau buka galeri.</p>
      <div className="choices">
        {layouts.map((l) => (
          <button
            className="choice"
            key={l.id}
            onClick={() => onSelect(l)}
            aria-label={l.name + ", " + l.count + " foto"}
            data-selected={l.id === selected}
          >
            <div>
              <Print layout={l.id} poses={l.poses} />
            </div>
            <strong>
              {l.name}
              <ArrowUpRight size={19} />
            </strong>
            <small>{l.count} foto</small>
          </button>
        ))}
      </div>
    </section>
  );
}
