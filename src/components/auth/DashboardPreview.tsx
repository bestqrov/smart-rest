// Coded dashboard preview used on the auth pages (signup + login).
// Shows only modules the product really ships; numbers are illustrative.

type Lang = 'ar' | 'fr' | 'en' | 'es'

const PV = {
  ar: { title: 'لوحة اليوم', orders: 'الطلبات', sales: 'المبيعات', tables: 'طاولات نشطة', week: 'مبيعات الأسبوع', live: 'طلبات مباشرة', s: ['جديد', 'في المطبخ', 'جاهز'], items: ['طاجين دجاج', 'قهوة نص نص', 'بيتزا مارغريتا'], cur: 'د.م' },
  fr: { title: "Aujourd'hui", orders: 'Commandes', sales: 'Ventes', tables: 'Tables actives', week: 'Ventes de la semaine', live: 'Commandes en direct', s: ['Nouveau', 'En cuisine', 'Prêt'], items: ['Tajine poulet', 'Café crème', 'Pizza margherita'], cur: 'MAD' },
  en: { title: 'Today', orders: 'Orders', sales: 'Sales', tables: 'Active tables', week: 'Sales this week', live: 'Live orders', s: ['New', 'In kitchen', 'Ready'], items: ['Chicken tagine', 'Café latte', 'Margherita pizza'], cur: 'MAD' },
  es: { title: 'Hoy', orders: 'Pedidos', sales: 'Ventas', tables: 'Mesas activas', week: 'Ventas de la semana', live: 'Pedidos en vivo', s: ['Nuevo', 'En cocina', 'Listo'], items: ['Tajín de pollo', 'Café con leche', 'Pizza margarita'], cur: 'MAD' },
} as const

export default function DashboardPreview({ lang }: { lang: Lang }) {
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

