import Image from "next/image";

export const layouts = [
  { id: "classic", name: "Classic Strip", count: 4, poses: [0, 3, 6, 9] },
  { id: "trio", name: "Trio Strip", count: 3, poses: [1, 4, 7] },
  { id: "grid", name: "Grid 2 × 2", count: 4, poses: [2, 5, 8, 11] },
  { id: "polaroid", name: "Polaroid", count: 1, poses: [11] },
];

export function Sample({
  pose,
  eager = false,
}: {
  pose: number;
  eager?: boolean;
}) {
  return (
    <span className="sample">
      <Image
        src="/poses.png"
        alt=""
        width={1254}
        height={1254}
        sizes="1254px"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        style={{
          left: -(pose % 3) * 100 + "%",
          top: -Math.floor(pose / 3) * 100 + "%",
        }}
      />
    </span>
  );
}

export function Print({
  layout,
  poses,
  hero = false,
}: {
  layout: string;
  poses: number[];
  hero?: boolean;
}) {
  return (
    <div className={"print print-" + layout} aria-hidden="true">
      {poses.map((pose) => (
        <Sample key={pose} pose={pose} eager={hero} />
      ))}
    </div>
  );
}
