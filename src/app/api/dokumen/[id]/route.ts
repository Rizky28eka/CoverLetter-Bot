import { currentUser } from "@/lib/auth";
import { getDocument } from "@/lib/data";
import { fileName, toDocx, toPdf } from "@/lib/export";
import { DOC_LABEL } from "@/lib/types";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return new Response("Tidak diizinkan", { status: 401 });
  const id = Number((await params).id);
  const doc = Number.isInteger(id) && id > 0 && id <= 2_147_483_647 ? await getDocument(user.id, id) : null;
  if (!doc) return new Response("Tidak ditemukan", { status: 404 });
  const docx = new URL(request.url).searchParams.get("format") === "docx";
  const body = docx ? await toDocx(doc.subject, doc.content) : await toPdf(doc.subject, doc.content);
  const name = fileName([DOC_LABEL[doc.type], doc.perusahaan, doc.posisi], docx ? "docx" : "pdf");
  return new Response(new Uint8Array(body), {
    headers: {
      "content-type": docx ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/pdf",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "no-store",
    },
  });
}
