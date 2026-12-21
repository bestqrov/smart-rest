'use client'

/**
 * Smart Resto — Registration (Step 1)
 *
 * Philosophy: Hide Complexity, Reveal Power. Registration collects only the
 * minimum needed to create a tenant — everything else (business type, service
 * style, capabilities) is deferred to the onboarding wizard after Welcome.
 *
 * Supports 4 languages: Arabic (RTL), French, English, Spanish.
 *
 * Flow:
 *  1. User fills form (restaurant name, email) — subdomain and country are
 *     derived automatically, never shown.
 *  2. POST /api/auth/magic-send → server validates whitelist, creates token, sends email
 *  3. Page shows "check your inbox" state
 *  4. User clicks email link → /api/auth/magic-verify → creates account → /verify-success (Welcome)
 */

import { useEffect, useState, useCallback, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { Cairo } from 'next/font/google'
import { QrCode, Sparkles, ChefHat, Megaphone, Check, Clock, Gift, Languages } from 'lucide-react'

const cairo = Cairo({ subsets: ['arabic', 'latin'], weight: ['600', '700', '800'] })

// ─── i18n (client-side subset) ────────────────────────────────────────────────

type Lang = 'ar' | 'fr' | 'en' | 'es'

const D = {
  page_title:       { ar: 'أنشئ حسابك', fr: 'Créer votre compte', en: 'Create your account', es: 'Crea tu cuenta' },
  page_subtitle:    { ar: 'جاهز في أقل من دقيقتين · بدون بطاقة بنكية', fr: 'Prêt en moins de 2 min · Sans carte bancaire', en: 'Ready in under 2 minutes · No credit card', es: 'Listo en menos de 2 min · Sin tarjeta' },
  brand_tagline:    { ar: 'الحل الذكي الشامل للمطاعم والمقاهي والتريتور', fr: 'La solution intelligente pour restaurants, cafés & traiteurs', en: 'The all-in-one platform for restaurants, cafés & caterers', es: 'La plataforma inteligente para restaurantes, cafeterías y catering' },
  label_name:       { ar: 'اسم المطعم', fr: 'Nom du restaurant', en: 'Restaurant name', es: 'Nombre del restaurante' },
  ph_name:          { ar: 'مثال: مقهى النجمة', fr: 'Ex. Café des Étoiles', en: 'E.g. The Golden Star', es: 'Ej. Café La Estrella' },
  label_email:      { ar: 'البريد الإلكتروني', fr: 'Adresse e-mail', en: 'E-mail address', es: 'Correo electrónico' },
  ph_email:         { ar: 'you@gmail.com', fr: 'vous@gmail.com', en: 'you@gmail.com', es: 'tu@gmail.com' },
  email_hint:       { ar: 'نقبل Gmail · Outlook · Hotmail · Yahoo فقط', fr: 'Nous acceptons Gmail · Outlook · Hotmail · Yahoo uniquement', en: 'We accept Gmail · Outlook · Hotmail · Yahoo only', es: 'Solo aceptamos Gmail · Outlook · Hotmail · Yahoo' },
  btn_send:         { ar: 'إنشاء حسابي', fr: 'Créer mon compte', en: 'Create my account', es: 'Crear mi cuenta' },
  btn_sending:      { ar: 'جارٍ الإنشاء…', fr: 'Création en cours…', en: 'Creating…', es: 'Creando…' },
  ok_title:         { ar: 'تحقق من بريدك ✉️', fr: 'Vérifiez votre boîte mail ✉️', en: 'Check your inbox ✉️', es: 'Revisa tu correo ✉️' },
  ok_body:          { ar: 'أرسلنا رابطاً سحرياً إلى {email}. صالح 15 دقيقة.', fr: 'Lien envoyé à {email}. Valide 15 minutes.', en: 'Magic link sent to {email}. Valid for 15 minutes.', es: 'Enlace enviado a {email}. Válido 15 minutos.' },
  ok_spam:          { ar: 'لم يصلك؟ تحقق من السبام.', fr: 'Pas reçu ? Vérifiez le spam.', en: 'Not received? Check your spam folder.', es: '¿No lo recibiste? Revisa spam.' },
  ok_back:          { ar: '← تعديل البيانات', fr: '← Modifier', en: '← Edit details', es: '← Editar datos' },
  have_account:     { ar: 'لديك حساب؟', fr: 'Déjà un compte ?', en: 'Already have an account?', es: '¿Ya tienes cuenta?' },
  sign_in:          { ar: 'تسجيل الدخول', fr: 'Se connecter', en: 'Sign in', es: 'Iniciar sesión' },
  back_home:        { ar: '← الصفحة الرئيسية', fr: '← Accueil', en: '← Home', es: '← Inicio' },
  badge_card:       { ar: '✓ بدون بطاقة', fr: '✓ Sans carte', en: '✓ No card', es: '✓ Sin tarjeta' },
  badge_trial:      { ar: '✓ تجربة مجانية 7 أيام', fr: '✓ Essai 7 jours', en: '✓ 7-day free trial', es: '✓ 7 días gratis' },
  badge_cancel:     { ar: '✓ إلغاء في أي وقت', fr: '✓ Annulation libre', en: '✓ Cancel anytime', es: '✓ Cancela cuando quieras' },
  err_fields:       { ar: 'يرجى ملء جميع الحقول.', fr: 'Remplissez tous les champs.', en: 'Please fill in all fields.', es: 'Completa todos los campos.' },
  err_email_fmt:    { ar: 'صيغة البريد غير صحيحة.', fr: 'Adresse e-mail invalide.', en: 'Invalid email format.', es: 'Formato de correo inválido.' },
  err_network:      { ar: 'خطأ في الشبكة. حاول مجدداً.', fr: 'Erreur réseau. Réessayez.', en: 'Network error. Please try again.', es: 'Error de red. Inténtalo de nuevo.' },

  // Left panel (split-screen)
  hero_headline:    { ar: 'شغّل مطعمك بآخر ما جاد به الذكاء الاصطناعي', fr: 'Pilotez votre restaurant avec l\'IA', en: 'Run your restaurant with AI', es: 'Gestiona tu restaurante con IA' },
  hero_sub:         { ar: 'القوائم، الطلبات، المخزون، التسويق والموظفون — كل شيء في منصة واحدة.', fr: 'Menus, commandes, stock, marketing et équipe — tout sur une seule plateforme.', en: 'Menus, orders, inventory, marketing and staff — all on one platform.', es: 'Menús, pedidos, stock, marketing y personal — todo en una plataforma.' },
  feat_menu:        { ar: 'قائمة رقمية عبر QR بدون تطبيق', fr: 'Menu numérique QR, sans application', en: 'QR digital menu, no app needed', es: 'Menú digital QR, sin app' },
  feat_ai:          { ar: 'رؤى ذكاء اصطناعي يومية لعملك', fr: 'Analyses IA quotidiennes de votre activité', en: 'Daily AI insights for your business', es: 'Análisis de IA diarios para tu negocio' },
  feat_ops:         { ar: 'إدارة الطلبات والمطبخ والموظفين', fr: 'Gestion commandes, cuisine & équipe', en: 'Orders, kitchen & staff management', es: 'Gestión de pedidos, cocina y personal' },
  feat_marketing:   { ar: 'تسويق تلقائي عبر Social والواتساب', fr: 'Marketing automatisé WhatsApp & réseaux', en: 'Automated WhatsApp & social marketing', es: 'Marketing automático WhatsApp y redes' },
  hero_pill:        { ar: 'تجربة مجانية 7 أيام', fr: 'Essai gratuit 7 jours', en: '7-day free trial', es: 'Prueba gratis 7 días' },
  kpi_setup:        { ar: 'دقائق للإطلاق', fr: 'min pour démarrer', en: 'min to go live', es: 'min para empezar' },
  kpi_trial:        { ar: 'أيام مجانية', fr: 'jours gratuits', en: 'free days', es: 'días gratis' },
  kpi_langs:        { ar: 'لغات مدعومة', fr: 'langues', en: 'languages', es: 'idiomas' },
  next_title:       { ar: 'ماذا يحدث بعد التسجيل؟', fr: 'Et ensuite ?', en: 'What happens next?', es: '¿Qué sigue?' },
  next_1:           { ar: 'تصلك رسالة بالرابط على بريدك', fr: 'Vous recevez un lien par e-mail', en: 'You get a sign-in link by email', es: 'Recibes un enlace por correo' },
  next_2:           { ar: 'نجهّز لك قائمتك ومطبخك تلقائياً', fr: 'Votre menu et cuisine se configurent', en: 'Your menu and kitchen get set up', es: 'Se configura tu menú y cocina' },
  next_3:           { ar: 'تستقبل أول طلب عبر QR', fr: 'Vous recevez la 1ʳᵉ commande QR', en: 'You take your first QR order', es: 'Recibes tu primer pedido QR' },
  step_label:       { ar: 'الخطوة 1 من 2', fr: 'Étape 1 sur 2', en: 'Step 1 of 2', es: 'Paso 1 de 2' },
} as const

type Key = keyof typeof D

function tx(key: Key, lang: Lang, vars?: Record<string, string>): string {
  let s: string = (D[key] as Record<Lang, string>)[lang] ?? (D[key] as Record<Lang, string>).en
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v)
  return s
}

