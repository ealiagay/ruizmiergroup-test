import type { NextRequest } from "next/server";
import { mutateProperty } from "@/modules/properties/mutations";

type Context = RouteContext<"/api/properties/[id]">;

export async function PATCH(request: NextRequest, { params }: Context) {
  return mutateProperty(request, "update", (await params).id);
}

export async function DELETE(request: NextRequest, { params }: Context) {
  return mutateProperty(request, "delete", (await params).id);
}

export async function POST(request: NextRequest, { params }: Context) {
  return mutateProperty(request, "transition", (await params).id);
}
