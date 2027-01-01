// Renders one JSON-LD @graph. `<` is escaped so user-visible text inside
// the graph can never break out of the script tag (same pattern the
// pages used inline before this component existed).
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
