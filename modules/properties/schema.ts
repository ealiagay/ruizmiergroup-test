import { z } from "zod";

export const imageMimeTypes = ["image/jpeg", "image/png", "image/webp"];
export const imageMaxBytes = 5 * 1024 * 1024;
export const imageFileSchema = z
  .file()
  .min(1)
  .max(imageMaxBytes)
  .mime(imageMimeTypes);

export const propertySchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(1).max(10000),
  city: z.string().trim().min(1).max(80),
  zone: z.string().trim().min(1).max(100),
  categoryId: z.coerce.number().int().positive().max(2_147_483_647),
  priceUsd: z
    .string()
    .regex(/^\d{1,12}(\.\d{1,2})?$/)
    .refine((value) => Number(value) > 0),
  imageUrl: z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(2048)]),
});

export const transitionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("submit") }),
  z.object({ action: z.literal("approve") }),
  z.object({
    action: z.literal("return"),
    notes: z.string().trim().min(1).max(2000),
  }),
]);
