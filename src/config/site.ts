/** Podaci o firmi na jednom mestu: koriste ih stranice, podnožje i strukturirani podaci. */
export const SITE = {
  name: "Aqua Aria",
  url: "https://aquaaria.rs",
  email: "office@aquaaria.rs",
  phones: [
    { label: "+381 60 55 10 377", href: "tel:+381605510377", e164: "+381605510377" },
    { label: "+381 61 30 14 647", href: "tel:+381613014647", e164: "+381613014647" },
  ],
  address: { street: "Sarajevska 15", city: "Zrenjanin", country: "RS" },
  hours: [
    { label: "Ponedeljak – petak", value: "08–17h", schema: "Mo-Fr 08:00-17:00" },
    { label: "Subota", value: "09–14h", schema: "Sa 09:00-14:00" },
  ],
  facebook: "https://www.facebook.com/people/Aqua-Aria-Zrenjanin/61561192065309/",
  instagram: "https://www.instagram.com/aquaaria_zr/",
  gaId: "G-MN97HP8RDX",
} as const;

export const dispenserUrl = (slug: string) => `/katalog/aparati/${slug}/`;
export const waterUrl = (slug: string) => `/katalog/vode/${slug}/`;
export const serviceUrl = (slug: string) => `/usluge/${slug}/`;
