import { mapEmbedSrc } from "@/content/event";

type VenueMapProps = {
  query: string;
  title?: string;
  caption?: string;
};

export function VenueMap({ query, title = "Venue map", caption }: VenueMapProps) {
  return (
    <div>
      <div className="panel" style={{ aspectRatio: "16 / 10" }}>
        <iframe
          title={title}
          src={mapEmbedSrc(query)}
          className="map-embed"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      {caption ? <p className="mt-2 text-caption text-(--dimmer)">{caption}</p> : null}
    </div>
  );
}
