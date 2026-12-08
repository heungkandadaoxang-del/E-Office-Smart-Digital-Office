import React, { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, Download } from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';

interface QRGeneratorProps {
  value: string;
  docNumber: string;
  size?: number;
  showActions?: boolean;
}

export const QRGenerator: React.FC<QRGeneratorProps> = ({
  value,
  docNumber,
  size = 132,
  showActions = true,
}) => {
  const { t, pushToast } = useEOffice();
  const [copied, setCopied] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const handleCopy = () => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(true);
    pushToast(`${t.common.copied}: ${value}`, 'info');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const svg = wrapperRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${docNumber.replace('/', '_')}_QR.svg`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`${t.toasts.downloadedQr} ${docNumber}`, 'success');
  };

  return (
    <div className="flex flex-col items-center">
      <div
        ref={wrapperRef}
        className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs inline-flex items-center justify-center"
      >
        <QRCodeSVG
          value={value}
          size={size}
          level="M"
          bgColor="#FFFFFF"
          fgColor="#0F172A"
          includeMargin={false}
        />
      </div>
      <p className="mt-2.5 text-xs font-mono text-slate-600 tabular-nums">{value}</p>
      {showActions && (
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#22A06B]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? t.common.copied : t.common.copy}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E4FD8] text-white text-xs font-medium hover:bg-[#173EB0] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>SVG</span>
          </button>
        </div>
      )}
    </div>
  );
};
