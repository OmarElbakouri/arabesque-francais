import { HelpCircle, MessageCircle } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { BrandPage, PageHeader, pressClass } from '@/components/brand/brand';
import { COPY } from '@/pages/landing/copy';

const WHATSAPP = '212657507364';

// Facts only: the landing's FAQ, plus what the plans page and the platform really offer.
const faqs: { q: string; a: string }[] = [
  ...COPY.ar.faq.items,
  { q: 'كيف أدفع الاشتراك؟', a: 'دفعة واحدة: 1000 درهم للعادي أو 1500 درهم لـ VIP، بتحويل بنكي أو بالتواصل معنا عبر واتساب. تجد التفاصيل في صفحة الاشتراكات بعد تسجيل الدخول.' },
  { q: 'هل تنتهي صلاحية الأرصدة؟', a: 'لا. جلسات الأستاذ أنس ومجموعات التمارين التي في رصيدك لا تنتهي صلاحيتها.' },
  { q: 'هل هناك حصص مباشرة؟', a: 'نعم، حصص مباشرة مع الأستاذ عبر Zoom أو Google Meet تجدها في صفحة «البث المباشر». بعض الحصص مخصّصة لاشتراك العادي أو VIP.' },
  { q: 'كيف أتواصل معكم؟', a: 'عبر واتساب، وسنجيبك في أقرب وقت.' },
];

export default function FAQ() {
  return (
    <BrandPage>
      <div dir="rtl" className="mx-auto max-w-3xl px-4 pb-20 pt-6 sm:px-5 sm:pt-12">
        <div className="mb-8 flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[var(--gold)] text-[var(--ink)] shadow-[0_5px_0_var(--gold-deep)]">
            <HelpCircle className="h-7 w-7" />
          </span>
          <PageHeader title="الأسئلة الشائعة" sub="أجوبة قصيرة عن الدورات والأستاذ أنس والاشتراكات." />
        </div>

        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.q} value={`item-${index}`}
              className="rounded-[24px] border-0 bg-white px-5 ring-1 ring-black/5 data-[state=open]:ring-[var(--gold)]">
              <AccordionTrigger className="text-right text-[17px] font-bold hover:no-underline">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-[15px] leading-relaxed text-[var(--ink-soft)]">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-8 flex flex-col items-center gap-3 rounded-[28px] bg-[var(--mint-soft)] p-6 text-center">
          <p className="font-bold text-[var(--mint-ink)]">لم تجد جوابك؟</p>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className={pressClass('mint')}>
            <MessageCircle className="h-4 w-4" /> تواصل معنا عبر واتساب
          </a>
        </div>
      </div>
    </BrandPage>
  );
}
