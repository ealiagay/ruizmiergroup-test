import { Prisma } from "../generated/prisma/client";
import { catalogDemoProperties } from "./catalog-demo";

type DemoProperty = {
  id: string;
  title: string;
  city: string;
  zone: string;
  description: string;
  category: string;
  usd: string;
  status?: Prisma.PropertyCreateInput["status"];
  reviewNotes?: string;
};

const properties: DemoProperty[] = [
  ...catalogDemoProperties,
  {
    id: "a11a3a8e-b01a-4b57-8894-2c6dac97f20c",
    title: "Casa con jardín en Achumani",
    city: "La Paz",
    zone: "Achumani",
    description: "Casa con jardín, tres dormitorios y espacio para estacionar.",
    category: "HOUSE",
    usd: "185000",
  },
  {
    id: "c1ccda00-7335-47e2-83a2-d0c66ba7311a",
    title: "Departamento en Cala Cala",
    city: "Cochabamba",
    zone: "Cala Cala",
    description:
      "Departamento luminoso de dos dormitorios, con balcón y cocina integrada.",
    category: "APARTMENT",
    usd: "92000",
  },
  {
    id: "72edcd30-d596-46ac-9801-045b63d751af",
    title: "Terreno residencial en Urubó",
    city: "Santa Cruz",
    zone: "Urubó",
    description:
      "Terreno residencial con acceso vehicular y servicios cercanos.",
    category: "LAND",
    usd: "63000",
  },
  {
    id: "72682bf0-3b3d-431f-9c27-074dfce10ae0",
    title: "Casa con terraza en Sopocachi",
    city: "La Paz",
    zone: "Sopocachi",
    description: "Casa de dos niveles con terraza y ambientes amplios.",
    category: "HOUSE",
    usd: "165000",
    status: "DRAFT",
  },
  {
    id: "f6170d94-f566-41b4-bee5-aa965ab9a183",
    title: "Departamento en Equipetrol",
    city: "Santa Cruz",
    zone: "Equipetrol",
    description: "Departamento de dos dormitorios con balcón y garaje.",
    category: "APARTMENT",
    usd: "119000",
    status: "IN_REVIEW",
  },
  {
    id: "a412f4fd-2484-439e-b97b-aff762cff9b3",
    title: "Terreno en Tiquipaya",
    city: "Cochabamba",
    zone: "Tiquipaya",
    description: "Lote residencial con acceso directo desde la avenida.",
    category: "LAND",
    usd: "55000",
    status: "IN_REVIEW",
  },
  {
    id: "94e0e061-1413-46bc-b7e8-0a7d5e268808",
    title: "Departamento cerca de la Costanera",
    city: "La Paz",
    zone: "Calacoto",
    description: "Departamento de tres dormitorios, próximo a comercios.",
    category: "APARTMENT",
    usd: "134000",
    status: "RETURNED",
    reviewNotes: "Confirma si el precio incluye el garaje.",
  },
];

export async function seedProperties(
  tx: Prisma.TransactionClient,
  agentId: string,
) {
  // Fixed sample conversion for repeatable demos. New listings use the live API.
  const exchangeRate = new Prisma.Decimal("12.10");
  const exchangeRateDate = new Date("2026-12-08T00:00:00Z");

  for (const {
    id,
    usd,
    category,
    status = "APPROVED",
    ...details
  } of properties) {
    const priceUsd = new Prisma.Decimal(usd);
    await tx.property.upsert({
      where: { id },
      update: {},
      create: {
        id,
        ...details,
        agent: { connect: { id: agentId } },
        category: { connect: { code: category } },
        status,
        publishedAt: status === "APPROVED" ? exchangeRateDate : null,
        exchangeRateDate,
        exchangeRate,
        priceUsd,
        priceBob: priceUsd.mul(exchangeRate),
      },
    });
  }
}
