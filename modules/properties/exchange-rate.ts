import "server-only";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";

const rateSchema = z.object({
  tc_oficial: z.object({
    valor: z.number().positive(),
    fecha: z.iso.date(),
    desactualizado: z.boolean().optional(),
  }),
});

export async function getExchangeRate() {
  const response = await fetch("https://apibcb.cucu.bo/api/v1/tc/oficial", {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Tipo de cambio no disponible");
  const { tc_oficial: rate } = rateSchema.parse(await response.json());
  if (rate.desactualizado) throw new Error("Tipo de cambio desactualizado");
  return {
    exchangeRate: new Prisma.Decimal(rate.valor).toDecimalPlaces(6),
    exchangeRateDate: new Date(rate.fecha),
  };
}
