/* eslint-disable react-refresh/only-export-components -- PDF module, not hot-reloaded UI */
import { Document, Image, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import { fileUrl } from "../api/http";
import type { Condition, InspectionItem, Outcome, Report } from "../api/types";
import { formatDate, formatDateTime, formatMoney } from "../lib/format";

const BRAND = "#0f766e";
const conditionColor: Record<Condition, string> = { GOOD: "#15803d", FAIR: "#b45309", POOR: "#b91c1c" };
const outcomeColor: Record<Outcome, string> = {
  IMPROVED: "#15803d",
  UNCHANGED: "#475569",
  DETERIORATED: "#c2410c",
  NEW_FINDING: "#b45309",
};

const s = StyleSheet.create({
  page: { padding: 32, fontSize: 9, fontFamily: "Helvetica", color: "#0f172a" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderBottom: `2 solid ${BRAND}`, paddingBottom: 10, marginBottom: 14 },
  brand: { fontSize: 18, fontFamily: "Helvetica-Bold", color: BRAND },
  title: { fontSize: 12, fontFamily: "Helvetica-Bold" },
  muted: { color: "#64748b" },
  grid: { flexDirection: "row", gap: 12, marginBottom: 14 },
  box: { flex: 1, border: "1 solid #e2e8f0", borderRadius: 4, padding: 8 },
  label: { color: "#64748b", fontSize: 8, marginBottom: 2 },
  summary: { flexDirection: "row", gap: 8, marginBottom: 14 },
  stat: { flex: 1, backgroundColor: "#f1f5f9", borderRadius: 4, padding: 8, alignItems: "center" },
  statValue: { fontSize: 14, fontFamily: "Helvetica-Bold" },
  row: { flexDirection: "row", borderBottom: "1 solid #e2e8f0", paddingVertical: 6 },
  th: { fontFamily: "Helvetica-Bold", backgroundColor: "#f1f5f9", paddingVertical: 5 },
  cItem: { width: "20%", paddingRight: 6 },
  cSide: { width: "32%", paddingRight: 6 },
  cVerdict: { width: "16%" },
  photo: { width: 64, height: 48, objectFit: "cover", marginTop: 3, borderRadius: 2 },
  footer: { position: "absolute", bottom: 18, left: 32, right: 32, flexDirection: "row", justifyContent: "space-between", color: "#94a3b8", fontSize: 8 },
});

function Side({ item, withPhotos }: { item: InspectionItem | null; withPhotos: boolean }) {
  if (!item) return <Text style={s.muted}>Not recorded</Text>;
  const src = withPhotos ? fileUrl(item.photoUrl) : undefined;
  return (
    <View>
      <Text style={{ color: conditionColor[item.condition], fontFamily: "Helvetica-Bold" }}>{item.condition}</Text>
      <Text>{item.description}</Text>
      {item.remark && <Text style={s.muted}>{item.remark}</Text>}
      {src && <Image src={src} style={s.photo} />}
    </View>
  );
}

function ReportDocument({ report, withPhotos }: { report: Report; withPhotos: boolean }) {
  const { job, rows, summary } = report;
  return (
    <Document title={`Inspection report #${job.id}`} author="Inspecio">
      <Page size="A4" style={s.page}>
        <View style={s.header} fixed>
          <View>
            <Text style={s.brand}>Inspecio</Text>
            <Text style={s.muted}>Property inspection comparison report</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.title}>Job #{job.id} · {job.packageName}</Text>
            <Text style={s.muted}>Generated {formatDateTime(report.generatedAt)}</Text>
          </View>
        </View>

        <View style={s.grid}>
          <View style={s.box}>
            <Text style={s.label}>PROPERTY</Text>
            <Text>{job.address}</Text>
            {job.places.length > 0 && <Text style={s.muted}>Places: {job.places.join(", ")}</Text>}
          </View>
          <View style={s.box}>
            <Text style={s.label}>INSPECTOR</Text>
            <Text>{job.inspector?.fullName}</Text>
            <Text style={s.muted}>{job.inspector?.employeeNo} · {job.inspector?.email}</Text>
          </View>
          <View style={s.box}>
            <Text style={s.label}>DATES</Text>
            <Text>Move-in: {formatDate(job.initialCheckCompletedAt)}</Text>
            <Text>Move-out: {formatDate(job.finalCheckCompletedAt)}</Text>
            {job.payment && <Text style={s.muted}>Paid {formatMoney(job.payment.amount)} · {job.payment.reference}</Text>}
          </View>
        </View>

        <View style={s.summary}>
          {[
            ["Items", summary.totalItems, "#0f172a"],
            ["Improved", summary.improved, outcomeColor.IMPROVED],
            ["Unchanged", summary.unchanged, outcomeColor.UNCHANGED],
            ["Deteriorated", summary.deteriorated, outcomeColor.DETERIORATED],
            ["New findings", summary.newFindings, outcomeColor.NEW_FINDING],
          ].map(([label, value, color]) => (
            <View style={s.stat} key={label as string}>
              <Text style={[s.statValue, { color: color as string }]}>{value}</Text>
              <Text style={s.muted}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={[s.row, s.th]} fixed>
          <Text style={s.cItem}>Item</Text>
          <Text style={s.cSide}>Move-in</Text>
          <Text style={s.cSide}>Move-out</Text>
          <Text style={s.cVerdict}>Verdict</Text>
        </View>
        {rows.map((row, i) => (
          <View style={s.row} key={i} wrap={false}>
            <Text style={[s.cItem, { fontFamily: "Helvetica-Bold" }]}>{row.itemName}</Text>
            <View style={s.cSide}><Side item={row.initial} withPhotos={withPhotos} /></View>
            <View style={s.cSide}><Side item={row.last} withPhotos={withPhotos} /></View>
            <Text style={[s.cVerdict, { color: outcomeColor[row.outcome], fontFamily: "Helvetica-Bold" }]}>{row.assessmentLabel}</Text>
          </View>
        ))}

        <View style={s.footer} fixed>
          <Text>Inspecio · Job #{job.id}</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

/** Renders the report to PDF in the browser and triggers a download. Falls back to no photos if any fail to load. */
export async function downloadReportPdf(report: Report) {
  let blob: Blob;
  try {
    blob = await pdf(<ReportDocument report={report} withPhotos />).toBlob();
  } catch {
    blob = await pdf(<ReportDocument report={report} withPhotos={false} />).toBlob();
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `inspecio-report-${report.job.id}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
