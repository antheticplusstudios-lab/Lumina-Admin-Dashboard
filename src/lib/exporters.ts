import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export function downloadCSV(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export type ReportSection = {
  title: string;
  summary?: string;
  table?: { head: string[]; body: (string | number)[][] };
};

export function exportReportPDF(opts: {
  title: string;
  subtitle?: string;
  sections: ReportSection[];
  filename?: string;
}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  // Header band
  doc.setFillColor(20, 28, 45);
  doc.rect(0, 0, W, 70, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold").setFontSize(18);
  doc.text(opts.title, 40, 38);
  doc.setFont("helvetica", "normal").setFontSize(10);
  doc.text(opts.subtitle ?? `Generated ${new Date().toLocaleString()}`, 40, 56);
  doc.setTextColor(120, 120, 120);
  doc.text("AntheticPlus Studios — Admin Dashboard", W - 40, 56, { align: "right" });

  let y = 100;
  doc.setTextColor(30, 30, 30);

  for (const s of opts.sections) {
    if (y > 720) { doc.addPage(); y = 60; }
    doc.setFont("helvetica", "bold").setFontSize(13);
    doc.text(s.title, 40, y); y += 14;
    if (s.summary) {
      doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(80, 80, 80);
      const lines = doc.splitTextToSize(s.summary, W - 80);
      doc.text(lines, 40, y);
      y += lines.length * 12 + 6;
      doc.setTextColor(30, 30, 30);
    }
    if (s.table) {
      autoTable(doc, {
        head: [s.table.head],
        body: s.table.body,
        startY: y,
        margin: { left: 40, right: 40 },
        styles: { fontSize: 9, cellPadding: 6 },
        headStyles: { fillColor: [20, 28, 45], textColor: 255 },
        alternateRowStyles: { fillColor: [246, 248, 252] },
      });
      y = (doc as any).lastAutoTable.finalY + 20;
    } else {
      y += 8;
    }
  }
  doc.save(opts.filename ?? `${opts.title.replace(/\s+/g, "_").toLowerCase()}.pdf`);
}
