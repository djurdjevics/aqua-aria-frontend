import { defineCollection, z } from "astro:content";

import { glob, file } from "astro/loaders";

const dispensers = defineCollection({
  loader: file("src/data/dispensers/dispensers.json"),
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      name: z.string(),
      placement: z.enum(["Stoni", "Samostojeći"]),
      metaTitle: z.string(),
      metaDescription: z.string(),
      description: z.array(z.string()).min(1),
      price: z.number().gt(0),
      images: z.array(image()),
      availableColors: z.array(z.string()),
      type: z.enum(["Termoelektrični", "Kompresorski"]),
      mainSpecs: z.array(
        z.object({
          category: z.enum(["dimensions", "weight", "volume"]),
          value: z.string(),
        }),
      ),
      otherSpecs: z.array(
        z.object({
          category: z.string(),
          value: z.string(),
        }),
      ),
    }),
});

const waters = defineCollection({
  loader: file("src/data/waters/waters.json"),
  schema: ({ image }) =>
    z.object({
      id: z.number(),
      slug: z.string(),
      name: z.string(),
      heading: z.string(),
      metaTitle: z.string(),
      metaDescription: z.string(),
      image: image(),
      imageAlt: z.string(),
      volume: z.string(),
      // Interni podatak: cena vode se namerno ne prikazuje na sajtu
      pricePerBalloon: z.number(),
      description: z.string(),
      details: z.array(z.string()),
      composition: z.array(
        z.object({
          substance: z.string(),
          amount: z.string(),
        }),
      ),
    }),
});

const testimonails = defineCollection({
  loader: file("src/data/testimonials/testimonials.json"),
  schema: ({ image }) =>
    z.object({
      id: z.number(),
      fullName: z.string(),
      avatar: image(),
      testimonial: z.string(),
    }),
});

const services = defineCollection({
  loader: file("src/data/services/services.json"),
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      /** Samo za usluge čija stranica nije pod /usluge/ */
      path: z.string().optional(),
      order: z.number(),
      /** Sidro na stranici /usluge/ */
      anchor: z.string(),
      name: z.string(),
      heading: z.string(),
      metaTitle: z.string(),
      metaDescription: z.string(),
      short: z.string(),
      image: image(),
      imageAlt: z.string(),
      imageContain: z.boolean().default(false),
      intro: z.array(z.string()),
      includedTitle: z.string(),
      included: z.array(z.string()),
      steps: z.array(z.object({ title: z.string(), text: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
      related: z.array(z.object({ label: z.string(), href: z.string() })),
    }),
});

export const collections = { dispensers, waters, testimonails, services };
