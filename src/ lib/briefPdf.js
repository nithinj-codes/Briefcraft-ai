import { jsPDF } from "jspdf";
import { SECTION_META, deriveTitle, formatGeneratedAt, sectionToText } from "@/lib/briefSections";

export function downloadBriefPdf(draft) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 52;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const write = (text, { size = 10.5, weight = "normal", color = "#0F172A", gapAfter = 8 } = {}) => {
    doc.setFont("helvetica", weight);
    doc.setFontSize(size);
    doc.setTextColor(color);

    String(text)
      .split("\n")
      .forEach((paragraph) => {
        const lines = paragraph ? doc.splitTextToSize(paragraph, maxWidth) : [""];
        lines.forEach((line) => {
          ensureSpace(size + 6);
          doc.text(line, margin, y);
          y += size + 4;
        });
      });

    y += gapAfter;
  };

  write("BRIEFCRAFT AI", { size: 9, weight: "bold", color: "#2563EB", gapAfter: 6 });
  write("Project Brief", { size: 22, weight: "bold", gapAfter: 4 });
  write(deriveTitle(draft?.brief, draft?.request), { size: 12, weight: "bold", gapAfter: 6 });
  write(`Generated ${formatGeneratedAt(draft?.generated_at) || "—"}`, {
    size: 9,
    color: "#64748B",
    gapAfter: 16,
  });

  SECTION_META.forEach((meta, index) => {
    ensureSpace(64);
    doc.setDrawColor("#E2E8F0");
    doc.setLineWidth(0.75);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;

    write(`${index + 1}. ${meta.title.toUpperCase()}`, { size: 11, weight: "bold", gapAfter: 6 });
    write(sectionToText(meta.key, draft?.brief) || "—", {
      size: 10,
      color: "#0F172A",
      gapAfter: 16,
    });
  });

  const today = new Date();
  const stamp = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const slug = deriveTitle(draft?.brief, draft?.request)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

  doc.save(`briefcraft-${slug || "brief"}-${stamp}.pdf`);
}
