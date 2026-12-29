import { useEffect, useState } from 'react';
import { X, Download, Printer, FileText, QrCode } from 'lucide-react';
import {
  generateMenuQrDataUrl,
  downloadQrPng,
  downloadQrPdf,
  getMenuUrl,
} from '../utils/qrPoster';
import { RESTAURANT_INFO } from '../data/restaurantData';

export default function QrMenuModal({ open, onClose }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const menuUrl = getMenuUrl();

  useEffect(() => {
    if (!open) return;
    generateMenuQrDataUrl(menuUrl).then(setQrDataUrl);
  }, [open, menuUrl]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-lg rounded-3xl bg-brand-cream p-6 shadow-2xl border border-brand-gold/40">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-white p-1.5 text-brand-brown hover:bg-amber-100"
          aria-label="Close QR Modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange/15 px-3 py-1 text-xs font-bold text-brand-orange">
            <QrCode className="h-3.5 w-3.5" />
            Printable QR Menu Poster
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-brand-brown">
            {RESTAURANT_INFO.name}
          </h3>
          <p className="telugu-text text-xs font-semibold text-brand-red">
            {RESTAURANT_INFO.teluguName}
          </p>
        </div>

        <div className="mt-5 flex flex-col items-center rounded-2xl bg-white p-6 shadow-warm border border-amber-900/10 print:shadow-none">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Digital Menu QR Code" className="h-56 w-56" />
          ) : (
            <div className="h-56 w-56 animate-pulse rounded-xl bg-amber-100" />
          )}
          <p className="mt-3 text-sm font-bold tracking-wide text-brand-brown">
            SCAN FOR DIGITAL MENU
          </p>
          <p className="mt-1 text-xs text-brand-brown/60 break-all text-center">{menuUrl}</p>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 print:hidden">
          <button onClick={downloadQrPng} className="btn-primary py-2.5 px-4 text-xs">
            <Download className="h-4 w-4" />
            Download PNG
          </button>
          <button onClick={downloadQrPdf} className="btn-secondary py-2.5 px-4 text-xs">
            <FileText className="h-4 w-4" />
            Download PDF
          </button>
          <button
            onClick={() => window.print()}
            className="btn-outline py-2.5 px-4 text-xs"
          >
            <Printer className="h-4 w-4" />
            Print Poster
          </button>
        </div>
      </div>
    </div>
  );
}
