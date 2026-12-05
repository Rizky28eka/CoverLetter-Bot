import { currentUser } from "@/lib/auth";
import { getCvFile } from "@/lib/data";
import { fileName } from "@/lib/export";

export async function GET() {
  const user = await currentUser();
  if (!user) return new Response("Tidak diizinkan", { status: 401 });
  const cv = await getCvFile(user.id);
  if (!cv) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(new Uint8Array(cv.data), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${fileName([cv.filename.replace(/\.pdf$/i, "")], "pdf")}"`,
      "cache-control": "no-store",
    },
  });
}
