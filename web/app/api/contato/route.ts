import { handleSubmission } from "@/lib/forms/handler";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (process.env.CONTACT_ENABLED !== "true") return Response.json({ error: "O formulário de contato não está recebendo novas mensagens." }, { status: 410 });
  return handleSubmission(request, "contato");
}
