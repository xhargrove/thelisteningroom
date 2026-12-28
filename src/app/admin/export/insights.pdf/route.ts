import PDFDocument from "pdfkit";
import { insightsExportRows } from "@/lib/admin/insights-export";
import { loadAnalystInsights } from "@/lib/admin/load-analyst-insights";
import { requireAdminServiceRoleClient } from "@/lib/admin/require-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function pdfBuffer(build: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 48, size: "LETTER" });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    build(doc);
    doc.end();
  });
}

export async function GET() {
  try {
    const supabase = await requireAdminServiceRoleClient();
    const insights = await loadAnalystInsights(supabase);
    if (insights.loadError) {
      return new Response(insights.loadError, { status: 500 });
    }

    const rows = insightsExportRows(insights);
    const buffer = await pdfBuffer((doc) => {
      doc.fontSize(18).text("The Listening Xperience");
      doc.moveDown(0.3);
      doc.fontSize(14).text("Site stats report");
      doc.moveDown(0.4);
      doc.fontSize(10).fillColor("#444444").text(`Generated ${insights.generatedAt}`);
      doc.moveDown();
      doc.fillColor("#000000");

      let currentSection = "";
      for (const row of rows) {
        if (row.section === "Report") continue;
        if (row.section !== currentSection) {
          currentSection = row.section;
          doc.moveDown(0.6);
          doc.fontSize(12).text(currentSection);
          doc.moveDown(0.2);
        }
        doc.fontSize(10).text(`${row.metric}: ${row.value}`);
      }
    });

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="site-stats.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }
}
