import Image from "next/image";

export default function JepretinLogo({
  className,
  light = false,
}: {
  className: string;
  light?: boolean;
}) {
  return (
    <Image
      src={light ? "/brand/jepretin.svg#light" : "/brand/jepretin.svg"}
      alt="Jepretin"
      width={456}
      height={96}
      className={className}
      loading="eager"
      unoptimized
    />
  );
}
