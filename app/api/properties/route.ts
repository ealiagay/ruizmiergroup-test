import type { NextRequest } from "next/server";
import { mutateProperty } from "@/modules/properties/mutations";

export function POST(request: NextRequest) {
  return mutateProperty(request, "create");
}
