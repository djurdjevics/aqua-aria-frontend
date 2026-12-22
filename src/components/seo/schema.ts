import { SITE } from "../../config/site";

const absolute = (path: string) => new URL(path, SITE.url).href;
const businessId = `${SITE.url}/#business`;

export const businessSchema = {
  "@type": "LocalBusiness",
  "@id": businessId,
  name: SITE.name,
  url: `${SITE.url}/`,
  image: absolute("/og-image.jpg"),
  logo: absolute("/logo.svg"),
  email: SITE.email,
  telephone: SITE.phones[0].e164,
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.city,
    addressCountry: SITE.address.country,
  },
  openingHours: SITE.hours.map((hours) => hours.schema),
  areaServed: [
    { "@type": "City", name: "Zrenjanin" },
    { "@type": "Country", name: "Srbija" },
  ],
  sameAs: [SITE.facebook, SITE.instagram],
};

export const breadcrumbSchema = (items: { label: string; href: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(({ label, href }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: label,
    item: absolute(href),
  })),
});

export const serviceSchema = (service: { name: string; description: string; href: string; area: "Zrenjanin" | "Srbija" }) => ({
  "@type": "Service",
  name: service.name,
  serviceType: service.name,
  description: service.description,
  url: absolute(service.href),
  areaServed: { "@type": service.area === "Srbija" ? "Country" : "City", name: service.area },
  provider: { "@type": "LocalBusiness", "@id": businessId, name: SITE.name },
});

export const productSchema = (product: { name: string; description: string; href: string; images: string[]; price: number; color: string }) => ({
  "@type": "Product",
  name: product.name,
  description: product.description,
  image: product.images.map(absolute),
  color: product.color,
  brand: { "@type": "Brand", name: SITE.name },
  offers: {
    "@type": "Offer",
    url: absolute(product.href),
    price: product.price,
    priceCurrency: "RSD",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@type": "LocalBusiness", "@id": businessId, name: SITE.name },
  },
});
