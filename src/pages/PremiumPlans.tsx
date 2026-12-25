import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Crown, Check, Sparkles, Brain, Mic, MessageCircle, ArrowRight, Infinity as InfinityIcon, Wallet, BookOpen } from "lucide-react";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { BrandPage, pressClass } from "@/components/brand/brand";
import { COPY } from "@/pages/landing/copy";
import { rise } from "@/pages/landing/motion";
import { BankAccounts, CashAgencies, PLAN_AR, RequestStatus, TransferForm } from "@/components/BankTransfer";
import { paymentRequestService, type PaymentRequestState, type PlanKey } from "@/services/paymentRequestService";

const DEFAULT_WHATSAPP = "212657507364";

// Same plans and features as the landing's pricing block (one source of truth: landing/copy.ts).
const PRICING = COPY.ar.pricing;
const [, NORMAL, VIP] = PRICING.plans;

export default function PremiumPlans() {
    const navigate = useNavigate();
    const plan = useAuthStore(s => s.user?.plan) || "FREE";
    const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_WHATSAPP);

    useEffect(() => {
        // Fetch the referring commercial's WhatsApp number, if the student has one
        const fetchCommercialWhatsApp = async () => {
            try {
                const token = localStorage.getItem("jwt_token");
                if (!token) return;
                const response = await api.get("/profile/commercial-whatsapp");
                if (response.data?.data?.whatsapp) {
                    // Format phone number (remove spaces, ensure it starts without +)
                    let phone = response.data.data.whatsapp.replace(/[\s+-]/g, "");
                    if (!phone.startsWith("212")) {
                        phone = "212" + phone.replace(/^0/, "");
                    }
                    setWhatsappNumber(phone);
                }
            } catch (error) {
                console.error("Failed to fetch commercial WhatsApp:", error);
            }
        };
        fetchCommercialWhatsApp();
    }, []);

    // Bank transfer request. Null while loading or if the call fails: the page then falls back to WhatsApp.
    const [request, setRequest] = useState<PaymentRequestState | null>(null);
    const [chosen, setChosen] = useState<PlanKey>("NORMAL");
    const [formOpen, setFormOpen] = useState(false);
    const top = useRef<HTMLDivElement>(null);
    const transfer = useRef<HTMLElement>(null);

    const loadRequest = useCallback(async () => {
        try {
            const next = await paymentRequestService.current();
            setRequest(next);
            if (next.currentPlan !== (useAuthStore.getState().user?.plan || "FREE")) useAuthStore.getState().fetchUserPlan();
        } catch (error) {
            console.error("Failed to load the payment request:", error);
        }
    }, []);
    const waiting = request?.state === "PENDING";
    useEffect(() => {
        loadRequest();
        const onVisible = () => { if (document.visibilityState === "visible") loadRequest(); };
        document.addEventListener("visibilitychange", onVisible);
        // While a request is being checked, show the answer without a reload
        const timer = waiting ? window.setInterval(onVisible, 60_000) : undefined;
        return () => { document.removeEventListener("visibilitychange", onVisible); window.clearInterval(timer); };
    }, [loadRequest, waiting]);

    const goToTransfer = (key: PlanKey, open = false) => {
        setChosen(key);
        if (open) setFormOpen(true);
        transfer.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    const canSubmit = !!request?.canSubmit;

    const wa = (text?: string) => `https://wa.me/${whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
    const cards = [
        { key: "NORMAL" as const, p: NORMAL, best: false, href: wa("مرحبا، أريد الاشتراك في الباقة العادية (1000 درهم)"), cta: "ابدأ الآن بـ 1000 درهم" },
        { key: "VIP" as const, p: VIP, best: true, href: wa("مرحبا، أريد الاشتراك في باقة VIP (1500 درهم)"), cta: "انضم لـ VIP بـ 1500 درهم" },
    ];
    const why = [
        { icon: Brain, tone: "bg-[var(--brand-soft)] text-[var(--brand)]", title: "المساعد الذكي", text: "احصل على إجابات فورية لأسئلتك حول القواعد والمفردات في أي وقت 24/7" },
        { icon: Sparkles, tone: "bg-[var(--gold-soft)] text-[var(--gold-deep)]", title: "Quiz IA", text: "تمارين ذكية مولدة تلقائياً تتكيف مع مستواك واهتماماتك" },
        { icon: Mic, tone: "bg-[var(--mint-soft)] text-[var(--mint)]", title: "Quiz Vocal", text: "تدرب على النطق مع تصحيح فوري وتقييم دقيق لأدائك" },
    ];
    const phone = whatsappNumber.startsWith("212") ? `+${whatsappNumber.slice(0, 3)} ${whatsappNumber.slice(3)}` : whatsappNumber;

    return (
        <BrandPage>
            <div ref={top} dir="rtl" className="mx-auto max-w-5xl px-4 sm:px-5 pb-16">
                <div className="pt-6">
                    <button type="button" onClick={() => navigate(-1)} className={pressClass("white", "sm")}>
                        <ArrowRight className="h-4 w-4" />
                        رجوع
                    </button>
                </div>

                {/* Hero */}
                <section className="pt-8 pb-10 text-center">
                    <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight">
                        ارتقِ بمستواك مع <span className="text-[var(--gold-deep)]">الباقات المميزة</span>
                    </h1>
                    <p className="mt-4 text-lg text-[var(--ink-soft)] max-w-2xl mx-auto">
                        احصل على وصول كامل لجميع الدروس والتمارين وميزات الذكاء الاصطناعي المتقدمة
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                        {[
                            { icon: BookOpen, label: "جميع الدورات" },
                            { icon: InfinityIcon, label: PRICING.sub },
                            { icon: Wallet, label: PRICING.oneTime },
                        ].map(({ icon: Icon, label }) => (
                            <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold ring-1 ring-black/5">
                                <Icon className="h-4 w-4 text-[var(--mint)]" />
                                {label}
                            </span>
                        ))}
                    </div>
                </section>

                {request && <RequestStatus request={request} onResend={() => goToTransfer(request.planName ?? "NORMAL", true)} />}

                {/* Plans */}
                <section className="grid items-start gap-5 md:grid-cols-2 max-w-4xl mx-auto">
                    {cards.map(({ key, p, best, href, cta }, i) => {
                        const current = plan === key;
                        return (
                            <motion.div key={key} {...rise} transition={{ ...rise.transition, delay: i * .08 }}
                                className={`relative rounded-[28px] p-6 sm:p-7 ${best ? "bg-[var(--ink)] text-white shadow-[0_30px_60px_-25px_rgba(29,42,58,.6)]" : "bg-white ring-1 ring-black/5"}`}>
                                {best && (
                                    <span className="absolute -top-3 start-6 inline-flex items-center gap-1 rounded-full bg-[var(--gold)] px-3 py-1 text-xs font-bold text-[var(--ink)]">
                                        <Crown className="h-3.5 w-3.5" />{PRICING.best}
                                    </span>
                                )}
                                {current && (
                                    <span className={`absolute -top-3 end-6 rounded-full px-3 py-1 text-xs font-bold ${best ? "bg-white text-[var(--ink)]" : "bg-[var(--mint)] text-white"}`}>
                                        باقتك الحالية
                                    </span>
                                )}
                                <h2 className="font-display text-xl font-bold">{key === "VIP" ? "باقة VIP" : "الباقة العادية"}</h2>
                                <p className="mt-3 flex items-baseline gap-1.5">
                                    <span className="font-display text-5xl font-extrabold">{p.price}</span>
                                    <span className={best ? "text-white/70" : "text-[var(--ink-soft)]"}>{PRICING.currency}</span>
                                </p>
                                <p className={`mt-1 text-sm ${best ? "text-white/70" : "text-[var(--ink-soft)]"}`}>{PRICING.oneTime}</p>
                                <ul className="mt-6 space-y-3 text-[15px]">
                                    {p.features.map(f => (
                                        <li key={f} className="flex items-start gap-2.5">
                                            <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${best ? "bg-[var(--gold)]" : "bg-[var(--mint-soft)]"}`}>
                                                <Check className={`h-3 w-3 ${best ? "text-[var(--ink)]" : "text-[var(--mint)]"}`} />
                                            </span>
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                {canSubmit ? (
                                    <>
                                        <button type="button" onClick={() => goToTransfer(key)}
                                            className={`${pressClass(best ? "gold" : "white", "md")} mt-8 w-full py-3.5`}>
                                            {best ? <Crown className="h-5 w-5" /> : <Wallet className="h-5 w-5" />}
                                            {cta}
                                        </button>
                                        <a href={href} target="_blank" rel="noopener noreferrer"
                                            className={`mt-4 flex items-center justify-center gap-1.5 text-sm font-semibold hover:underline ${best ? "text-white/80" : "text-[var(--ink-soft)]"}`}>
                                            <MessageCircle className="h-4 w-4" />
                                            أو تواصل معنا عبر واتساب
                                        </a>
                                    </>
                                ) : !waiting && plan !== key && plan !== "VIP" && (
                                    <a href={href} target="_blank" rel="noopener noreferrer"
                                        className={`${pressClass(best ? "gold" : "white", "md")} mt-8 w-full py-3.5`}>
                                        {best ? <Crown className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
                                        {cta}
                                    </a>
                                )}
                            </motion.div>
                        );
                    })}
                </section>

                {/* Where to send the money */}
                <section ref={transfer} className="mt-20 scroll-mt-24">
                    <div className="text-center mb-10">
                        <h2 className="font-display text-3xl md:text-4xl font-bold">معلومات <span className="text-[var(--gold-deep)]">الدفع</span></h2>
                        <p className="mt-3 text-[var(--ink-soft)] max-w-2xl mx-auto">اختر الطريقة التي تناسبك: تحويل بنكي، أو إرسال المبلغ نقداً عبر كاش بلوس أو وفاكاش</p>
                        {canSubmit && request && (
                            <p className="mt-4 inline-block rounded-full bg-[var(--gold-soft)] px-5 py-2 font-bold">
                                {PLAN_AR[chosen]}: {Number(request.prices[chosen])} {PRICING.currency}
                            </p>
                        )}
                    </div>
                    <h3 className="mb-4 font-display text-xl font-bold">تحويل بنكي</h3>
                    <BankAccounts />
                    <h3 className="mb-4 mt-10 font-display text-xl font-bold">إرسال نقدي عبر وكالة</h3>
                    <CashAgencies />
                    {canSubmit && request && (
                        <TransferForm plan={chosen} onPlan={setChosen} prices={request.prices} open={formOpen} onOpen={() => setFormOpen(true)}
                            onSent={next => { setRequest(next); setFormOpen(false); top.current?.scrollIntoView({ behavior: "smooth" }); }} />
                    )}
                </section>

                {/* Why VIP */}
                <section className="mt-20">
                    <div className="text-center mb-10">
                        <h2 className="font-display text-3xl md:text-4xl font-bold">لماذا تختار <span className="text-[var(--gold-deep)]">باقة VIP؟</span></h2>
                        <p className="mt-3 text-[var(--ink-soft)] max-w-2xl mx-auto">نفس الدورات، مع جلسات وتمارين أكثر كل يوم لتسريع تعلّمك.</p>
                    </div>
                    <div className="grid gap-5 md:grid-cols-3">
                        {why.map(({ icon: Icon, tone, title, text }) => (
                            <div key={title} className="rounded-[28px] bg-white p-6 text-center ring-1 ring-black/5">
                                <div className={`mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl ${tone}`}>
                                    <Icon className="h-7 w-7" />
                                </div>
                                <h3 className="font-display text-lg font-bold mb-1.5">{title}</h3>
                                <p className="text-[var(--ink-soft)] text-[15px]">{text}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Final CTA */}
                <section className="mt-20">
                    <div className="rounded-[32px] bg-[var(--gold-soft)] p-8 md:p-12 text-center">
                        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--gold)] text-[var(--ink)]">
                            <Crown className="h-7 w-7" />
                        </div>
                        <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">مستعد للارتقاء بمستواك؟</h2>
                        <p className="text-[var(--ink-soft)] mb-7 text-lg">{PRICING.sub}</p>
                        <a href={wa()} target="_blank" rel="noopener noreferrer" className={pressClass("gold", "lg")}>
                            <MessageCircle className="h-5 w-5" />
                            تواصل عبر الواتساب
                        </a>
                    </div>
                    <p className="mt-8 text-center text-[var(--ink-soft)]">
                        هل لديك أسئلة؟ تواصل معنا:{" "}
                        <a href={wa()} target="_blank" rel="noopener noreferrer" dir="ltr" className="font-bold text-[var(--mint)] hover:underline">{phone}</a>
                    </p>
                </section>
            </div>
        </BrandPage>
    );
}
