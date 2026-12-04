import { z } from "zod";

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name is too long"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^\+?[\d\s()-]{10,18}$/.test(val),
      "Enter a valid phone number (e.g. +92 329 3444576)"
    ),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters")
    .max(120, "Subject is too long"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be under 2000 characters"),
});

export const contactFormFields = Object.keys(contactFormSchema.shape);

export function validateContactField(field, values) {
  const result = contactFormSchema.safeParse(values);
  if (result.success) return undefined;
  const fieldErrors = result.error.flatten().fieldErrors;
  return fieldErrors[field]?.[0];
}

export function validateContactForm(values) {
  const result = contactFormSchema.safeParse(values);
  if (result.success) {
    return { success: true, data: result.data, errors: {} };
  }
  const flat = result.error.flatten().fieldErrors;
  const errors = {};
  for (const key of contactFormFields) {
    if (flat[key]?.[0]) errors[key] = flat[key][0];
  }
  return { success: false, errors };
}
