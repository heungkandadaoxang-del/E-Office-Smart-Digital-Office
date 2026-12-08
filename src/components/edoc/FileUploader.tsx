import React, { useRef, useState } from 'react';
import { Upload, FileText, ShieldCheck, Star, Trash2, Loader2, AlertCircle } from 'lucide-react';
import { DocumentAttachment } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';

interface FileUploaderProps {
  files: DocumentAttachment[];
  onChange: (files: DocumentAttachment[]) => void;
  readOnly?: boolean;
}

const MAX_BYTES = 20 * 1024 * 1024; // 20 MB

export const FileUploader: React.FC<FileUploaderProps> = ({ files, onChange, readOnly }) => {
  const { t } = useEOffice();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    const additions: DocumentAttachment[] = [];

    Array.from(fileList).forEach((file) => {
      if (file.size > MAX_BYTES) {
        setError(`${file.name}: ${t.edoc.fileTooLargeError}`);
        return;
      }
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const mappedType: DocumentAttachment['type'] =
        ext === 'pdf'
          ? 'pdf'
          : ext === 'docx' || ext === 'doc'
          ? 'docx'
          : ext === 'xlsx' || ext === 'xls'
          ? 'xlsx'
          : 'img';

      const sizeStr =
        file.size >= 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(file.size / 1024))} KB`;

      const existingSameName = files.filter((f) => f.name === file.name).length;
      const version = `v1.${existingSameName}`;
      const newAtt: DocumentAttachment = {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        size: sizeStr,
        type: mappedType,
        isMain: files.length === 0 && additions.length === 0,
        scanStatus: 'scanning',
        version,
        uploadedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      additions.push(newAtt);

      // Read image preview data URL if JPG/PNG
      if (mappedType === 'img') {
        const reader = new FileReader();
        reader.onload = () => {
          newAtt.dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
        };
        reader.readAsDataURL(file);
      }
    });

    if (additions.length === 0) return;
    const merged = [...files, ...additions];
    onChange(merged);

    // Simulated virus scan finishes cleanly after 900ms
    setTimeout(() => {
      onChange(
        merged.map((att) =>
          additions.some((a) => a.id === att.id) ? { ...att, scanStatus: 'clean' } : att
        )
      );
    }, 900);
  };

  const handleSetMain = (id: string) => {
    onChange(files.map((f) => ({ ...f, isMain: f.id === id })));
  };

  const handleRemove = (id: string) => {
    const next = files.filter((f) => f.id !== id);
    if (next.length > 0 && !next.some((f) => f.isMain)) {
      next[0] = { ...next[0], isMain: true };
    }
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {!readOnly && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            processFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer border-2 border-dashed rounded-2xl p-5 text-center transition-colors ${
            dragging
              ? 'border-[#1E4FD8] bg-blue-50/70'
              : 'border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-blue-50/30'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
            className="hidden"
            onChange={(e) => processFiles(e.target.files)}
          />
          <Upload className="w-7 h-7 text-[#1E4FD8] mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700">{t.create.uploadHint}</p>
          <p className="text-xs text-slate-500 mt-1">{t.edoc.uploadLimitHint}</p>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((att) => (
            <div
              key={att.id}
              className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 bg-white"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1E4FD8] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-xs font-semibold text-slate-800 truncate max-w-[200px] sm:max-w-xs">
                      {att.name}
                    </p>
                    {att.isMain && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-[#1E4FD8]">
                        {t.edoc.mainDocumentBadge}
                      </span>
                    )}
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-mono">
                      {att.version || 'v1.0'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                    <span>{att.size}</span>
                    {att.scanStatus === 'scanning' ? (
                      <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        {t.edoc.virusScanningChip}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <ShieldCheck className="w-3 h-3" />
                        {t.edoc.virusCleanChip}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {!readOnly && (
                <div className="flex items-center gap-1.5">
                  {!att.isMain && (
                    <button
                      type="button"
                      onClick={() => handleSetMain(att.id)}
                      className="px-2 py-1 rounded-lg border border-slate-200 hover:bg-blue-50 text-[11px] font-medium text-slate-600 hover:text-[#1E4FD8] flex items-center gap-1"
                    >
                      <Star className="w-3 h-3" />
                      {t.edoc.setAsMainDoc}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(att.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    title={t.common.delete}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
