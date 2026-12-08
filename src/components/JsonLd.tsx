type JsonLdProps = {
  data: Record<string, unknown> | Record<string, unknown>[];
};

function stripContext(item: Record<string, unknown>) {
  const rest = { ...item };
  delete rest["@context"];
  return rest;
}

export function JsonLd({ data }: JsonLdProps) {
  const payload = Array.isArray(data)
    ? {
        "@context": "https://schema.org",
        "@graph": data.map((item) => stripContext(item)),
      }
    : data;

  // "<" is escaped so no string in the data can close the script element.
  const json = JSON.stringify(payload).replace(/</g, "\\u003c");

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
