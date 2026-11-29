import { landing, perform } from "@/lib/guide/http";
export const runtime = "nodejs";
export const maxDuration = 120;
export const GET = (request: Request) => landing(request, "confirm");
export const POST = (request: Request) => perform(request, "confirm");
