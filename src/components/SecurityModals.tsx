import React, { useState } from 'react';
import { ShieldCheck, Clock, X, CheckCircle2, AlertTriangle, Info, KeyRound } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEOffice } from '../context/EOfficeContext';

export const SecurityModals: React.FC = () => {
  const {
    t,
    currentUser,
    show2FAModal,
    setShow2FAModal,
    showSessionModal,
    setShowSessionModal,
    updateUser,
    logout,
    toasts,
    dismissToast,
    pushToast,
  } = useEOffice();

  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');

  const handleEnable2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otpInput.trim())) {
      setOtpError(t.securityModal.invalidOtp);
      return;
    }
    if (currentUser) {
      updateUser(currentUser.id, { twoFactorEnabled: true });
    }
    setOtpError('');
    setOtpInput('');
    setShow2FAModal(false);
    pushToast(t.securityModal.enabled2FAToast, 'success');
  };

  return (
    <>
      {/* 2FA Setup Modal */}
      {show2FAModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-2fa-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1E4FD8]/10 text-[#1E4FD8] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="modal-2fa-title" className="text-base font-bold text-slate-900">
                    {t.topbar.security2FA}
                  </h2>
                  <p className="text-xs text-slate-500">{t.securityModal.totpSubtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShow2FAModal(false)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center bg-slate-50 rounded-xl p-4 border border-slate-200/70">
              <QRCodeSVG
                value={`otpauth://totp/E-Office:${currentUser?.email || 'user'}?secret=EOFFICE2026SECURE&issuer=E-Office`}
                size={136}
                bgColor="#F8FAFC"
                fgColor="#0F172A"
              />
              <p className="mt-3 text-xs text-slate-600 text-center">
                {t.securityModal.scanHint}
              </p>
              <code className="mt-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-mono text-slate-800">
                EOFF-2026-K9M4-X7Q2
              </code>
            </div>

            <form onSubmit={handleEnable2FA} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.login.enterOtp}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => {
                      setOtpInput(e.target.value.replace(/\D/g, ''));
                      setOtpError('');
                    }}
                    placeholder="123456"
                    className="w-full pl-9 pr-3 py-2 text-sm font-mono tracking-widest rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
                  />
                </div>
                {otpError && <p className="mt-1 text-xs text-red-600">{otpError}</p>}
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShow2FAModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#1E4FD8] hover:bg-[#173EB0]"
                >
                  {t.common.confirm}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Session Timeout Notice Modal */}
      {showSessionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-session-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/15 text-[#B45309] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 id="modal-session-title" className="text-base font-bold text-slate-900">
                  {t.common.sessionWarningTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {t.common.sessionWarningDesc}
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowSessionModal(false);
                  logout();
                }}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                {t.topbar.signOut}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSessionModal(false);
                  pushToast(t.securityModal.sessionExtendedToast, 'success');
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#1E4FD8] hover:bg-[#173EB0]"
              >
                {t.common.extendSession}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 bg-white border border-slate-200/90 shadow-lg rounded-xl px-4 py-3 text-sm text-slate-800"
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#22A06B] shrink-0" />}
            {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />}
            {toast.type === 'error' && <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-[#1E4FD8] shrink-0" />}
            <span className="flex-1 text-xs font-medium">{toast.title}</span>
            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  dismissToast(toast.id);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#1E4FD8]/10 hover:bg-[#1E4FD8]/20 text-[#1E4FD8] text-[11px] font-bold whitespace-nowrap"
              >
                {toast.undoLabel || t.edoc.undo}
              </button>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label={t.securityModal.dismissToast}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
};
