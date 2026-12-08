import type { NextRequest } from "next/server";
import { listPublicProperties } from "@/modules/properties/catalog";
import { z } from "zod";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const after = query.get("after");
  if (after !== null && !z.uuid().safeParse(after).success) {
    return Response.json(
      { message: "Posición del catálogo inválida." },
      { status: 400 },
    );
  }

  const { items, nextCursor } = await listPublicProperties(
    {
      q: query.get("q") ?? undefined,
      category: query.get("category") ?? undefined,
    },
    after,
  );
  return Response.json({ items, nextCursor });
}
