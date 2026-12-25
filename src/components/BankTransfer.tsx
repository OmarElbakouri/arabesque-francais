import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Banknote, CheckCircle2, Clock, Copy, FileText, Landmark, Loader2, Send, Upload, XCircle } from 'lucide-react';
import { BrandCard, PressButton } from '@/components/brand/brand';
import api from '@/lib/api';
import { BANK_ACCOUNTS, CASH_AGENCIES, isCashAgency } from '@/lib/bankAccounts';
import {
  MAX_RECEIPT_BYTES, RECEIPT_TYPES, paymentRequestService, type PaymentRequestState, type PlanKey,
} from '@/services/paymentRequestService';

export const PLAN_AR: Record<PlanKey, string> = { NORMAL: 'الباقة العادية', VIP: 'باقة VIP' };

function CopyLine({ label, value, keepSpaces = false }: { label: string; value: string; keepSpaces?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(keepSpaces ? value : value.replace(/\s/g, ''));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked: the number stays selectable */ }
  };
  return (
    <div className="flex items-center justify-between gap-3 border-t border-[var(--line)] py-3">
      <div className="min-w-0">
        <p className="text-xs text-[var(--ink-soft)]">{label}</p>
        <p dir="ltr" className="select-all break-words text-right text-[15px] font-bold tabular-nums">{value}</p>
      </div>
      <button type="button" onClick={copy} aria-label={`نسخ ${label}`}
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${copied
          ? 'bg-[var(--mint-soft)] text-[var(--mint-ink)]' : 'bg-[var(--brand-soft)] text-[var(--brand)]'}`}>
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        <span aria-live="polite">{copied ? 'تم النسخ' : 'نسخ'}</span>
      </button>
    </div>
  );
}

/** Bank details as text with copy buttons, plus the bank's own RIB image to check them against. */
export function BankAccounts() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {BANK_ACCOUNTS.map(b => (
        <BrandCard key={b.code} className="p-5">
          <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold-ink)]"><Landmark className="h-5 w-5" /></span>
            {b.name}
          </h3>
          <CopyLine label="RIB" value={b.rib} />
          <CopyLine label="IBAN" value={b.iban} />
          {b.swift && <CopyLine label="SWIFT" value={b.swift} />}
          <div className="border-t border-[var(--line)] pt-3">
            <p className="text-xs text-[var(--ink-soft)]">صاحب الحساب</p>
            <p dir="ltr" className="text-right text-[15px] font-bold">{b.holder}</p>
          </div>
          <figure className="mt-4">
            <figcaption className="mb-2 text-sm text-[var(--ink-soft)]">صورة الـ RIB الأصلية: تأكد من تطابق الأرقام قبل التحويل</figcaption>
            <img src={b.image} alt={`صورة RIB ${b.name}`} className="w-full rounded-2xl border border-[var(--line)]" />
          </figure>
        </BrandCard>
      ))}
    </div>
  );
}

/** Agencies where the student pays in cash to the owner's name. */
export function CashAgencies() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {CASH_AGENCIES.map(a => (
        <BrandCard key={a.code} className="p-5">
          <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--mint-soft)] text-[var(--mint-ink)]"><Banknote className="h-5 w-5" /></span>
            {a.name} <span dir="ltr" className="text-sm font-semibold text-[var(--ink-soft)]">{a.latin}</span>
          </h3>
          <CopyLine label="اسم المستفيد" value={a.holder} keepSpaces />
          <p className="border-t border-[var(--line)] pt-3 text-sm text-[var(--ink-soft)]">أرسل المبلغ من أقرب وكالة إلى هذا الاسم، واحتفظ بالوصل: يجب أن يظهر فيه رمز التحويل.</p>
        </BrandCard>
      ))}
    </div>
  );
}

/** Where the student's request stands. Nothing to show when there is none. */
export function RequestStatus({ request, onResend }: { request: PaymentRequestState; onResend: () => void }) {
  if (request.state === 'NONE') return null;
  const plan = request.planName ? PLAN_AR[request.planName] : '';
  const view = {
    PENDING: { icon: Clock, tone: 'bg-[var(--gold-soft)]', title: 'طلبك قيد المراجعة', text: 'توصلنا بطلبك. سنراجعه خلال 24 ساعة، وسيتم تفعيل حسابك مباشرة بعد التأكد من التحويل.' },
    ACCEPTED: { icon: CheckCircle2, tone: 'bg-[var(--mint-soft)]', title: 'تم تفعيل اشتراكك', text: 'تم تأكيد التحويل، ويمكنك الآن الوصول إلى جميع الدورات. تعلّم ممتع!' },
    REFUSED: { icon: XCircle, tone: 'bg-[var(--coral-soft)]', title: 'لم يتم قبول طلبك', text: 'يمكنك تصحيح المشكلة وإرسال وصل جديد، أو التواصل معنا عبر واتساب.' },
  }[request.state];
  const Icon = view.icon;
  return (
    <section role="status" className={`mx-auto mb-10 flex max-w-4xl flex-col gap-4 rounded-[28px] p-6 sm:flex-row sm:items-start ${view.tone}`}>
      <Icon className="h-9 w-9 shrink-0" />
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-2xl font-bold">{view.title}</h2>
        <p className="mt-1">{view.text}</p>
        {request.state === 'REFUSED' && request.refusalReason && (
          <p className="mt-3 rounded-2xl bg-white p-3"><b>السبب: </b><bdi className="whitespace-pre-wrap break-words">{request.refusalReason}</bdi></p>
        )}
        {plan && <p className="mt-3 text-sm font-bold">{plan} · {Number(request.amount)} درهم</p>}
      </div>
      {request.state === 'REFUSED' && <PressButton size="sm" onClick={onResend}>إرسال وصل جديد</PressButton>}
    </section>
  );
}

const field = 'mt-2 h-12 w-full rounded-2xl border border-[var(--line)] bg-white px-4 text-[16px] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]';
const choice = (on: boolean) => `rounded-2xl border-2 p-4 text-start transition ${on
  ? 'border-[var(--gold)] bg-[var(--gold-soft)]' : 'border-[var(--line)] bg-white hover:border-[var(--gold)]'}`;

/** "I sent the transfer": the button, then a short form with the receipt. */
export function TransferForm({ plan, onPlan, prices, open, onOpen, onSent }: {
  plan: PlanKey;
  onPlan: (plan: PlanKey) => void;
  prices: Record<PlanKey, number>;
  open: boolean;
  onOpen: () => void;
  onSent: (state: PaymentRequestState) => void;
}) {
  const [bank, setBank] = useState('');
  const [phone, setPhone] = useState('');
  const [receipt, setReceipt] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get('/profile').then(r => setPhone(p => p || r.data?.data?.phone || '')).catch(() => { /* typed by hand */ });
  }, []);

  const pickFile = (file?: File) => {
    if (!file) return;
    setError('');
    if (!RECEIPT_TYPES.includes(file.type)) return setError('نوع الملف غير مقبول. أرسل صورة JPG أو PNG أو ملف PDF.');
    if (file.type === 'application/pdf' && file.size > MAX_RECEIPT_BYTES) return setError('حجم الملف كبير. الحد الأقصى 5 ميغابايت.');
    setReceipt(file);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    if (!bank) return setError('المرجو اختيار طريقة الدفع.');
    if (!/^\+?\d{9,15}$/.test(phone.replace(/[\s().-]/g, ''))) return setError('رقم الهاتف غير صحيح.');
    if (!receipt) return setError('المرجو إرفاق وصل التحويل.');
    setError('');
    setSending(true);
    try {
      onSent(await paymentRequestService.submit({ planName: plan, bank, phone, receipt }));
    } catch (e: any) {
      const status = e?.response?.status;
      setError(status === 400 ? e.response.data?.message : 'تعذّر إرسال الطلب. تحقق من اتصالك ثم حاول مرة أخرى.');
      // The request may have been saved although the answer was lost, or sent from another device
      paymentRequestService.current().then(s => { if (s.state === 'PENDING') onSent(s); }).catch(() => { /* keep the error */ });
    } finally {
      setSending(false);
    }
  };

  if (!open) {
    return (
      <div className="mt-8 text-center">
        <PressButton size="lg" onClick={onOpen}><Send className="h-5 w-5" />لقد أرسلت التحويل</PressButton>
        <p className="mt-4 text-sm text-[var(--ink-soft)]">بعد إرسال المبلغ، اضغط هنا وأرفق الوصل. نراجع الطلب خلال 24 ساعة.</p>
      </div>
    );
  }

  return (
    <BrandCard className="mx-auto mt-8 max-w-2xl p-5 sm:p-8">
      <form onSubmit={submit} noValidate className="space-y-6">
        <h3 className="font-display text-2xl font-bold">تأكيد التحويل</h3>
        <fieldset>
          <legend className="font-bold">الباقة</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {(['NORMAL', 'VIP'] as const).map(key => (
              <button key={key} type="button" aria-pressed={plan === key} onClick={() => onPlan(key)} className={choice(plan === key)}>
                <span className="block font-bold">{PLAN_AR[key]}</span>
                <span className="text-sm text-[var(--ink-soft)]">{Number(prices[key])} درهم</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-bold">أين أرسلت المبلغ؟</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {[...BANK_ACCOUNTS, ...CASH_AGENCIES].map(b => (
              <button key={b.code} type="button" aria-pressed={bank === b.code} onClick={() => setBank(b.code)} className={`${choice(bank === b.code)} font-bold`}>{b.name}</button>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="font-bold">رقم الهاتف</span>
          <input type="tel" dir="ltr" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="06 12 34 56 78" className={field} />
        </label>
        <div>
          <p className="font-bold">وصل التحويل</p>
          {isCashAgency(bank) && <p className="mt-1 text-sm text-[var(--ink-soft)]">تأكد أن رمز التحويل واضح في الصورة، فبدونه لا يمكننا استلام المبلغ.</p>}
          <input ref={fileInput} id="receipt" type="file" accept={RECEIPT_TYPES.join(',')} className="sr-only" aria-label="وصل التحويل"
            onChange={e => { pickFile(e.target.files?.[0]); e.target.value = ''; }} />
          <button type="button" onClick={() => fileInput.current?.click()}
            className="mt-2 flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[var(--line)] p-6 hover:border-[var(--gold)]">
            {receipt ? <FileText className="h-6 w-6 shrink-0 text-[var(--mint)]" /> : <Upload className="h-6 w-6 shrink-0 text-[var(--ink-soft)]" />}
            <span className="min-w-0 text-start">
              <bdi className="block truncate font-bold">{receipt ? receipt.name : 'أضف صورة أو ملف PDF'}</bdi>
              <span className="text-xs text-[var(--ink-soft)]">{receipt ? 'اضغط لتغيير الملف' : 'JPG أو PNG أو PDF، حتى 5 ميغابايت'}</span>
            </span>
          </button>
        </div>
        {error && <p role="alert" className="rounded-2xl bg-[var(--coral-soft)] p-3 font-bold text-[var(--coral-ink)]">{error}</p>}
        <PressButton type="submit" size="lg" className="w-full" disabled={sending}>
          {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          {sending ? 'جارٍ الإرسال...' : 'إرسال الطلب'}
        </PressButton>
      </form>
    </BrandCard>
  );
}
