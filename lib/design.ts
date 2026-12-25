import { useState } from "react";
import type { Caption, StickerItem } from "./render";

export interface Design {
  filter: string;
  frame: string;
  stickers: StickerItem[];
  caption: Caption;
}

type Change = Partial<Design> | ((design: Design) => Partial<Design>);
// Edits sharing a tag, such as one drag or one run of typing, undo together.
export type EditDesign = (change: Change, tag?: string) => void;

interface History {
  past: Design[];
  now: Design;
  future: Design[];
  tag?: string;
}

const initial: Design = {
  filter: "normal",
  frame: "classic-white",
  stickers: [],
  caption: { text: "", date: "" },
};

function apply(design: Design, change: Change) {
  const props = typeof change === "function" ? change(design) : change;
  const changed = (Object.keys(props) as (keyof Design)[]).some(
    (key) => props[key] !== design[key],
  );
  return changed ? { ...design, ...props } : design;
}

export function useDesign() {
  const [history, set] = useState<History>({
    past: [],
    now: initial,
    future: [],
  });
  const edit: EditDesign = (change, tag) =>
    set((prev) => {
      const now = apply(prev.now, change);
      if (now === prev.now) return prev;
      const merge = tag !== undefined && tag === prev.tag;
      return {
        past: merge ? prev.past : [...prev.past.slice(-49), prev.now],
        now,
        future: [],
        tag,
      };
    });
  return {
    design: history.now,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    edit,
    // Changes made outside the editor start a fresh history.
    restart: (change: Change) =>
      set((prev) => ({ past: [], now: apply(prev.now, change), future: [] })),
    undo: () =>
      set(({ past, now, future }) =>
        past.length
          ? {
              past: past.slice(0, -1),
              now: past[past.length - 1],
              future: [now, ...future],
            }
          : { past, now, future },
      ),
    redo: () =>
      set(({ past, now, future }) =>
        future.length
          ? { past: [...past, now], now: future[0], future: future.slice(1) }
          : { past, now, future },
      ),
  };
}
