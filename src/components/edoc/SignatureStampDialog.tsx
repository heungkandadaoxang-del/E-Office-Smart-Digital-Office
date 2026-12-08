import React, { useRef, useState } from 'react';
import { X, PenTool, ShieldCheck, Upload, Type, BookmarkCheck, AlertCircle } from 'lucide-react';
import { useEOffice } from '../../context/EOfficeContext';
import { SignatureRecord } from '../../types';

interface SignatureStampDialogProps {
  open: boolean;
  onClose: () => void;
  docNumber: string;
  onSign: (sig: Omit<SignatureRecord, 'signedAt' | 'hash'>) => void;
}

export const SignatureStampDialog: React.FC<SignatureStampDialogProps> = ({
  open,
  onClose,
  docNumber,
  onSign,
}) => {
  const { currentUser, savedSignatures, t } = useEOffice();
  const [mode, setMode] = useState<'saved' | 'draw' | 'type' | 'upload'>('saved');
  const [selectedSavedId, setSelectedSavedId] = useState(savedSignatures[0]?.id || '');
  const [typedText, setTypedText] = useState(currentUser?.name || 'Dr. Khamphone Phommasone');
  const [uploadedUrl, setUploadedUrl] = useState<string>('');
  const [authCode, setAuthCode] = useState('');
  const [authError, setAuthError] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);

  if (!open) return null;

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = '#1E4FD8';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    setDrawing(true);
  };

  const onDrawMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setUploadedUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (authCode.trim().length < 4) {
      setAuthError(true);
      return;
    }
    setAuthError(false);

    let signatureImage: string | undefined;
    let signatureText: string | undefined;

    if (mode === 'saved') {
      const found = savedSignatures.find((s) => s.id === selectedSavedId) || savedSignatures[0];
      signatureImage = found?.dataUrl;
      signatureText = found?.typedText || currentUser?.name;
    } else if (mode === 'draw' && canvasRef.current) {
      signatureImage = canvasRef.current.toDataURL('image/png');
    } else if (mode === 'upload' && uploadedUrl) {
      signatureImage = uploadedUrl;
    } else {
      signatureText = typedText.trim() || currentUser?.name;
    }

    onSign({
      signerName: currentUser?.name || 'Authorized Signer',
      signerTitle: currentUser?.position || 'Executive Approver',
      signatureImage,
      signatureText,
      position: 'bottom-right',
      verifiedBy2FA: true,
    });
    setAuthCode('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-[#1E4FD8] to-indigo-600 text-white">
          <div className="flex items-center gap-2">
            <PenTool className="w-5 h-5" />
            <div>
              <h3 className="text-sm font-bold">{t.edoc.signConfirmTitle}</h3>
              <p className="text-[11px] text-blue-100 font-mono">{docNumber}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-blue-100 hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-5 space-y-4">
          {/* Mode Tabs */}
          <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl">
            {(
              [
                ['saved', BookmarkCheck, t.esign.savedList],
                ['draw', PenTool, t.esign.draw],
                ['type', Type, t.esign.type],
                ['upload', Upload, t.esign.upload],
              ] as const
            ).map(([k, Icon, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`py-2 px-2 rounded-lg text-[11px] font-semibold flex flex-col items-center gap-1 transition-all ${
                  mode === k ? 'bg-white text-[#1E4FD8] shadow-xs' : 'text-slate-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="truncate max-w-full">{label}</span>
              </button>
            ))}
          </div>

          {mode === 'saved' && (
            <div className="space-y-2">
              {savedSignatures.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSavedId(s.id)}
                  className={`w-full text-left p-3 rounded-xl border flex items-center justify-between ${
                    selectedSavedId === s.id
                      ? 'border-[#1E4FD8] bg-blue-50/50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-700">{s.name}</p>
                    <p className="font-serif italic text-lg text-[#1E4FD8] mt-0.5">
                      {s.typedText || s.name}
                    </p>
                  </div>
                  {selectedSavedId === s.id && (
                    <ShieldCheck className="w-5 h-5 text-[#1E4FD8]" />
                  )}
                </button>
              ))}
            </div>
          )}

          {mode === 'draw' && (
            <div className="space-y-2">
              <canvas
                ref={canvasRef}
                width={420}
                height={130}
                onMouseDown={startDraw}
                onMouseMove={onDrawMove}
                onMouseUp={() => setDrawing(false)}
                onMouseLeave={() => setDrawing(false)}
                className="w-full h-32 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 cursor-crosshair"
              />
              <button
                type="button"
                onClick={clearCanvas}
                className="text-xs text-slate-500 hover:text-slate-700 underline"
              >
                {t.esign.clear}
              </button>
            </div>
          )}

          {mode === 'type' && (
            <div className="space-y-2">
              <input
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <p className="font-serif italic text-2xl text-[#1E4FD8]">{typedText}</p>
              </div>
            </div>
          )}

          {mode === 'upload' && (
            <div className="space-y-2">
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleUpload}
                className="w-full text-xs text-slate-600"
              />
              {uploadedUrl && (
                <img
                  src={uploadedUrl}
                  alt="Uploaded signature"
                  className="h-20 mx-auto object-contain border border-slate-200 rounded-xl p-2"
                />
              )}
            </div>
          )}

          {/* Password / 2FA Confirmation */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-2">
            <label className="block text-xs font-bold text-amber-900">
              {t.edoc.signAuthLabel}
            </label>
            <input
              type="password"
              value={authCode}
              onChange={(e) => {
                setAuthCode(e.target.value);
                setAuthError(false);
              }}
              placeholder="123456"
              className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-amber-300 bg-white outline-none focus:border-[#1E4FD8]"
            />
            {authError && (
              <p className="text-xs text-rose-700 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {t.edoc.invalidAuthCode}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              {t.edoc.confirmSignBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
