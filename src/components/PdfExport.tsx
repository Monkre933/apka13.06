import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { OsdCode, TariffCode } from "@/data/osdTariffs";
import { OSD_LIST, TARIFF_INFO } from "@/data/osdTariffs";

interface TariffResult {
  code: TariffCode;
  total: number;
  energy: number;
  capacity: number;
  abon: number;
  trans: number;
  jakosciowa: number;
  oze: number;
  kogeneracyjna: number;
  mocowa: number;
}

interface PdfExportProps {
  osd: OsdCode;
  currentTariff: TariffCode;
  annualKWh: number;
  power: number;
  share: { peak: number; day: number; weekend: number };
  tariffResults: TariffResult[];
  bestTariff: TariffResult;
  currentTariffCost: TariffResult;
  tariffSavings: number;
}

export function PdfExport({
  osd,
  currentTariff,
  annualKWh,
  power,
  share,
  tariffResults,
  bestTariff,
  currentTariffCost,
  tariffSavings,
}: PdfExportProps) {
  const [busy, setBusy] = useState(false);
  const [companyName, setCompanyName] = useState("");

  const generate = async () => {
    setBusy(true);
    try {
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const W = doc.internal.pageSize.getWidth();
      const H = doc.internal.pageSize.getHeight();
      const date = new Date().toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });

      // Header
      doc.setFillColor(15, 30, 60);
      doc.rect(0, 0, W, 110, "F");
      doc.setFillColor(56, 130, 246);
      doc.rect(0, 100, W, 10, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("Optymalizator Taryf Dystrybucyjnych", 40, 50);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`Raport oszczędności`, 40, 70);
      doc.text(`Klient: ${companyName || "Twoja firma"}`, 40, 86);

      doc.setFontSize(9);
      doc.text(`Data: ${date}`, W - 40, 50, { align: "right" });
      doc.text(`Operator: ${OSD_LIST.find(o => o.code === osd)?.name}`, W - 40, 64, { align: "right" });
      doc.text(`Zużycie roczne: ${annualKWh.toLocaleString("pl-PL")} kWh`, W - 40, 78, { align: "right" });

      // Hero box
      let y = 140;
      doc.setFillColor(245, 248, 252);
      doc.roundedRect(40, y, W - 80, 110, 8, 8, "F");

      doc.setTextColor(80, 100, 130);
      doc.setFontSize(9);
      doc.text("ROCZNA OSZCZĘDNOŚĆ", 60, y + 24);

      doc.setTextColor(16, 130, 80);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(28);
      doc.text(`${tariffSavings.toLocaleString("pl-PL")} zł`, 60, y + 56);

      doc.setTextColor(80, 100, 130);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(
        `${((tariffSavings / currentTariffCost.total) * 100).toFixed(1)}% obecnych rachunków  |  ${(tariffSavings / 12).toLocaleString("pl-PL")} zł / miesiąc`,
        60,
        y + 78
      );

      // KPI grid
      const kpis = [
        ["Obecna taryfa", currentTariff],
        ["Rekomendowana taryfa", bestTariff.code],
        ["Moc umowna", `${power} kW`],
        ["Udział szczytowy", `${share.peak}%`],
      ];
      const kpiX = W - 280;
      kpis.forEach((k, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = kpiX + col * 120;
        const yy = y + 20 + row * 45;
        doc.setTextColor(80, 100, 130);
        doc.setFontSize(8);
        doc.text(k[0], x, yy);
        doc.setTextColor(20, 30, 50);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.text(k[1], x, yy + 16);
        doc.setFont("helvetica", "normal");
      });

      // Comparison table
      y += 130;
      doc.setTextColor(20, 30, 50);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text("Porównanie taryf — posortowane wg kosztu", 40, y);
      y += 8;

      const sorted = [...tariffResults].sort((a, b) => a.total - b.total);
      autoTable(doc, {
        startY: y + 10,
        margin: { left: 40, right: 40 },
        head: [["Taryfa", "Opis", "Koszt roczny", "Różnica vs obecna"]],
        body: sorted.map((t) => [
          { content: t.code, styles: { fontStyle: "bold" } },
          TARIFF_INFO[t.code].desc,
          `${t.total.toLocaleString("pl-PL")} zł`,
          t.code === currentTariff ? "—" : `${(t.total - currentTariffCost.total) > 0 ? "+" : ""}${(t.total - currentTariffCost.total).toLocaleString("pl-PL")} zł`,
        ]),
        styles: { font: "helvetica", fontSize: 9, cellPadding: 6, textColor: [40, 50, 70], lineColor: [220, 226, 235], lineWidth: 0.5 },
        headStyles: { fillColor: [15, 30, 60], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 9 },
        alternateRowStyles: { fillColor: [248, 250, 253] },
        columnStyles: {
          0: { cellWidth: "auto" },
          1: { cellWidth: "auto" },
          2: { cellWidth: 100, halign: "right", textColor: [16, 130, 80], fontStyle: "bold" },
          3: { cellWidth: 80, halign: "right" },
        },
        didDrawPage: () => {
          doc.setFontSize(7);
          doc.setTextColor(140, 150, 170);
          doc.text(
            "Raport oparty o stawki URE 2025/2026. Wartości netto.",
            40,
            H - 28
          );
          doc.text(`Strona ${doc.getNumberOfPages()}`, W - 40, H - 28, { align: "right" });
        },
      });

      // Second page - assumptions
      doc.addPage();
      doc.setFillColor(15, 30, 60);
      doc.rect(0, 0, W, 60, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("Założenia audytu", 40, 38);

      autoTable(doc, {
        startY: 90,
        margin: { left: 40, right: 40 },
        theme: "plain",
        styles: { font: "helvetica", fontSize: 10, cellPadding: 4, textColor: [40, 50, 70] },
        body: [
          ["Operator systemu dystrybucyjnego", OSD_LIST.find(o => o.code === osd)?.name || ""],
          ["Obecna taryfa", currentTariff],
          ["Zużycie roczne", `${annualKWh.toLocaleString("pl-PL")} kWh`],
          ["Moc umowna", `${power} kW`],
          ["Udział zużycia w godz. szczytu (7–13, 19–22)", `${share.peak}%`],
          ["Udział zużycia w godz. 6–22 (dzień)", `${share.day}%`],
          ["Udział zużycia w dni robocze (vs weekend)", `${share.weekend}%`],
        ],
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 220, textColor: [80, 100, 130] },
          1: { halign: "left" },
        },
      });

      doc.save(`Optymalizator_taryf_${(companyName || "raport").replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-secondary/60 text-primary">
              <FileDown className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold">Raport PDF</div>
              <div className="text-xs text-muted-foreground">
                Pobierz profesjonalny raport — porównanie taryf, rekomendacja, założenia audytu. Gotowy do wysłania zarządowi.
              </div>
            </div>
          </div>
          <input
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Nazwa Twojej firmy (pojawi się w nagłówku raportu)"
            className="mt-3 w-full max-w-md rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>
        <button
          onClick={generate}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60"
          style={{ background: "var(--gradient-brand)" }}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
          {busy ? "Generuję..." : "Pobierz PDF"}
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-muted-foreground sm:grid-cols-4">
        <Feature>✓ Porównanie taryf</Feature>
        <Feature>✓ Rekomendacja z oszczędnościami</Feature>
        <Feature>✓ Założenia audytu</Feature>
        <Feature>✓ Branding Twojej firmy</Feature>
      </div>
    </div>
  );
}

function Feature({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border border-border bg-secondary/30 px-2 py-1.5">{children}</div>;
}
