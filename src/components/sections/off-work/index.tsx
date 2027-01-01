import type { Home } from "@payload-types";
import { SectionHeading } from "@/components/site/section-heading";
import { Cards } from "./cards";
import { Ball, Camera, Gamepad } from "./drawings";

const cards = [
  { field: "videoPhotos", title: "Taking pictures", drawing: Camera },
  { field: "videoFootball", title: "Playing football", drawing: Ball },
  { field: "videoGames", title: "Video games", drawing: Gamepad },
] as const;

export function OffWork({ home }: { home: Home }) {
  const shown = cards.flatMap(({ field, title, drawing }) => {
    const video = home[field];
    return typeof video === "object" && video?.url ? [{ title, drawing, src: video.url }] : [];
  });
  if (!shown.length) return null;

  return (
    <section className="sec">
      <div className="w">
        <SectionHeading chip="Off work" title="Other than coding" muted="I love these" />
        <Cards cards={shown} />
      </div>
    </section>
  );
}
