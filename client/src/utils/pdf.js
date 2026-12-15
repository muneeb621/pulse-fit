import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate, formatNumber } from './format';

export function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

/**
 * Build a branded PDF report from the reports summary payload.
 */
export function downloadReportPdf(summary, user) {
  if (!summary) return;

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header band
  doc.setFillColor(7, 9, 8);
  doc.rect(0, 0, pageWidth, 42, 'F');
  doc.setTextColor(200, 247, 81);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.text('PulseFit', 14, 19);
  doc.setTextColor(241, 245, 240);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Fitness Progress Report', 14, 28);
  doc.setTextColor(147, 161, 153);
  doc.text(`Generated ${new Date().toLocaleString()}`, 14, 35);

  doc.setTextColor(20, 24, 21);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(user?.name || 'Athlete', 14, 54);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90, 100, 95);
  doc.text(
    `@${user?.username || 'member'} · Reporting period ${formatDate(summary.range?.from)} – ${formatDate(summary.range?.to)}`,
    14,
    60
  );

  const totals = summary.workoutTotals || {};
  const nutrition = summary.nutritionTotals || {};
  const progress = summary.progress || {};

  const cards = [
    ['Workouts', `${totals.sessions || 0}`],
    ['Training time', `${formatNumber(totals.minutes || 0)} min`],
    ['Volume lifted', `${formatNumber(totals.volume || 0)} kg`],
    ['Avg. session', `${totals.avgSessionMin || 0} min`],
    ['Calories in', `${formatNumber(nutrition.calories || 0)}`],
    ['Calories burned', `${formatNumber(totals.calories || 0)}`],
    ['Weight change', `${progress.change > 0 ? '+' : ''}${progress.change || 0} kg`],
    ['Body weight', progress.endWeight ? `${progress.endWeight} kg` : '—'],
  ];

  const startY = 68;
  const cardW = (pageWidth - 28 - 9) / 2;
  cards.forEach(([label, value], index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 14 + col * (cardW + 9);
    const y = startY + row * 18;
    doc.setFillColor(244, 247, 241);
    doc.roundedRect(x, y, cardW, 14, 2, 2, 'F');
    doc.setFontSize(8);
    doc.setTextColor(110, 122, 115);
    doc.text(label.toUpperCase(), x + 4, y + 5);
    doc.setFontSize(12);
    doc.setTextColor(15, 20, 17);
    doc.setFont('helvetica', 'bold');
    doc.text(String(value), x + 4, y + 11.5);
    doc.setFont('helvetica', 'normal');
  });

  const workouts = summary.workouts || [];
  autoTable(doc, {
    startY: startY + 4 * 18 + 6,
    head: [['Date', 'Workout', 'Category', 'Duration', 'Calories', 'Volume']],
    body: workouts.map((w) => [
      formatDate(w.date),
      w.title,
      w.category,
      `${w.durationMin} min`,
      `${w.caloriesBurned}`,
      `${formatNumber(w.volume)} kg`,
    ]),
    styles: { fontSize: 8.5, cellPadding: 2.6, textColor: [30, 36, 32] },
    headStyles: { fillColor: [12, 16, 14], textColor: [200, 247, 81], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 245] },
    margin: { left: 14, right: 14 },
  });

  const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 200;
  doc.setFontSize(9);
  doc.setTextColor(120, 130, 124);
  doc.text(
    'PulseFit · Generated from your logged data. Consult a professional before making health decisions.',
    14,
    Math.min(finalY, 285)
  );

  doc.save(`pulsefit-report-${summary.range?.from || 'export'}.pdf`);
}
