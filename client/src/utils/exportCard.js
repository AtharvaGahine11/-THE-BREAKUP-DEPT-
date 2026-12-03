export async function exportReportCardPng(element, reportCode) {
  if (!element || !reportCode) return;
  const { default: html2canvas } = await import('html2canvas');

  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#FFF3ED',
    useCORS: true,
    logging: false,
  });

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${reportCode}-Exit-Card.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default exportReportCardPng;
