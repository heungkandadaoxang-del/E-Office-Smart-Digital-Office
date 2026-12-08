import React, { useRef, useState, useEffect } from 'react';
import { PenTool, Upload, Type, Eraser, Check } from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';

interface SignaturePadProps {
  onSave: (payload: {
    name: string;
    mode: 'draw' | 'upload' | 'type';
    dataUrl?: string;
    typedText?: string;
    fontStyle?: string;
  }) => void;
  defaultSignerName?: string;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({ onSave, defaultSignerName = '' }) => {
  const { t } = useEOffice();

  const fontStyles = [
    { id: 'serif', label: t.esign.fontSerif, cls: 'font-serif italic text-3xl tracking-wide' },
    { id: 'mono', label: t.esign.fontScript, cls: 'font-serif font-semibold italic text-2xl tracking-wider' },
    { id: 'clean', label: t.esign.fontClean, cls: 'font-sans font-bold tracking-tight text-2xl' },
  ];

  const [mode, setMode] = useState<'draw' | 'upload' | 'type'>('draw');
  const [sigName, setSigName] = useState('');
  const [penColor, setPenColor] = useState('#1E4FD8');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string>('');
  const [typedText, setTypedText] = useState(defaultSignerName || 'Dr. Khamphone Phommasone');
  const [fontStyle, setFontStyle] = useState(fontStyles[0].cls);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    if (mode === 'draw' && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = penColor;
      }
    }
  }, [mode, penColor]);

  const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e && e.touches.length > 0) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }
    const me = e as React.MouseEvent;
    return {
      x: (me.clientX - rect.left) * scaleX,
      y: (me.clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    isDrawingRef.current = true;
    const { x, y } = getCoords(e);
    ctx.strokeStyle = penColor;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const moveDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDrawn(true);
  };

  const endDraw = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasDrawn(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (mode === 'draw') {
      if (!canvasRef.current || !hasDrawn) return;
      onSave({
        name: sigName.trim() || t.esign.draw,
        mode: 'draw',
        dataUrl: canvasRef.current.toDataURL('image/png'),
      });
      clearCanvas();
    } else if (mode === 'upload') {
      if (!uploadedUrl) return;
      onSave({
        name: sigName.trim() || t.esign.upload,
        mode: 'upload',
        dataUrl: uploadedUrl,
      });
      setUploadedUrl('');
    } else {
      if (!typedText.trim()) return;
      onSave({
        name: sigName.trim() || t.esign.type,
        mode: 'type',
        typedText: typedText.trim(),
        fontStyle,
      });
    }
    setSigName('');
  };

  const canSave =
    (mode === 'draw' && hasDrawn) ||
    (mode === 'upload' && Boolean(uploadedUrl)) ||
    (mode === 'type' && typedText.trim().length > 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('draw')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'draw' ? 'bg-white text-[#1E4FD8] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>{t.esign.draw}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'upload' ? 'bg-white text-[#1E4FD8] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.esign.upload}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('type')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'type' ? 'bg-white text-[#1E4FD8] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>{t.esign.type}</span>
          </button>
        </div>

        <input
          type="text"
          value={sigName}
          onChange={(e) => setSigName(e.target.value)}
          placeholder={t.esign.sigLabelPlaceholder}
          aria-label={t.esign.sigLabelPlaceholder}
          className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:border-[#1E4FD8] focus:outline-none w-48"
        />
      </div>

      {mode === 'draw' && (
        <div className="space-y-2.5">
          <div className="relative rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 overflow-hidden">
            <canvas
              ref={canvasRef}
              width={640}
              height={200}
              onMouseDown={startDraw}
              onMouseMove={moveDraw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={moveDraw}
              onTouchEnd={endDraw}
              className="w-full h-44 cursor-crosshair touch-none block"
            />
            {!hasDrawn && (
              <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400">
                {t.esign.signCanvasHint}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {['#1E4FD8', '#0F172A', '#1E3A8A'].map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setPenColor(color)}
                  aria-label={color}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    penColor === color ? 'border-slate-900 scale-110' : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={clearCanvas}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>{t.esign.clear}</span>
            </button>
          </div>
        </div>
      )}

      {mode === 'upload' && (
        <label className="flex flex-col items-center justify-center h-44 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 hover:bg-slate-50 cursor-pointer transition-colors p-4">
          {uploadedUrl ? (
            <img
              src={uploadedUrl}
              alt={t.esign.upload}
              className="max-h-32 object-contain"
            />
          ) : (
            <>
              <Upload className="w-7 h-7 text-slate-400 mb-2" />
              <span className="text-xs font-medium text-slate-700">
                {t.esign.uploadImgHint}
              </span>
              <span className="text-[11px] text-slate-400 mt-1">{t.esign.uploadImgSub}</span>
            </>
          )}
          <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
        </label>
      )}

      {mode === 'type' && (
        <div className="space-y-3">
          <input
            type="text"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            placeholder={t.esign.typeNamePlaceholder}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {fontStyles.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setFontStyle(st.cls)}
                className={`p-3 rounded-xl border text-center transition-colors ${
                  fontStyle === st.cls
                    ? 'border-[#1E4FD8] bg-[#1E4FD8]/[0.04]'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className={`block text-[#1E4FD8] truncate ${st.cls}`}>{typedText || t.esign.type}</span>
                <span className="block text-[11px] text-slate-400 mt-1">{st.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={!canSave}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#1E4FD8] hover:bg-[#173EB0] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Check className="w-4 h-4" />
          <span>{t.esign.saveSignature}</span>
        </button>
      </div>
    </div>
  );
};
