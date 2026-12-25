import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import { ArrowLeft, ArrowRight, Loader2, ShieldAlert } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { CATEGORY_LABELS, PLAN_LABELS, validateAuthForm } from '../config/entitlements';
import { loadUserAndTenant, provisionUserAndTenant } from '../services/tenantService';
import { BrandLogo } from './BrandLogo';
import { BUSINESS_SEGMENTS, SEGMENT_CONFIG } from '../config/segments';
import type {
  BillingCycle,
  BusinessSegment,
  CustomerCategory,
  PlanTier,
  TenantWorkspace,
  UserProfile,
} from '../types/domain';

interface AuthViewProps {
  initialMode: 'login' | 'register';
  defaultCategory?: CustomerCategory;
  defaultPlan?: PlanTier;
  defaultCycle?: BillingCycle;
  onBack: () => void;
  onAuthenticated: (payload: { profile: UserProfile; tenant: TenantWorkspace }) => void;
  onLaunchDemo: (segment: BusinessSegment, plan?: PlanTier) => void;
}

export function AuthView({
  initialMode,
  defaultCategory = 'kucuk_isletme',
  defaultPlan = 'buyume',
  defaultCycle = 'yillik',
  onBack,
  onAuthenticated,
  onLaunchDemo,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [category, setCategory] = useState<CustomerCategory>(defaultCategory);
  const [plan, setPlan] = useState<PlanTier>(defaultPlan);
  const [cycle, setCycle] = useState<BillingCycle>(defaultCycle);
  const [errors, setErrors] = useState<{ email?: string; password?: string; companyName?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setInfoNotice(null);

    const validation = validateAuthForm({ mode, email, password, companyName });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setLoading(true);
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        try {
          await sendEmailVerification(cred.user);
          setInfoNotice(
            'Doğrulama e-postası gönderildi. E-postanızı onayladığınızda verileriniz kalıcı olarak Firestore hesabınıza yazılacaktır.'
          );
        } catch {
          // Ignore verification email rate-limit errors in dev preview
        }
        const provisioned = await provisionUserAndTenant({
          uid: cred.user.uid,
          email: cred.user.email || email.trim(),
          displayName: companyName.trim(),
          companyName: companyName.trim(),
          category,
          plan,
          billingCycle: cycle,
        });
        onAuthenticated(provisioned);
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        const existing = await loadUserAndTenant(cred.user.uid);
        if (existing) {
          onAuthenticated(existing);
        } else {
          const fallbackProvision = await provisionUserAndTenant({
            uid: cred.user.uid,
            email: cred.user.email || email.trim(),
            displayName: cred.user.displayName || email.split('@')[0],
            companyName: companyName.trim() || `${email.split('@')[0]} İşletmesi`,
            category,
            plan,
            billingCycle: cycle,
          });
          onAuthenticated(fallbackProvision);
        }
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setServerError(
          'Firebase Konsolu → Authentication → Sign-in method bölümünden "Email/Password" sağlayıcısını etkinleştirin. Dilerseniz aşağıdaki "Google ile Devam Et" veya tek tıkla "Demo ile Dene" butonlarını hemen kullanabilirsiniz.'
        );
      } else if (code === 'auth/email-already-in-use') {
        setServerError('Bu e-posta adresi zaten kayıtlı. Giriş Yap sekmesini deneyin.');
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setServerError('E-posta veya şifre hatalı.');
      } else {
        setServerError(
          err instanceof Error ? err.message : 'Kimlik doğrulama sırasında bir hata oluştu.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setServerError(null);
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const existing = await loadUserAndTenant(cred.user.uid);
      if (existing) {
        onAuthenticated(existing);
      } else {
        const provisioned = await provisionUserAndTenant({
          uid: cred.user.uid,
          email: cred.user.email || 'kullanici@ornek.com',
          displayName: cred.user.displayName || 'İşletme Yöneticisi',
          companyName: companyName.trim() || `${cred.user.displayName || 'CC'} Operasyon`,
          category,
          plan,
          billingCycle: cycle,
        });
        onAuthenticated(provisioned);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setServerError('Google giriş penceresi kapatıldı.');
      } else {
        setServerError(
          err instanceof Error ? err.message : 'Google ile giriş tamamlanamadı.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="px-6 h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between max-w-6xl w-full mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ana Sayfa</span>
        </button>
        <BrandLogo />
        <span className="w-20" aria-hidden="true" />
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Email/Password + Category & Plan Form */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrors({});
                setServerError(null);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrors({});
                setServerError(null);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Kayıt Ol
            </button>
          </div>

          <h1 className="mt-6 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {mode === 'login'
              ? 'CC Akıllı Stok Hesabınıza Giriş Yapın'
              : 'İşletme Kategorinizi Seçip Hemen Başlayın'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {mode === 'login'
              ? 'E-posta ve şifrenizle veya Google hesabınızla devam edin.'
              : 'Kayıt sırasında seçtiğiniz kategori ve pakete göre paneliniz otomatik kurulur.'}
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3.5 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {infoNotice && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/30 p-3.5 text-xs text-teal-800 dark:text-teal-200"
            >
              {infoNotice}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-company" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  İşletme / Mağaza Adı
                </label>
                <input
                  id="auth-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Örn. Anadolu Gıda A.Ş."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8F9FB] dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
                />
                {errors.companyName && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.companyName}</p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                E-posta Adresi
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operasyon@sirketiniz.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8F9FB] dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Şifre
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="En az 6 karakter"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8F9FB] dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password}</p>
              )}
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label htmlFor="auth-category" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Müşteri Kategorisi
                  </label>
                  <select
                    id="auth-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CustomerCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8F9FB] dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
                  >
                    {(Object.keys(CATEGORY_LABELS) as CustomerCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="auth-plan" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Paket Seçimi
                  </label>
                  <select
                    id="auth-plan"
                    value={plan}
                    onChange={(e) => setPlan(e.target.value as PlanTier)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8F9FB] dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
                  >
                    {(Object.keys(PLAN_LABELS) as PlanTier[]).map((p) => (
                      <option key={p} value={p}>
                        {PLAN_LABELS[p]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                  <span>Faturalama:</span>
                  <button
                    type="button"
                    onClick={() => setCycle('aylik')}
                    className={`px-3 py-1 rounded-lg cursor-pointer ${
                      cycle === 'aylik'
                        ? 'bg-[#165DFF] text-white font-semibold'
                        : 'bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    Aylık
                  </button>
                  <button
                    type="button"
                    onClick={() => setCycle('yillik')}
                    className={`px-3 py-1 rounded-lg cursor-pointer ${
                      cycle === 'yillik'
                        ? 'bg-[#165DFF] text-white font-semibold'
                        : 'bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    Yıllık (%20 İndirim)
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#165DFF] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{mode === 'login' ? 'Giriş Yap' : 'Hesap Oluştur ve Panele Geç'}</span>
            </button>
          </form>

          <div className="mt-4">
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <span>Google ile Devam Et</span>
            </button>
          </div>
        </div>

        {/* Right: Single-Click Demo Accounts per Category */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Tek Tıkla Demo ile Dene
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Kayıt olmadan her müşteri kategorisinin kendi özel menüsünü, paket yetkilerini ve karar kutusu akışını inceleyin.
          </p>

          <div className="mt-5 space-y-2.5">
            {BUSINESS_SEGMENTS.map((segmentId) => {
              const cfg = SEGMENT_CONFIG[segmentId];
              return (
                <button
                  key={segmentId}
                  type="button"
                  onClick={() => onLaunchDemo(segmentId, 'buyume')}
                  className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/60 hover:border-[#165DFF] dark:hover:border-blue-500 p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {cfg.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {cfg.demoCompanyName} · {cfg.demoSubtitle}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#165DFF] dark:text-blue-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
