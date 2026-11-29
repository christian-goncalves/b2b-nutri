import { landing, perform } from "@/lib/guide/http";
export const runtime = "nodejs";
export const GET = (request: Request) => landing(request, "unsubscribe");
export const POST = (request: Request) => perform(request, "unsubscribe");
