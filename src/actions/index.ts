import { ActionError, defineAction } from "astro:actions";
import { z } from "astro:schema";
import { Resend } from "resend";
import { SERVICE_TYPES } from "../config/contact";

const resend = new Resend(import.meta.env.RESEND_API_KEY);

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export const server = {
  send: defineAction({
    accept: "form",
    input: z.object({
      firstName: z.string().trim().min(1).max(100),
      lastName: z.string().trim().min(1).max(100),
      email: z.string().trim().email().max(200),
      phone: z.string().trim().min(5).max(50),
      serviceType: z.enum(SERVICE_TYPES),
      message: z.string().trim().min(1).max(5000),
    }),
    handler: async ({ firstName, lastName, email, phone, serviceType, message }) => {
      const { data, error } = await resend.emails.send({
        from: "contact@aquaaria.rs",
        to: ["office@aquaaria.rs"],
        subject: `AquaAria Contact Form | Nova poruka - ${serviceType}`,
        html: `<div style="margin-bottom: 20px">
          <p style="white-space: pre-line">${escapeHtml(message)}</p>
          <div style="margin-top: 20px">${escapeHtml(firstName)} ${escapeHtml(lastName)}</div>
          <div>${escapeHtml(phone)} ${escapeHtml(email)}</div>
        </div>`,
      });

      if (error) {
        throw new ActionError({
          code: "BAD_REQUEST",
          message: error.message,
        });
      }

      return data;
    },
  }),
};
