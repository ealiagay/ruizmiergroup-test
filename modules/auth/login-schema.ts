import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "El correo es demasiado largo.")
    .pipe(z.email("Ingresa un correo válido.")),
  password: z
    .string()
    .min(1, "Ingresa tu contraseña.")
    .max(256, "La contraseña es demasiado larga."),
});
