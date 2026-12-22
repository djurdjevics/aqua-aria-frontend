import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";
import prodajaAparata from "../assets/images/prodaja-aparata.jpg";
import { serviceUrl } from "../config/site";

export const servicePath = (service: CollectionEntry<"services">) => service.data.path ?? serviceUrl(service.data.slug);

/** Stranica koja vodi ka katalogu (pojedinačna kupovina) i ka veleprodaji. */
export const SALES_PAGE = { name: "Prodaja aparata", href: serviceUrl("prodaja-aparata-za-vodu") } as const;

/** Usluge koje imaju svoju stranicu, ali se ne prikazuju u listama: do njih se stiže preko stranice prodaje. */
const UNLISTED = ["veleprodaja-aparata-za-vodu"];

/** Sve usluge za pregledne liste (početna i /usluge/). */
export async function getServiceCards() {
  const services = await getCollection("services", ({ data }) => !UNLISTED.includes(data.slug));
  return [
    ...services.map((service) => ({ ...service.data, href: servicePath(service) })),
    {
      order: 4,
      anchor: "prodaja-a",
      name: SALES_PAGE.name,
      short: "Stoni i samostojeći aparati za vodu od 7.700 rsd, pojedinačno ili u veleprodaji, sa garancijom od 24 meseca i slanjem širom Srbije.",
      image: prodajaAparata,
      imageAlt: "Dvoje ljudi razgovara pored aparata za vodu",
      imageContain: false,
      href: SALES_PAGE.href,
    },
  ].sort((a, b) => a.order - b.order);
}