// ─── Static data ──────────────────────────────────────────────────────────────

const LANG_OPTIONS: { code: Lang; native: string; flag: string }[] = [
  { code: 'ar', native: 'العربية',  flag: '🇲🇦' },
  { code: 'fr', native: 'Français', flag: '🇫🇷' },
  { code: 'en', native: 'English',  flag: '🇬🇧' },
  { code: 'es', native: 'Español',  flag: '🇪🇸' },
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function toSlug(name: string): string {
  return name.toLowerCase().normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 6)
}

// ─── Inner component (needs useSearchParams, must be inside Suspense) ─────────

// Arab League country codes
const ARAB_COUNTRIES = new Set(['DZ','BH','KM','DJ','EG','IQ','JO','KW','LB','LY','MR','MA','OM','PS','QA','SA','SO','SD','SY','TN','AE','YE'])
// French-speaking (non-Arab)
const FRENCH_COUNTRIES = new Set(['FR','BE','LU','CH','SN','CI','CM','ML','BF','NE','GN','CD','CG','MG','RW','BI','TG','BJ','GA','GQ','MU','SC','HT','VU','NC','PF','RE','GP','MQ','GF','PM'])
// Spanish-speaking
const SPANISH_COUNTRIES = new Set(['ES','MX','AR','CO','PE','VE','CL','EC','BO','PY','UY','CR','PA','DO','GT','HN','SV','NI','CU','PR'])

