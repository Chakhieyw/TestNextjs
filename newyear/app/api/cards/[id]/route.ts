import { removeCard } from "@/lib/db";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!removeCard(id)) {
    return Response.json({ error: "ไม่พบการ์ดใบนี้" }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
