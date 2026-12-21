'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Cairo } from 'next/font/google'
import DashboardPreview from '@/src/components/auth/DashboardPreview'
import { Loader2, Mail, Lock, ArrowRight, Eye, EyeOff, Crown, Send, CheckCircle, AlertCircle } from 'lucide-react'

type Lang = 'en' | 'fr' | 'ar'

const cairo = Cairo({ subsets: ['arabic', 'latin'], weight: ['600', '700', '800'] })

const BRAND_BG = 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)'
const BRAND_MASK = 'radial-gradient(ellipse at 30% 20%, #000 20%, transparent 70%)'
const INPUT = 'w-full rounded-xl border border-slate-200 bg-slate-50/60 hover:border-slate-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 text-slate-900 text-[15px] placeholder-slate-400 py-3 transition'

const T: Record<Lang, Record<string, string>> = {
  en: {
    tagline: 'The smart operating system for restaurants & cafés',
    demoTitle: 'Try a live demo',
    demoSub: 'One click · No signup needed',
    adminTitle: 'Sign in to your account',
    adminSub: 'Welcome back',
    email: 'Email address', emailPh: 'you@restaurant.com',
    password: 'Password', passwordPh: '••••••••',
    submit: 'Sign in', submitting: 'Signing in…',
    forgotPassword: 'Forgot password?',
    forgotTitle: 'Sign in without a password',
    forgotSub: 'Enter your email — if an account exists, we\'ll send you a sign-in link.',
    forgotSend: 'Send link', forgotSending: 'Sending…',
    forgotDone: '✅ If an account exists, a sign-in link is on its way — check your inbox.',
    noAccount: "No account yet?", signup: 'Sign up free',
    back: '← Back',
    copyright: 'Business OS · Food & Hospitality',
    errInvalid: 'Incorrect email or password. Forgot your password?',
    errNetwork: 'Network error — please try again',
    errGoogleOnly: 'This account uses Google sign-in. Contact support.',
    demoErrUnavailable: 'Demo not available — try again in a moment',
    demoErrPin: 'PIN error — please try again',
    demoErrNetwork: 'Network error',
    hint: 'Tip: use the magic link (forgot password) to sign in without a password',
  },
  fr: {
    tagline: 'Le système intelligent pour restaurants et cafés',
    demoTitle: 'Essayer la démo en direct',
    demoSub: 'Un clic · Sans inscription',
    adminTitle: 'Connexion à votre compte',
    adminSub: 'Bienvenue',
    email: 'Adresse email', emailPh: 'vous@restaurant.com',
    password: 'Mot de passe', passwordPh: '••••••••',
    submit: 'Se connecter', submitting: 'Connexion…',
    forgotPassword: 'Mot de passe oublié ?',
    forgotTitle: 'Se connecter sans mot de passe',
    forgotSub: 'Entrez votre email — si un compte existe, nous vous enverrons un lien de connexion.',
    forgotSend: 'Envoyer le lien', forgotSending: 'Envoi…',
    forgotDone: '✅ Si un compte existe, un lien de connexion arrive — vérifiez votre boîte mail.',
    noAccount: 'Pas encore de compte ?', signup: 'Inscription gratuite',
    back: '← Retour',
    copyright: 'Business OS · Food & Hospitality',
    errInvalid: 'Email ou mot de passe incorrect. Mot de passe oublié ?',
    errNetwork: 'Erreur réseau — réessayez',
    errGoogleOnly: 'Ce compte utilise Google. Contactez le support.',
    demoErrUnavailable: 'Démo non disponible — réessayez',
    demoErrPin: 'Erreur PIN — réessayez',
    demoErrNetwork: 'Erreur réseau',
    hint: 'Astuce : utilisez le lien magique (mot de passe oublié) pour vous connecter sans mot de passe',
  },
  ar: {
    tagline: 'النظام الذكي لتشغيل المطاعم والمقاهي',
    demoTitle: 'جرّب الديمو مباشرة',
    demoSub: 'نقرة واحدة · بدون تسجيل',
    adminTitle: 'تسجيل الدخول إلى حسابك',
    adminSub: 'أهلاً بك',
    email: 'البريد الإلكتروني', emailPh: 'you@restaurant.com',
    password: 'كلمة المرور', passwordPh: '••••••••',
    submit: 'دخول', submitting: 'جاري الدخول…',
    forgotPassword: 'نسيت كلمة المرور؟',
    forgotTitle: 'تسجيل الدخول بدون كلمة مرور',
    forgotSub: 'أدخل بريدك — إذا كان لديك حساب، سنرسل لك رابط تسجيل الدخول.',
    forgotSend: 'إرسال الرابط', forgotSending: 'جاري الإرسال…',
    forgotDone: '✅ إذا كان لديك حساب، رابط تسجيل الدخول في الطريق — تحقق من بريدك.',
    noAccount: 'ليس لديك حساب؟', signup: 'ابدأ مجاناً',
    back: 'رجوع ←',
    copyright: 'Business OS · Food & Hospitality',
    errInvalid: 'البريد أو كلمة المرور غير صحيحة. هل نسيت كلمة المرور؟',
    errNetwork: 'خطأ في الشبكة — حاول مجدداً',
    errGoogleOnly: 'هذا الحساب مرتبط بـ Google. تواصل مع الدعم.',
    demoErrUnavailable: 'الديمو غير متاح — حاول لاحقاً',
    demoErrPin: 'خطأ في PIN — حاول مجدداً',
    demoErrNetwork: 'خطأ في الشبكة',
    hint: 'تلميح: استخدم رابط الدخول السريع (نسيت كلمة المرور) للدخول بدون كلمة مرور',
  },
}

