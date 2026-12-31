interface JsonLdProps {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function JsonLd({ data }: JsonLdProps) {
  const payload = Array.isArray(data) ? data : [data];

  return (
    <>
      {payload.map((item, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}
    </>
  );
}

export function buildProductJsonLd(input: {
  name: string;
  description: string;
  url: string;
  images?: string[];
  sku?: string;
  brand?: string;
  price?: number;
  priceCurrency?: string;
  availability?: "InStock" | "OutOfStock";
}) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    url: input.url,
  };

  if (input.images && input.images.length > 0) {
    schema.image = input.images;
  }
  if (input.sku) {
    schema.sku = input.sku;
  }
  if (input.brand) {
    schema.brand = {
      "@type": "Brand",
      name: input.brand,
    };
  }
  if (typeof input.price === "number" && !Number.isNaN(input.price)) {
    schema.offers = {
      "@type": "Offer",
      price: input.price,
      priceCurrency: input.priceCurrency || "USD",
      availability: `https://schema.org/${input.availability || "InStock"}`,
      url: input.url,
    };
  }

  return schema;
}

export function buildArticleJsonLd(input: {
  headline: string;
  description: string;
  url: string;
  images?: string[];
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  publisherName?: string;
  publisherLogo?: string;
}) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": input.url,
    },
  };

  if (input.images && input.images.length > 0) {
    schema.image = input.images;
  }
  if (input.datePublished) {
    schema.datePublished = input.datePublished;
  }
  if (input.dateModified) {
    schema.dateModified = input.dateModified;
  }
  if (input.authorName) {
    schema.author = {
      "@type": "Person",
      name: input.authorName,
    };
  }
  if (input.publisherName) {
    schema.publisher = {
      "@type": "Organization",
      name: input.publisherName,
      ...(input.publisherLogo
        ? {
            logo: {
              "@type": "ImageObject",
              url: input.publisherLogo,
            },
          }
        : {}),
    };
  }

  return schema;
}

export function buildFaqJsonLd(
  items: Array<{ question: string; answer: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
