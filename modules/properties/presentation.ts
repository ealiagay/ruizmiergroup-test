export const propertyStatusLabels = {
  DRAFT: "Borrador",
  IN_REVIEW: "En revisión",
  RETURNED: "Devuelta",
  APPROVED: "Publicada",
} as const;

export type PropertyStatus = keyof typeof propertyStatusLabels;

export function formatPrice(amount: string, currency: "USD" | "BOB") {
  return new Intl.NumberFormat("es-BO", {
    style: "currency",
    currency,
    currencyDisplay: "code",
  }).format(Number(amount));
}