const DEMO_CAFE = { subdomain: 'welcome', email: 'plage@demo.com', password: 'demo1234' }

const DEMO_ROLES = [
  { role: 'BOSS', icon: Crown, color: 'amber', label: { en: 'Admin', fr: 'Gérant', ar: 'المدير' }, sub: { en: 'Full dashboard', fr: 'Tableau de bord', ar: 'لوحة التحكم' }, pin: null, dest: '/admin/dashboard' },
] as const

const ICON_BG: Record<string, string> = {
  amber: 'bg-amber-500',
}
const LANGS: { code: Lang; flag: string }[] = [
  { code: 'fr', flag: '🇫🇷' },
  { code: 'en', flag: '🇬🇧' },
  { code: 'ar', flag: '🇲🇦' },
]

export default function LoginPage() {
  const router        = useRouter()

  const [lang, setLang]         = useState<Lang>('fr')
  const [langPicked, setLangPicked] = useState(false)
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [error, setError]       = useState('')
  const [showHint, setShowHint] = useState(false)   // show magic-link hint after wrong password
  const [loading, setLoading]   = useState(false)
  const [demoLoading, setDemoLoading] = useState<string | null>(null)
  const [demoError,   setDemoError]   = useState('')
  const [forgotMode,    setForgotMode]    = useState(false)
  const [forgotEmail,   setForgotEmail]   = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)
  const [forgotDone,    setForgotDone]    = useState(false)
  const [forgotError,   setForgotError]   = useState('')

  const isRtl = lang === 'ar'
  const t = (k: string) => T[lang][k] ?? k

  // Restore saved language — if already picked, skip picker
  useEffect(() => {
    const saved = localStorage.getItem('login_lang') as Lang | null
    if (saved && ['fr', 'en', 'ar'].includes(saved)) {
      setLang(saved)
      setLangPicked(true)
    }
  }, [])

  // Remembered from account activation (or a previous visit) — one less
  // thing to retype on both the sign-in and magic-link forms.
  useEffect(() => {
    const savedEmail = localStorage.getItem('userEmail')
    if (savedEmail) {
      setEmail(savedEmail)
      setForgotEmail(savedEmail)
    }
  }, [])

  function pickLang(l: Lang) {
    setLang(l)
    setLangPicked(true)
    localStorage.setItem('login_lang', l)
  }

  function friendlyError(code: string): string {
    if (code === 'Invalid credentials') return t('errInvalid')
    if (code === 'google_account')      return t('errGoogleOnly')
    return code
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(''); setShowHint(false); setLoading(true)
    try {
      const res  = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
      const data = await res.json()
      if (!res.ok) {
        const msg = friendlyError(data.error ?? 'Erreur')
        setError(msg)
        // Show magic-link hint on wrong password
        if (data.error === 'Invalid credentials' || data.error === 'google_account') setShowHint(true)
        return
      }
      localStorage.setItem('token', data.token)
      if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken)
      localStorage.setItem('cafeId', data.cafeId)
      localStorage.setItem('subdomain', data.subdomain ?? '')
      localStorage.setItem('userEmail', email)
      if (data.forcePasswordChange) {
        router.push('/admin/settings?force=1')
      } else {
        router.push('/admin/dashboard')
      }
    } catch {
      setError(t('errNetwork'))
    } finally {
      setLoading(false)
    }
  }

  async function handleForgot(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!forgotEmail.trim()) return
    setForgotLoading(true); setForgotError('')
    try {
      // magic-login-send emails a working sign-in link for password-less
      // (magic-link) accounts. It always responds 200 regardless of whether
      // the email exists, so we never reveal account existence here.
      await fetch('/api/auth/magic-login-send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: forgotEmail.trim(), lang }) })
      localStorage.setItem('userEmail', forgotEmail.trim())
      setForgotDone(true)
    } catch { setForgotError(t('errNetwork')) }
    finally { setForgotLoading(false) }
  }

  async function loginAsRole(r: typeof DEMO_ROLES[number]) {
    setDemoLoading(r.role); setDemoError('')
    try {
      // Always bootstrap demo admin session + ensure all staff exist
      const adminRes = await fetch('/api/demo-login', { method: 'POST' })
      const adminData = await adminRes.json()
      if (!adminRes.ok) { setDemoError(t('demoErrUnavailable')); setDemoLoading(null); return }
      localStorage.setItem('token', adminData.token)
      localStorage.setItem('cafeId', adminData.cafeId)
      localStorage.setItem('subdomain', adminData.subdomain ?? '')
      localStorage.setItem('isDemo', '1')
      const h = { 'Content-Type': 'application/json', Authorization: `Bearer ${adminData.token}` }
      const staffRes = await fetch('/api/admin/staff', { headers: h })
      if (staffRes.ok) {
        const body = await staffRes.json()
        const list: { name: string }[] = Array.isArray(body) ? body : (body.staff ?? [])
        const names = list.map((s: any) => s.name)
        await Promise.all(
          [{ name: 'Demo Cashier', role: 'CASHIER', pinCode: '1234' }, { name: 'Demo Supervisor', role: 'SUPERVISOR', pinCode: '3333' }, { name: 'Demo Waiter', role: 'WAITER', pinCode: '2222' }]
            .filter(s => !names.includes(s.name))
            .map(s => fetch('/api/admin/staff', { method: 'POST', headers: h, body: JSON.stringify(s) }))
        )
      }

      if (r.role === 'BOSS') {
        router.push(r.dest)
      } else {
        const demoSub = adminData.subdomain ?? DEMO_CAFE.subdomain
        const res  = await fetch('/api/pos/shift', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subdomain: demoSub, pinCode: r.pin, action: 'login' }) })
        const data = await res.json()
        if (!res.ok) { setDemoError(t('demoErrPin')); setDemoLoading(null); return }
        localStorage.setItem('posToken', data.token)
        localStorage.setItem('cafeId', JSON.parse(atob(data.token.split('.')[1])).cafeId)
        localStorage.setItem('posLastSubdomain', demoSub)
        localStorage.setItem('staffName', data.staff.name)
        localStorage.setItem('kitchenToken', data.token)
        window.location.href = r.dest
      }
    } catch {
      setDemoError(t('demoErrNetwork'))
      setDemoLoading(null)
    }
  }

  const headFont = isRtl ? cairo.className : ''

  // ── Language picker screen ────────────────────────────────────────────────
  if (!langPicked) {
    return (
      <div className="min-h-screen relative bg-slate-950 flex flex-col items-center justify-center p-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]" style={{ backgroundImage: BRAND_BG, backgroundSize: '44px 44px', maskImage: BRAND_MASK, WebkitMaskImage: BRAND_MASK }} />
        <div className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-blue-600/25 blur-[120px] pointer-events-none" />
        <div className="relative flex items-center gap-2.5 mb-10">
          <span className="w-11 h-11 rounded-xl bg-white flex items-center justify-center overflow-hidden"><Image src="/assets/logo.png" alt="Smart Resto" width={36} height={36} className="object-contain" unoptimized /></span>
          <p className="font-bold text-white text-xl tracking-tight">Smart Resto</p>
        </div>
        <p className="relative text-slate-400 text-sm mb-8 text-center">
          Choisissez votre langue · Choose your language · اختر لغتك
        </p>
        <div className="relative flex flex-col gap-3 w-full max-w-xs">
          {[
            { code: 'ar' as Lang, flag: '🇲🇦', label: 'العربية',   sub: 'المتابعة بالعربية'      },
            { code: 'fr' as Lang, flag: '🇫🇷', label: 'Français',  sub: 'Continuer en français' },
            { code: 'en' as Lang, flag: '🇬🇧', label: 'English',   sub: 'Continue in English'   },
          ].map(l => (
            <button key={l.code} onClick={() => pickLang(l.code)}
              className="flex items-center gap-4 px-5 py-4 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-blue-400/50 rounded-2xl transition-all active:scale-[0.98] group text-left">
              <span className="text-3xl">{l.flag}</span>
              <div>
                <p className="text-white font-bold text-base leading-none">{l.label}</p>
                <p className="text-slate-500 text-xs mt-1">{l.sub}</p>
              </div>
              <ArrowRight className="ml-auto w-4 h-4 text-slate-600 group-hover:text-blue-400 transition-colors" />
            </button>
          ))}
        </div>
      </div>
    )
  }

  const langPicker = (
    <div className="flex gap-1.5">
      {LANGS.map(l => (
        <button key={l.code} type="button" onClick={() => { setLang(l.code); localStorage.setItem('login_lang', l.code) }}
          aria-label={l.code}
          className={`flex items-center justify-center w-8 h-8 rounded-lg text-sm border transition-all ${lang === l.code ? 'border-blue-400 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}>
          {l.flag}
        </button>
      ))}
    </div>
  )

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen lg:h-screen lg:flex lg:overflow-hidden bg-white">

      {/* ════════════════ Brand panel ════════════════ */}
      <aside className="hidden lg:flex lg:w-[46%] xl:w-[44%] h-screen relative flex-col bg-slate-950 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]" style={{ backgroundImage: BRAND_BG, backgroundSize: '44px 44px', maskImage: BRAND_MASK, WebkitMaskImage: BRAND_MASK }} />
        <div className="absolute -top-40 -start-32 w-[520px] h-[520px] rounded-full bg-blue-600/25 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-48 -end-24 w-[460px] h-[460px] rounded-full bg-indigo-500/20 blur-[120px] pointer-events-none" />

        <div className="relative flex flex-col h-full px-10 xl:px-14 pt-8">
          <Link href="/landing" className="flex items-center gap-2.5 shrink-0 w-fit">
            <span className="w-9 h-9 rounded-lg bg-white flex items-center justify-center overflow-hidden"><Image src="/assets/logo.png" alt="Smart Resto" width={30} height={30} className="object-contain" unoptimized /></span>
            <span className="text-white text-[15px] font-bold tracking-tight">Smart Resto</span>
          </Link>

          <div className="mt-10 xl:mt-14 shrink-0">
            <h2 className={`${headFont} text-[28px] xl:text-[34px] font-extrabold text-white leading-[1.25] tracking-tight max-w-lg`}>
              {t('tagline')}
            </h2>

            {/* Live demo */}
            <div className="mt-8 max-w-lg">
              <p className="text-[13px] font-semibold text-slate-200">{t('demoTitle')}</p>
              <p className="text-[12px] text-slate-500 mt-0.5 mb-3">{t('demoSub')} · 🇲🇦 Café de la Plage</p>
              <div className="flex flex-wrap gap-2">
                {DEMO_ROLES.map(r => {
                  const Icon = r.icon
                  const isLoading = demoLoading === r.role
                  return (
                    <button key={r.role} onClick={() => loginAsRole(r)} disabled={demoLoading !== null}
                      className="group inline-flex items-center gap-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] ring-1 ring-white/10 hover:ring-blue-400/40 ps-2 pe-4 py-2 transition-all active:scale-[0.98] disabled:opacity-60">
                      <span className={`w-8 h-8 rounded-lg ${ICON_BG[r.color]} flex items-center justify-center`}>
                        {isLoading ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Icon className="w-4 h-4 text-white" />}
                      </span>
                      <span className="text-start">
                        <span className="block text-white text-[13px] font-bold leading-tight">{r.label[lang]}</span>
                        <span className="block text-slate-400 text-[11px]">{r.sub[lang]}</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-300 rtl:rotate-180 transition-colors" />
                    </button>
                  )
                })}
              </div>
              {demoError && (
                <div className="mt-3 flex items-start gap-2 text-xs text-red-300 bg-red-950/40 border border-red-800/40 rounded-xl px-4 py-2.5">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  {demoError}
                </div>
              )}
            </div>
          </div>

          {/* Product preview */}
          <div className="relative mt-10 flex-1 min-h-0">
            <div className="absolute inset-x-0 top-0 bottom-0 rounded-t-xl overflow-hidden border border-white/10 border-b-0 bg-slate-900 shadow-[0_-20px_60px_-20px_rgba(59,130,246,0.45)]">
              <div className="flex items-center gap-1.5 px-3 h-7 bg-slate-800/80 border-b border-white/5" dir="ltr">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                <span className="ms-3 h-4 flex-1 max-w-[200px] rounded bg-white/5 text-[9px] text-slate-500 flex items-center px-2">smartrestau.com/admin</span>
              </div>
              <DashboardPreview lang={lang} />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950 to-transparent pointer-events-none" />
          </div>
        </div>
      </aside>

      {/* ════════════════ Form panel ════════════════ */}
      <main className="flex-1 flex flex-col min-h-screen lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center justify-between px-6 sm:px-10 lg:px-14 pt-5 lg:pt-6 shrink-0">
          <Link href="/landing" className="flex items-center gap-2 lg:hidden">
            <Image src="/assets/logo.png" alt="Smart Resto" width={28} height={28} className="rounded-lg object-contain" unoptimized />
            <span className="text-slate-900 text-sm font-extrabold">Smart Resto</span>
          </Link>
          <Link href="/landing" className="hidden lg:inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-600 text-sm font-medium transition-colors">
            {isRtl ? '→' : '←'} {lang === 'ar' ? 'الصفحة الرئيسية' : lang === 'fr' ? 'Accueil' : 'Home'}
          </Link>
          {langPicker}
        </div>

        <div className="flex-1 flex items-center justify-center px-6 sm:px-10 py-10">
          <div className="w-full max-w-md">

          {forgotMode ? (
            /* ── Forgot password / magic link ── */
            <div className="space-y-6">
              <div>
                <h1 className={`${headFont} text-[26px] font-extrabold text-slate-900 tracking-tight`}>{t('forgotTitle')}</h1>
                <p className="text-sm text-slate-500 mt-1.5">{t('forgotSub')}</p>
              </div>

              {forgotDone ? (
                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3.5">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                  <p className="text-emerald-800 text-sm font-medium">{t('forgotDone')}</p>
                </div>
              ) : forgotError ? (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3.5">
                  <p className="text-red-700 text-sm font-medium">{forgotError}</p>
                </div>
              ) : (
                <form onSubmit={handleForgot} className="space-y-3">
                  <div className="relative">
                    <Mail className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`} />
                    <input type="email" required value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
                      placeholder={t('emailPh')} dir="ltr"
                      className={`${INPUT} ${isRtl ? 'pr-11 pl-4' : 'pl-11 pr-4'}`} />
                  </div>
                  <button type="submit" disabled={forgotLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 text-[15px] shadow-sm shadow-blue-600/30">
                    {forgotLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    {forgotLoading ? t('forgotSending') : t('forgotSend')}
                  </button>
                </form>
              )}

              <button onClick={() => { setForgotMode(false); setForgotDone(false); setForgotEmail('') }}
                className="text-sm text-slate-500 hover:text-slate-800 font-medium transition-colors">
                {t('back')}
              </button>
            </div>

          ) : (
            /* ── Normal login ── */
            <div className="space-y-6">
              <div>
                <span className="inline-block text-[12px] font-semibold text-blue-600 mb-2">{t('adminSub')} 👋</span>
                <h1 className={`${headFont} text-[28px] sm:text-[32px] font-extrabold text-slate-900 tracking-tight`}>{t('adminTitle')}</h1>
              </div>

              {error && (
                <div className="flex items-start gap-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    <p>{error}</p>
                    {showHint && (
                      <button
                        type="button"
                        onClick={() => { setForgotMode(true); setForgotEmail(email); setShowHint(false) }}
                        className="mt-1.5 text-xs text-blue-600 hover:text-blue-700 underline transition-colors font-semibold"
                      >
                        {t('forgotPassword')} →
                      </button>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">{t('email')}</label>
                  <div className="relative">
                    <Mail className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`} />
                    <input type="email" required value={email} onChange={e => { setEmail(e.target.value); setError(''); setShowHint(false) }}
                      placeholder={t('emailPh')} dir="ltr"
                      className={`${INPUT} ${isRtl ? 'pr-11 pl-4' : 'pl-11 pr-4'}`} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-semibold text-slate-700">{t('password')}</label>
                    <button type="button" onClick={() => { setForgotMode(true); setForgotEmail(email) }}
                      className="text-[13px] text-blue-600 hover:text-blue-700 transition-colors font-semibold">
                      {t('forgotPassword')}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`} />
                    <input type={showPw ? 'text' : 'password'} required value={password} onChange={e => { setPassword(e.target.value); setError(''); setShowHint(false) }}
                      placeholder={t('passwordPh')} dir="ltr"
                      className={`${INPUT} ${isRtl ? 'pr-11 pl-11' : 'pl-11 pr-11'}`} />
                    <button type="button" onClick={() => setShowPw(v => !v)}
                      className={`absolute ${isRtl ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors`}>
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 text-[15px] shadow-sm shadow-blue-600/30 ring-1 ring-inset ring-white/10">
                  {loading
                    ? <><Loader2 className="w-4 h-4 animate-spin" />{t('submitting')}</>
                    : <>{t('submit')}<ArrowRight className="w-4 h-4 rtl:rotate-180" /></>}
                </button>
              </form>

              <p className="text-center text-sm text-slate-500">
                {t('noAccount')}{' '}
                <Link href="/signup" className="text-blue-600 hover:underline font-bold">
                  {t('signup')}
                </Link>
              </p>

              {/* Demo on mobile (brand panel is hidden there) */}
              <div className="lg:hidden pt-5 border-t border-slate-100">
                <p className="text-[13px] font-semibold text-slate-700">{t('demoTitle')}</p>
                <p className="text-[12px] text-slate-500 mt-0.5 mb-3">{t('demoSub')}</p>
                <div className="flex flex-wrap gap-2">
                  {DEMO_ROLES.map(r => {
                    const Icon = r.icon
                    return (
                      <button key={r.role} onClick={() => loginAsRole(r)} disabled={demoLoading !== null}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 hover:border-blue-300 px-3 py-2 text-[13px] font-semibold text-slate-800 disabled:opacity-60">
                        <span className={`w-6 h-6 rounded-md ${ICON_BG[r.color]} flex items-center justify-center`}>
                          {demoLoading === r.role ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" /> : <Icon className="w-3.5 h-3.5 text-white" />}
                        </span>
                        {r.label[lang]}
                      </button>
                    )
                  })}
                </div>
                {demoError && <p className="mt-2 text-xs text-red-600">{demoError}</p>}
              </div>
            </div>
          )}
          </div>
        </div>
      </main>
    </div>
  )
}
