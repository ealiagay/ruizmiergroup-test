import type { NextRequest } from "next/server";
import { manage } from "@/modules/admin/mutations";

export function POST(request: NextRequest) {
  return manage(request, "categories");
}
