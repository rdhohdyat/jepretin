import Booth from "./Booth";
import "./booth.css";

export default async function BoothPage({
  searchParams,
}: {
  searchParams: Promise<{ layout?: string }>;
}) {
  const { layout } = await searchParams;
  return <Booth initial={layout} />;
}
