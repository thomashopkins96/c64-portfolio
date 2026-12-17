import { serializeJsonLd } from "@/lib/seo/jsonld";

/**
 * Renders structured data as <script type="application/ld+json">, the way
 * the Next.js JSON-LD guide recommends. `dangerouslySetInnerHTML` is needed
 * because React would otherwise escape the JSON as text; serializeJsonLd
 * makes that safe by escaping "<".
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
  );
}
