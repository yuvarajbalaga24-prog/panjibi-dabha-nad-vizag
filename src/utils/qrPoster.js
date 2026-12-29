import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { RESTAURANT_INFO } from '../data/restaurantData';

export function getMenuUrl() {
  const configured = import.meta.env.VITE_SITE_URL;
  if (configured && configured.startsWith('http')) {
    return `${configured.replace(/\/$/, '')}/menu`;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/menu`;
  }
  return 'https://newdhabacitypunjab.com/menu';
}

export async function generateMenuQrDataUrl(url = getMenuUrl()) {
  return QRCode.toDataURL(url, {
    width: 600,
    margin: 2,
    color: {
      dark: '#35251C',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'H',
  });
}

export async function downloadQrPng() {
  const url = getMenuUrl();
  const dataUrl = await generateMenuQrDataUrl(url);

  // Compose branded poster on canvas
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1150;
  const ctx = canvas.getContext('2d');

  // Cream background
  ctx.fillStyle = '#FFF8ED';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top orange banner
  ctx.fillStyle = '#F47B20';
  ctx.fillRect(0, 0, canvas.width, 190);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(RESTAURANT_INFO.name, canvas.width / 2, 85);

  ctx.font = '24px sans-serif';
  ctx.fillStyle = '#FFC247';
  ctx.fillText('Authentic Punjabi Taste, Right Here in Vizag!', canvas.width / 2, 138);

  // White card for QR
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(150, 240, 600, 640);
  ctx.strokeStyle = '#F47B20';
  ctx.lineWidth = 6;
  ctx.strokeRect(150, 240, 600, 640);

  const img = new Image();
  img.src = dataUrl;
  await new Promise((resolve) => {
    img.onload = resolve;
  });
  ctx.drawImage(img, 200, 270, 500, 500);

  ctx.fillStyle = '#35251C';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('SCAN FOR DIGITAL MENU', canvas.width / 2, 830);

  ctx.fillStyle = '#35251C';
  ctx.font = '22px sans-serif';
  ctx.fillText(RESTAURANT_INFO.shortLocation, canvas.width / 2, 955);
  ctx.fillText(`Order / Enquiries: ${RESTAURANT_INFO.phoneDisplay}`, canvas.width / 2, 995);

  ctx.fillStyle = '#A83224';
  ctx.font = '18px sans-serif';
  ctx.fillText(url, canvas.width / 2, 1055);

  const link = document.createElement('a');
  link.download = 'New-Dhaba-City-Punjab-QR-Menu.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export async function downloadQrPdf() {
  const url = getMenuUrl();
  const dataUrl = await generateMenuQrDataUrl(url);
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Cream page background
  pdf.setFillColor(255, 248, 237);
  pdf.rect(0, 0, 210, 297, 'F');

  // Header
  pdf.setFillColor(244, 123, 32);
  pdf.rect(0, 0, 210, 48, 'F');

  pdf.setTextColor(255, 255, 255);
  pdf.setFont('times', 'bold');
  pdf.setFontSize(24);
  pdf.text(RESTAURANT_INFO.name, 105, 22, { align: 'center' });

  pdf.setTextColor(255, 194, 71);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.text('Authentic Punjabi Taste, Right Here in Vizag!', 105, 34, { align: 'center' });

  // QR Box
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(244, 123, 32);
  pdf.setLineWidth(1.2);
  pdf.roundedRect(35, 65, 140, 155, 6, 6, 'FD');

  pdf.addImage(dataUrl, 'PNG', 47, 73, 116, 116);

  pdf.setTextColor(53, 37, 28);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.text('SCAN FOR DIGITAL MENU', 105, 205, { align: 'center' });

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.text(RESTAURANT_INFO.shortLocation, 105, 238, { align: 'center' });
  pdf.text(`Phone & WhatsApp: ${RESTAURANT_INFO.phoneDisplay}`, 105, 247, { align: 'center' });
  pdf.text('Dine-in  |  Drive-through  |  No-contact Delivery', 105, 256, { align: 'center' });

  pdf.setTextColor(168, 50, 36);
  pdf.setFontSize(9);
  pdf.text(url, 105, 272, { align: 'center' });

  pdf.save('New-Dhaba-City-Punjab-QR-Menu.pdf');
}