function SignupInner() {
  const params = useSearchParams()

  const urlLang = params.get('lang')
  const hasUrlLang = urlLang === 'ar' || urlLang === 'fr' || urlLang === 'en' || urlLang === 'es'

  const [lang, setLang]   = useState<Lang>(hasUrlLang ? (urlLang as Lang) : 'ar')
  const isRTL             = lang === 'ar'
  const dir               = isRTL ? 'rtl' : 'ltr'

  const [logoUrl, setLogoUrl] = useState('/assets/logo.png')
  // Pre-fill from the landing page's email-capture CTA (?email=...), if present
  const [form, setForm]   = useState({ cafeName: '', email: params.get('email') ?? '' })
  // Detected silently — never shown to the user. Country drives currency at
  // Cafe-creation time; subdomain is derived from the restaurant name.
  const [country, setCountry] = useState('MA')
  const [loading, setLoading]     = useState(false)
  const [error,   setError]       = useState<string | null>(null)
  const [emailTaken, setEmailTaken] = useState(false)
  const [sent,    setSent]        = useState(false)
  const [sentEmail, setSentEmail] = useState('')

  // Agency partner referral (?ref=CODE) — remembered for 30 days on this device
  // so a visitor who browses before signing up is still attributed.
  const [referral, setReferral] = useState<{ code: string; agencyName: string; discountPct: number } | null>(null)
  useEffect(() => {
    let code = (params.get('ref') ?? '').trim().toUpperCase()
    try {
      if (code) localStorage.setItem('sm_ref', JSON.stringify({ code, at: Date.now() }))
      else {
        const saved = JSON.parse(localStorage.getItem('sm_ref') ?? 'null') as { code?: string; at?: number } | null
        if (saved?.code && saved.at && Date.now() - saved.at < 30 * 24 * 3600 * 1000) code = saved.code
      }
    } catch {}
    if (!/^[A-Z0-9]{4,16}$/.test(code)) return
    fetch(`/api/partners/ref/${code}`)
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.valid) setReferral({ code, agencyName: d.agencyName, discountPct: d.discountPct ?? 0 }) })
      .catch(() => {})
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Fetch logo from landing config
  useEffect(() => {
    fetch('/api/public/landing-config')
      .then(r => r.ok ? r.json() : {})
      .then((d: any) => { if (d?.logoImageUrl) setLogoUrl(d.logoImageUrl) })
      .catch(() => {})
  }, [])

  // IP-based language + country detection (only when no ?lang= param)
  useEffect(() => {
    fetch('https://ipapi.co/json/')
      .then(r => r.ok ? r.json() : {})
      .then((d: any) => {
        const cc: string = (d?.country_code ?? '').toUpperCase()
        if (cc) setCountry(cc)
        if (hasUrlLang) return
        if (ARAB_COUNTRIES.has(cc))   setLang('ar')
        else if (FRENCH_COUNTRIES.has(cc)) setLang('fr')
        else if (SPANISH_COUNTRIES.has(cc)) setLang('es')
        else if (cc)                   setLang('en')
      })
      .catch(() => {})
  }, [hasUrlLang])

  // Pick up inline error from magic-verify redirect
  useEffect(() => {
    const ve = params.get('verifyError')
    if (ve) setError(decodeURIComponent(ve))
  }, [params])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    setError(null)
    setEmailTaken(false)
  }

  // Sends the magic-link request with a given subdomain; on a subdomain
  // collision (409, not an email-taken error) retries once with a random
  // suffix — the subdomain field is never shown to the user, so a collision
  // must be resolved silently rather than surfaced as an error.
  const sendMagicLink = useCallback(async (subdomain: string, attempt = 0): Promise<void> => {
    const res  = await fetch('/api/auth/magic-send', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ cafeName: form.cafeName, email: form.email, subdomain, country, lang, ref: referral?.code })
    })
    const data = await res.json()
    if (!res.ok) {
      if (res.status === 409 && data.error?.toLowerCase().includes('email')) {
        setEmailTaken(true)
        return
      }
      if (res.status === 409 && attempt < 3) {
        return sendMagicLink(`${subdomain}-${randomSuffix()}`, attempt + 1)
      }
      setError(data.error ?? tx('err_fields', lang))
      return
    }
    setSentEmail(form.email.trim().toLowerCase())
    setSent(true)
  }, [form, country, lang])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!form.cafeName.trim() || !form.email.trim()) {
      setError(tx('err_fields', lang)); return
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      setError(tx('err_email_fmt', lang)); return
    }

    setLoading(true)
    try {
      await sendMagicLink(toSlug(form.cafeName))
    } catch {
      setError(tx('err_network', lang))
    } finally {
      setLoading(false)
    }
  }, [form, lang, sendMagicLink])

  // ── Success screen ───────────────────────────────────────────────────────────

  if (sent) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-gradient-to-br from-blue-950 via-blue-900 to-gray-900" dir={dir}>
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-400 to-blue-500 px-8 py-8 text-center">
            <div className="text-6xl mb-3">✉️</div>
            <h1 className="text-xl font-extrabold text-white">{tx('ok_title', lang)}</h1>
          </div>
          <div className="px-8 py-8 text-center space-y-4">
            <p className="text-gray-700 leading-relaxed">{tx('ok_body', lang, { email: sentEmail })}</p>
            <p className="text-gray-400 text-sm">{tx('ok_spam', lang)}</p>
            <button
              onClick={() => { setSent(false); setError(null) }}
              className="text-blue-600 hover:text-blue-700 text-sm font-bold underline"
            >
              {tx('ok_back', lang)}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Registration form ────────────────────────────────────────────────────────

  const FEATURES: { key: Key; Icon: typeof QrCode }[] = [
    { key: 'feat_menu',      Icon: QrCode },
    { key: 'feat_ai',        Icon: Sparkles },
    { key: 'feat_ops',       Icon: ChefHat },
    { key: 'feat_marketing', Icon: Megaphone },
  ]
  const KPIS: { value: string; key: Key; Icon: typeof QrCode }[] = [
    { value: '2',  key: 'kpi_setup', Icon: Clock },
    { value: '7',  key: 'kpi_trial', Icon: Gift },
    { value: '4',  key: 'kpi_langs', Icon: Languages },
  ]
  const headFont = isRTL ? cairo.className : ''

  return (
    <div className="h-screen lg:flex overflow-hidden" dir={dir}>

      {/* ── Left panel — brand / benefits (hidden on mobile) ──────────────────── */}
      <aside className="hidden lg:flex lg:w-[46%] xl:w-[44%] h-screen relative flex-col bg-slate-950 overflow-hidden">
        {/* Background: fine grid + two soft brand glows */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '44px 44px', maskImage: 'radial-gradient(ellipse at 30% 20%, #000 20%, transparent 70%)', WebkitMaskImage: 'radial-gradient(ellipse at 30% 20%, #000 20%, transparent 70%)' }} />
        <div className="absolute -top-40 -start-32 w-[520px] h-[520px] rounded-full bg-blue-600/25 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-48 -end-24 w-[460px] h-[460px] rounded-full bg-indigo-500/20 blur-[120px] pointer-events-none" />

        <div className="relative flex flex-col h-full px-10 xl:px-14 pt-8">
          {/* Brand */}
          <Link href="/landing" className="flex items-center gap-2.5 shrink-0 w-fit">
            <Image src={logoUrl} alt="Smart Resto" width={34} height={34} className="rounded-lg object-contain" unoptimized />
            <span className="text-white text-[15px] font-bold tracking-tight">Smart Resto</span>
          </Link>

          {/* Copy */}
          <div className="mt-10 xl:mt-14 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-[12px] font-semibold text-blue-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {tx('hero_pill', lang)}
            </span>
            <h2 className={`${headFont} mt-5 text-[28px] xl:text-[34px] font-extrabold text-white leading-[1.25] tracking-tight max-w-lg`}>
              {tx('hero_headline', lang)}
            </h2>
            <p className="mt-3 text-slate-400 text-[15px] leading-relaxed max-w-md">
              {tx('hero_sub', lang)}
            </p>

            <ul className="mt-7 grid grid-cols-2 gap-x-5 gap-y-3.5 max-w-lg">
              {FEATURES.map(({ key, Icon }) => (
                <li key={key} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex items-center justify-center w-7 h-7 rounded-lg bg-white/[0.06] ring-1 ring-white/10 shrink-0">
                    <Icon className="w-3.5 h-3.5 text-blue-300" strokeWidth={2.2} />
                  </span>
                  <span className="text-slate-200 text-[13px] leading-snug font-medium">{tx(key, lang)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Product preview — browser frame bleeding off the bottom edge */}
          <div className="relative mt-8 flex-1 min-h-0">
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

      {/* ── Right panel — form ─────────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto bg-white">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 sm:px-10 lg:px-14 pt-5 lg:pt-6 shrink-0">
          <Link href="/landing" className="flex items-center gap-2 lg:hidden">
            <Image src={logoUrl} alt="Smart Resto" width={28} height={28} className="rounded-lg object-contain" unoptimized />
            <span className="text-gray-900 text-sm font-extrabold">Smart Resto</span>
          </Link>
          <Link href="/landing" className="hidden lg:flex items-center gap-1.5 text-gray-400 hover:text-gray-600 text-sm font-medium transition-colors">
            {tx('back_home', lang)}
          </Link>

          {/* Language picker */}
          <div className="flex gap-1.5">
            {LANG_OPTIONS.map(l => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                title={l.native}
                aria-label={l.native}
                className={`flex items-center justify-center w-8 h-8 rounded-lg text-sm border transition-all ${
                  lang === l.code
                    ? 'border-blue-400 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {l.flag}
              </button>
            ))}
          </div>
        </div>

        {/* Form container */}
        <div className="flex-1 flex items-center justify-center px-6 sm:px-10 py-4">
          <div className="w-full max-w-md">

            <div className="mb-6">
              <span className="inline-block text-[12px] font-semibold text-blue-600 mb-2">
                {tx('step_label', lang)}
              </span>
              <h1 className={`${headFont} text-[28px] sm:text-[32px] font-extrabold text-slate-900 tracking-tight`}>{tx('page_title', lang)}</h1>
              <p className="text-gray-500 text-sm mt-1">{tx('page_subtitle', lang)}</p>
            </div>

            {referral && (
              <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                🤝 {lang === 'ar' ? `مدعوّ من طرف ${referral.agencyName}`
                  : lang === 'fr' ? `Invité par ${referral.agencyName}`
                  : lang === 'es' ? `Invitado por ${referral.agencyName}`
                  : `Invited by ${referral.agencyName}`}
                {referral.discountPct > 0 && (
                  <span className="font-bold"> · {lang === 'ar' ? `خصم ${referral.discountPct}% على رسوم المنصة`
                    : lang === 'fr' ? `${referral.discountPct}% de réduction sur les frais`
                    : lang === 'es' ? `${referral.discountPct}% de descuento en las tarifas`
                    : `${referral.discountPct}% off platform fees`}</span>
                )}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>

              {/* Restaurant name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  {tx('label_name', lang)}
                </label>
                <input
                  type="text"
                  name="cafeName"
                  value={form.cafeName}
                  onChange={handleChange}
                  placeholder={tx('ph_name', lang)}
                  required
                  autoFocus
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:border-slate-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 text-slate-900 text-[15px] placeholder-slate-400 transition"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">{tx('label_email', lang)}</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder={tx('ph_email', lang)}
                  required
                  dir="ltr"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:border-slate-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 text-slate-900 text-[15px] placeholder-slate-400 transition"
                />
                <p className="text-xs text-gray-400 mt-1.5">{tx('email_hint', lang)}</p>
              </div>

              {/* Email already taken — show login prompt */}
              {emailTaken && (
                <div className={`bg-blue-50 border border-blue-300 rounded-xl px-4 py-4 text-sm ${isRTL ? 'text-right' : 'text-left'}`}>
                  <p className="font-semibold text-blue-800 mb-2">
                    {lang === 'ar' ? '⚠️ هذا البريد الإلكتروني مسجل مسبقاً'
                     : lang === 'fr' ? '⚠️ Cet e-mail est déjà enregistré'
                     : lang === 'es' ? '⚠️ Este correo ya está registrado'
                     : '⚠️ This email already has an account'}
                  </p>
                  <p className="text-blue-700 mb-3">
                    {lang === 'ar' ? 'يرجى تسجيل الدخول للوصول إلى لوحة التحكم.'
                     : lang === 'fr' ? 'Veuillez vous connecter pour accéder à votre tableau de bord.'
                     : lang === 'es' ? 'Por favor inicia sesión para acceder a tu panel.'
                     : 'Please log in to access your dashboard.'}
                  </p>
                  <Link
                    href={`/login?lang=${lang}`}
                    className="inline-block bg-blue-500 hover:bg-blue-400 text-white font-bold px-5 py-2 rounded-xl transition-colors text-sm"
                  >
                    {lang === 'ar' ? 'تسجيل الدخول ←'
                     : lang === 'fr' ? 'Se connecter →'
                     : lang === 'es' ? 'Iniciar sesión →'
                     : 'Log in →'}
                  </Link>
                </div>
              )}

              {/* Generic error message */}
              {error && !emailTaken && (
                <div className={`bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm ${isRTL ? 'text-right' : 'text-left'}`}>
                  {error}
                </div>
              )}

              {/* Submit — single large touch target */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-bold text-white text-[15px] transition-all active:scale-[0.99] disabled:opacity-60 bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-600/30 ring-1 ring-inset ring-white/10"
              >
                {loading ? tx('btn_sending', lang) : tx('btn_send', lang)}
              </button>

              {/* Login link */}
              <p className="text-center text-sm text-gray-500">
                {tx('have_account', lang)}{' '}
                <Link href={`/login?lang=${lang}`} className="text-blue-600 font-bold hover:underline">
                  {tx('sign_in', lang)}
                </Link>
              </p>

            </form>

            {/* KPIs — product facts, not vanity numbers */}
            <div className="mt-6 grid grid-cols-3 rounded-2xl border border-slate-200 bg-white divide-x divide-slate-200 rtl:divide-x-reverse">
              {KPIS.map(({ value, key, Icon }) => (
                <div key={key} className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-slate-900">
                    <Icon className="w-4 h-4 text-blue-600" />
                    <span className="text-xl font-extrabold tabular-nums">{value}</span>
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5">{tx(key, lang)}</div>
                </div>
              ))}
            </div>

            {/* Trust row */}
            <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[12px] text-slate-500">
              {(['badge_card', 'badge_trial', 'badge_cancel'] as Key[]).map(k => (
                <span key={k} className="inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-500" strokeWidth={3} />
                  {tx(k, lang).replace(/^✓\s*/, '')}
                </span>
              ))}
            </div>

            {/* What happens next */}
            <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <p className="text-[12px] font-semibold text-slate-700 mb-3">{tx('next_title', lang)}</p>
              <ol className="space-y-2.5">
                {(['next_1', 'next_2', 'next_3'] as Key[]).map((k, i) => (
                  <li key={k} className="flex items-center gap-2.5 text-[13px] text-slate-600">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white ring-1 ring-slate-200 text-[11px] font-bold text-blue-600 shrink-0">{i + 1}</span>
                    {tx(k, lang)}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

// ─── Coded dashboard preview (replaces marketing image; shows only real modules) ─

const PV = {
  ar: { title: 'لوحة اليوم', orders: 'الطلبات', sales: 'المبيعات', tables: 'طاولات نشطة', week: 'مبيعات الأسبوع', live: 'طلبات مباشرة', s: ['جديد', 'في المطبخ', 'جاهز'], items: ['طاجين دجاج', 'قهوة نص نص', 'بيتزا مارغريتا'], cur: 'د.م' },
  fr: { title: "Aujourd'hui", orders: 'Commandes', sales: 'Ventes', tables: 'Tables actives', week: 'Ventes de la semaine', live: 'Commandes en direct', s: ['Nouveau', 'En cuisine', 'Prêt'], items: ['Tajine poulet', 'Café crème', 'Pizza margherita'], cur: 'MAD' },
  en: { title: 'Today', orders: 'Orders', sales: 'Sales', tables: 'Active tables', week: 'Sales this week', live: 'Live orders', s: ['New', 'In kitchen', 'Ready'], items: ['Chicken tagine', 'Café latte', 'Margherita pizza'], cur: 'MAD' },
  es: { title: 'Hoy', orders: 'Pedidos', sales: 'Ventas', tables: 'Mesas activas', week: 'Ventas de la semana', live: 'Pedidos en vivo', s: ['Nuevo', 'En cocina', 'Listo'], items: ['Tajín de pollo', 'Café con leche', 'Pizza margarita'], cur: 'MAD' },
} as const

function DashboardPreview({ lang }: { lang: Lang }) {
  const t = PV[lang]
  const bars = [38, 52, 45, 64, 58, 82, 74]
  const status = [
    'bg-blue-500/15 text-blue-300',
    'bg-amber-500/15 text-amber-300',
    'bg-emerald-500/15 text-emerald-300',
  ]
  return (
    <div className="p-4 space-y-3 select-none" aria-hidden>
      <div className="flex items-center justify-between">
        <span className="text-white text-[13px] font-bold">{t.title}</span>
        <span className="flex items-center gap-1 text-[10px] text-emerald-300"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />Live</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[[t.orders, '128', '+12%'], [t.sales, `9 450 ${t.cur}`, '+8%'], [t.tables, '14/20', '']].map(([l, v, d]) => (
          <div key={l} className="rounded-lg bg-white/[0.04] ring-1 ring-white/5 p-2.5">
            <div className="text-[10px] text-slate-400 truncate">{l}</div>
            <div className="mt-1 text-white text-[14px] font-extrabold tabular-nums truncate" dir="ltr">{v}</div>
            {d && <div className="text-[10px] text-emerald-400 font-semibold" dir="ltr">{d}</div>}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-2">
        <div className="col-span-3 rounded-lg bg-white/[0.04] ring-1 ring-white/5 p-2.5">
          <div className="text-[10px] text-slate-400 mb-2">{t.week}</div>
          <div className="flex items-end gap-1.5 h-20" dir="ltr">
            {bars.map((h, i) => (
              <div key={i} className={`flex-1 rounded-t ${i === 5 ? 'bg-blue-500' : 'bg-blue-500/35'}`} style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
        <div className="col-span-2 rounded-lg bg-white/[0.04] ring-1 ring-white/5 p-2.5">
          <div className="text-[10px] text-slate-400 mb-2">{t.live}</div>
          <ul className="space-y-1.5">
            {t.items.map((it, i) => (
              <li key={it} className="flex items-center justify-between gap-1">
                <span className="text-[10px] text-slate-200 truncate">{it}</span>
                <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${status[i]}`}>{t.s[i]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

// ─── Page export (Suspense required for useSearchParams) ──────────────────────

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-blue-950">
        <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <SignupInner />
    </Suspense>
  )
}
