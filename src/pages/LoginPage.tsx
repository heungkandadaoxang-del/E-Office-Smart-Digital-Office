import React, { useState } from 'react';
import {
  FileCheck2,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  KeyRound,
  ArrowRight,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { UserRole } from '../types';
import { ASSETS, roleLabels, roleDescriptions, useTranslation } from '../i18n';
import { LanguageToggle } from '../components/LanguageToggle';

const DEMO_ROLE_EMAILS: Record<UserRole, string> = {
  creator: 'somsack.v@eoffice.gov.la',
  reviewer: 'somphone.p@eoffice.gov.la',
  approver: 'khamphone.p@eoffice.gov.la',
  director: 'bounmy.c@eoffice.gov.la',
  registrar: 'noy.k@eoffice.gov.la',
  legal_finance: 'vilayphone.k@eoffice.gov.la',
  auditor: 'chansouk.s@eoffice.gov.la',
  admin: 'anousone.s@eoffice.gov.la',
};

const ROLE_ACCENTS: Record<UserRole, string> = {
  creator: 'border-[#1E4FD8]/25 hover:border-[#1E4FD8] text-[#1E4FD8] bg-[#1E4FD8]/[0.04]',
  reviewer: 'border-sky-200 hover:border-sky-500 text-sky-700 bg-sky-50/60',
  approver: 'border-[#22A06B]/25 hover:border-[#22A06B] text-[#15803D] bg-[#22A06B]/[0.05]',
  director: 'border-indigo-200 hover:border-indigo-500 text-indigo-700 bg-indigo-50/60',
  registrar: 'border-[#F59E0B]/30 hover:border-[#F59E0B] text-[#B45309] bg-[#F59E0B]/[0.06]',
  legal_finance: 'border-teal-200 hover:border-teal-500 text-teal-700 bg-teal-50/60',
  auditor: 'border-slate-300 hover:border-slate-500 text-slate-700 bg-slate-50',
  admin: 'border-[#6D5BD0]/25 hover:border-[#6D5BD0] text-[#6D5BD0] bg-[#6D5BD0]/[0.05]',
};

export const LoginPage: React.FC = () => {
  const { loginAsRole } = useEOffice();
  const { language, t } = useTranslation();

  const [selectedRole, setSelectedRole] = useState<UserRole>('approver');
  const [email, setEmail] = useState(DEMO_ROLE_EMAILS.approver);
  const [password, setPassword] = useState('EOffice@2026');
  const [enable2FA, setEnable2FA] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('123456');
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(DEMO_ROLE_EMAILS[role]);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(t.login.errEmailPassword);
      return;
    }
    if (enable2FA && !otpStep) {
      setOtpStep(true);
      setError('');
      return;
    }
    if (otpStep && otp.trim().length !== 6) {
      setError(t.login.errOtp6Digits);
      return;
    }
    loginAsRole(selectedRole, email.trim());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EEF4FF] via-[#F6F9FF] to-[#EAF1FF] flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1E4FD8] text-white flex items-center justify-center shadow-sm">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 leading-tight">{t.appName}</p>
            <p className="text-[11px] text-slate-500 leading-tight">{t.appSubtitle}</p>
          </div>
        </div>

        <LanguageToggle size="md" />
      </header>

      {/* Main Split Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Institutional Brand Showcase */}
        <section className="lg:col-span-6 space-y-6">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#1E4FD8] via-[#1B45BE] to-[#173694] text-white p-8 sm:p-10 shadow-xl">
            {!heroImgError && (
              <img
                src={ASSETS.loginHero}
                alt={t.appName}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
              />
            )}
            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-xs text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>{t.appName} · {t.appSubtitle}</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                  {t.login.welcomeTitle}
                </h1>
                <p className="text-sm sm:text-base text-blue-100 leading-relaxed max-w-xl">
                  {t.login.welcomeDesc}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-3.5">
                  <p className="text-lg sm:text-xl font-bold tabular-nums">99.98%</p>
                  <p className="text-[11px] text-blue-100 mt-0.5">{t.login.statUptime}</p>
                </div>
                <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-3.5">
                  <p className="text-lg sm:text-xl font-bold font-mono">SHA-256</p>
                  <p className="text-[11px] text-blue-100 mt-0.5">{t.login.statSeal}</p>
                </div>
                <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-3.5">
                  <p className="text-lg sm:text-xl font-bold">{t.login.statLangValue}</p>
                  <p className="text-[11px] text-blue-100 mt-0.5">{t.login.statLangLabel}</p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 px-1">{t.login.copyright}</p>
        </section>

        {/* Right Sign-in Card */}
        <section className="lg:col-span-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{t.login.signIn}</h2>
              <p className="text-xs text-slate-500 mt-1">{t.login.demoRoleHint}</p>
            </div>

            {/* Demo Role Quick Selector */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#1E4FD8]" />
                <span>{t.login.demoRoleTitle}</span>
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {(['creator', 'approver', 'registrar', 'admin'] as UserRole[]).map((role) => {
                  const active = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleSelectRole(role)}
                      className={`text-left p-3 rounded-2xl border transition-all ${
                        active
                          ? 'border-[#1E4FD8] bg-[#1E4FD8]/[0.07] ring-2 ring-[#1E4FD8]/20'
                          : ROLE_ACCENTS[role]
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {roleLabels[role][language]}
                        </span>
                        {active && <CheckCircle2 className="w-3.5 h-3.5 text-[#1E4FD8] shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-snug">
                        {roleDescriptions[role][language]}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['reviewer', 'director', 'legal_finance', 'auditor'] as UserRole[]).map((role) => {
                  const active = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleSelectRole(role)}
                      className={`px-2.5 py-2 rounded-xl border text-[11px] font-semibold text-center truncate transition-all ${
                        active
                          ? 'border-[#1E4FD8] bg-[#1E4FD8] text-white'
                          : ROLE_ACCENTS[role]
                      }`}
                    >
                      {roleLabels[role][language]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {!otpStep ? (
                <>
                  <div>
                    <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.login.email}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:ring-2 focus:ring-[#1E4FD8]/15 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="login-pass" className="text-xs font-semibold text-slate-700">
                        {t.login.password}
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(email);
                          setResetSent(false);
                          setForgotOpen(true);
                        }}
                        className="text-xs font-semibold text-[#1E4FD8] hover:underline"
                      >
                        {t.login.forgotPassword}
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="login-pass"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:ring-2 focus:ring-[#1E4FD8]/15 focus:outline-none"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={enable2FA}
                      onChange={(e) => setEnable2FA(e.target.checked)}
                      className="rounded border-slate-300 text-[#1E4FD8]"
                    />
                    <span>{t.login.preview2FA}</span>
                  </label>
                </>
              ) : (
                <div className="p-4 rounded-2xl bg-[#EEF4FF] border border-[#1E4FD8]/20 space-y-3">
                  <div className="flex items-center gap-2 text-[#1E4FD8]">
                    <KeyRound className="w-4 h-4" />
                    <p className="text-xs font-bold">{t.login.verify2FA}</p>
                  </div>
                  <p className="text-xs text-slate-600">
                    {t.login.authActiveFor} <span className="font-mono font-semibold">{email}</span>
                  </p>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder={t.login.enterOtp}
                    className="w-full px-4 py-2.5 text-center font-mono text-lg tracking-[0.4em] rounded-xl border border-slate-200 bg-white focus:border-[#1E4FD8] focus:outline-none"
                  />
                </div>
              )}

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <div className="flex items-center gap-2.5">
                {otpStep && (
                  <button
                    type="button"
                    onClick={() => setOtpStep(false)}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.login.cancel}
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <span>{otpStep ? t.login.verifyBtn : t.login.signIn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            <p className="text-[11px] text-center text-slate-400 pt-1">{t.login.demoFooter}</p>
          </div>
        </section>
      </main>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">{t.login.resetModalTitle}</h3>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {resetSent ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#22A06B]/10 border border-[#22A06B]/25 text-xs text-[#15803D] font-medium flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t.login.resetSent}</span>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold"
                  >
                    {t.common.close}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (resetEmail.trim()) setResetSent(true);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.login.email}
                  </label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                  >
                    {t.login.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold"
                  >
                    {t.login.sendResetLink}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
