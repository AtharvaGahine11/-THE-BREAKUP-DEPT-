import { DEPARTMENT_LIST, formatReportDate, formatStampText } from './format';

export async function exportReportPdf(report) {
  if (!report) return;
  const { jsPDF } = await import('jspdf');

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 52;

  // Header bar
  doc.setFillColor(56, 13, 28);
  doc.rect(0, 0, pageWidth, 108, 'F');

  doc.setTextColor(232, 139, 165);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('THE BREAKUP DEPARTMENT - OFFICIAL RELATIONSHIP EXIT REPORT', margin, 36);

  doc.setTextColor(255, 243, 237);
  doc.setFontSize(22);
  doc.text(`${report.reportCode}  |  ${report.classification?.label || ''}`, margin, 66);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `${report.displayName || 'Anonymous Employee'}  •  Filed ${formatReportDate(report.createdAt)}  •  Status: ${formatStampText(report.verdict?.code)}`,
    margin,
    88
  );

  y = 136;

  // Overall score & verdict
  doc.setTextColor(23, 17, 22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`Overall Standing: ${report.scores?.overall ?? 0} / 100`, margin, y);

  y += 20;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  const verdictLines = doc.splitTextToSize(
    `Final HR Verdict: ${report.verdict?.text || ''}`,
    contentWidth
  );
  doc.text(verdictLines, margin, y);
  y += verdictLines.length * 16 + 16;

  // Department Scores & Comments
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(101, 21, 44);
  doc.text('Department Breakdown', margin, y);
  y += 18;

  DEPARTMENT_LIST.forEach((dept) => {
    const score = report.scores?.[dept.key] ?? 0;
    const comment = report.comments?.[dept.key] || '';

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(23, 17, 22);
    doc.text(`${dept.label}: ${score} / 100`, margin, y);
    y += 14;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(65, 50, 58);
    const lines = doc.splitTextToSize(comment, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 13 + 10;
  });

  // Observations
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(101, 21, 44);
  doc.text('HR Observations', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(23, 17, 22);
  (report.observations?.positives || []).forEach((item) => {
    const lines = doc.splitTextToSize(`+ ${item}`, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 13 + 4;
  });
  (report.observations?.reflections || []).forEach((item) => {
    const lines = doc.splitTextToSize(`• ${item}`, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 13 + 4;
  });

  // Footer disclaimer
  const footerY = doc.internal.pageSize.getHeight() - 36;
  doc.setFontSize(8.5);
  doc.setTextColor(100, 88, 94);
  const disclaimer =
    report.disclaimer ||
    'The Breakup Department is an entertainment experience. It is not a psychological assessment, diagnosis, or relationship advice.';
  doc.text(doc.splitTextToSize(disclaimer, contentWidth), margin, footerY);

  doc.save(`${report.reportCode}-Exit-Report.pdf`);
}

export default exportReportPdf;
