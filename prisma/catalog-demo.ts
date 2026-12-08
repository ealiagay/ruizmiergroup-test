export const catalogDemoProperties = [
  {
    title: "Casa familiar en Chasquipampa",
    city: "La Paz",
    zone: "Chasquipampa",
    category: "HOUSE",
    usd: "144500",
    description:
      "Casa de dos plantas con patio, tres dormitorios y espacio para estacionar.",
  },
  {
    title: "Departamento en San Miguel",
    city: "La Paz",
    zone: "San Miguel",
    category: "APARTMENT",
    usd: "128000",
    description:
      "Departamento de dos dormitorios cerca de comercios y transporte público.",
  },
  {
    title: "Lote con vista en Mallasilla",
    city: "La Paz",
    zone: "Mallasilla",
    category: "LAND",
    usd: "78000",
    description:
      "Lote residencial con vista abierta y acceso desde calle pavimentada.",
  },
  {
    title: "Casa con patio en Queru Queru",
    city: "Cochabamba",
    zone: "Queru Queru",
    category: "HOUSE",
    usd: "174000",
    description:
      "Vivienda con patio central, tres dormitorios y espacio de trabajo.",
  },
  {
    title: "Estudio en Recoleta",
    city: "Cochabamba",
    zone: "Recoleta",
    category: "APARTMENT",
    usd: "62000",
    description: "Estudio con cocina integrada y acceso a áreas comunes.",
  },
  {
    title: "Terreno en Colcapirhua",
    city: "Cochabamba",
    zone: "Colcapirhua",
    category: "LAND",
    usd: "54000",
    description: "Terreno de topografía plana en una zona residencial.",
  },
  {
    title: "Casa con galería en Hamacas",
    city: "Santa Cruz",
    zone: "Hamacas",
    category: "HOUSE",
    usd: "148500",
    description: "Casa de una planta con galería, jardín y tres dormitorios.",
  },
  {
    title: "Departamento cerca del Parque Urbano",
    city: "Santa Cruz",
    zone: "Parque Urbano",
    category: "APARTMENT",
    usd: "98500",
    description: "Departamento con sala integrada, dos dormitorios y balcón.",
  },
  {
    title: "Lote en el norte de Santa Cruz",
    city: "Santa Cruz",
    zone: "Zona Norte",
    category: "LAND",
    usd: "72000",
    description: "Lote residencial con frente amplio y servicios cercanos.",
  },
  {
    title: "Casa en San Jorge",
    city: "Tarija",
    zone: "San Jorge",
    category: "HOUSE",
    usd: "136000",
    description: "Vivienda familiar con terraza y patio interior.",
  },
  {
    title: "Departamento cerca del centro de Tarija",
    city: "Tarija",
    zone: "Centro",
    category: "APARTMENT",
    usd: "81000",
    description:
      "Departamento con dos habitaciones, cocina independiente y luz natural.",
  },
  {
    title: "Terreno en Alto Delicias",
    city: "Tarija",
    zone: "Alto Delicias",
    category: "LAND",
    usd: "49000",
    description:
      "Terreno con acceso vehicular en una zona de expansión residencial.",
  },
].map((property, index) => ({
  ...property,
  id: `73f89e68-a7a6-4747-8e0f-${String(index + 1).padStart(12, "0")}`,
}));
