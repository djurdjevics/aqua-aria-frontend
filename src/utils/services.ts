import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";
import prodajaAparata from "../assets/images/prodaja-aparata.jpg";
import { serviceUrl } from "../config/site";

export const servicePath = (service: CollectionEntry<"services">) => service.data.path ?? serviceUrl(service.data.slug);

/** Sve usluge za pregledne liste. "Prodaja aparata" vodi na katalog, da se dve stranice ne takmiče za iste pretrage. */
export async function getServiceCards() {
  const services = await getCollection("services");
  return [
    ...services.map((service) => ({ ...service.data, href: servicePath(service) })),
    {
      order: 4,
      anchor: "prodaja-a",
      name: "Prodaja aparata",
      short: "Stoni i samostojeći aparati za vodu od 7.700 rsd, sa garancijom od 24 meseca i slanjem širom Srbije.",
      image: prodajaAparata,
      imageAlt: "Dvoje ljudi razgovara pored aparata za vodu",
      imageContain: false,
      href: "/katalog/aparati/",
    },
  ].sort((a, b) => a.order - b.order);
}
