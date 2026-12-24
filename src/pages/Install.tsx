import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Copy, Download, Ellipsis, EllipsisVertical, Share, SquarePlus } from 'lucide-react';
import logo from '@/assets/logo.jpg';
import { BrandCard, BrandPage, PressButton, pressClass } from '@/components/brand/brand';
import { promptInstall, useInstall } from '@/lib/install';
import { LANGS, type Lang } from './landing/copy';
import { rise } from './landing/motion';
import { saveLang, savedLang } from './landing/prefs';
import { track } from './landing/track';

const PAGE_URL = 'https://www.bcltacademy.com/install';

// Button names follow the Apple and Chrome help pages in each language (checked December 2026).
const TEXT = {
  ar: {
    title: 'ثبّت BCLT على هاتفك',
    sub: 'أيقونة على شاشتك الرئيسية، ودروسك بلمسة واحدة. مجاني، بدون متجر التطبيقات.',
    tabs: { ios: 'iPhone', android: 'Android' },
    install: 'تثبيت التطبيق',
    manual: 'أو ثبّته يدويًا',
    ios: {
      share: ['اضغط على زر «مشاركة» في المتصفح', 'لا تراه؟ اضغط أولًا على زر القائمة بجانب عنوان الموقع.'],
      add: ['انزل في القائمة واختر «إضافة إلى الشاشة الرئيسية»', ''],
      confirm: ['اترك «فتح كتطبيق ويب» مفعّلًا، ثم اضغط «إضافة»', ''],
      login: ['افتح BCLT من شاشتك الرئيسية وسجّل الدخول', 'مرة واحدة فقط: التطبيق لا يستعمل تسجيل الدخول الموجود في المتصفح.'],
    },
    android: {
      menu: ['افتح قائمة المتصفح (النقاط الثلاث)', ''],
      add: ['اختر «التثبيت وإنشاء اختصار»', 'في بعض الهواتف: «إضافة إلى الشاشة الرئيسية».'],
      confirm: ['اضغط «تثبيت»', ''],
      open: ['افتح BCLT من شاشتك الرئيسية', ''],
    },
    labels: { share: 'مشاركة', addHome: 'إضافة إلى الشاشة الرئيسية', webApp: 'فتح كتطبيق ويب', add: 'إضافة', androidAdd: 'التثبيت وإنشاء اختصار', androidInstall: 'تثبيت' },
    inApp: { title: 'افتح هذه الصفحة في المتصفح أولًا', text: 'لا يمكن التثبيت من داخل إنستغرام أو فيسبوك. انسخ الرابط، ثم الصقه في Safari على iPhone أو Chrome على Android.', copy: 'نسخ الرابط', copied: 'تم النسخ' },
    desktop: { title: 'افتح الصفحة على هاتفك', text: 'وجّه كاميرا هاتفك نحو الرمز، ثم اتبع الخطوات.', qr: 'رمز QR لصفحة التثبيت' },
    done: { title: 'التطبيق مثبّت', text: 'ستجد أيقونة BCLT على شاشتك الرئيسية.', cta: 'اذهب إلى دوراتي' },
  },
  fr: {
    title: 'Installez BCLT sur votre téléphone',
    sub: "Une icône sur l'écran d'accueil et vos cours en un geste. Gratuit, sans passer par un store.",
    tabs: { ios: 'iPhone', android: 'Android' },
    install: "Installer l'application",
    manual: 'Ou installez-la à la main',
    ios: {
      share: ['Touchez « Partager » dans le navigateur', "Vous ne le voyez pas ? Touchez d'abord le bouton de menu à côté de l'adresse du site."],
      add: ["Faites défiler et choisissez « Sur l'écran d'accueil »", ''],
      confirm: ['Laissez « Ouvrir comme app web » activé, puis touchez « Ajouter »', ''],
      login: ["Ouvrez BCLT depuis l'écran d'accueil et connectez-vous", "Une seule fois : l'application n'utilise pas la connexion du navigateur."],
    },
    android: {
      menu: ['Ouvrez le menu du navigateur (trois points)', ''],
      add: ['Choisissez « Installer et créer un raccourci »', "Sur certains téléphones : « Ajouter à l'écran d'accueil »."],
      confirm: ['Touchez « Installer »', ''],
      open: ["Ouvrez BCLT depuis l'écran d'accueil", ''],
    },
    labels: { share: 'Partager', addHome: "Sur l'écran d'accueil", webApp: 'Ouvrir comme app web', add: 'Ajouter', androidAdd: 'Installer et créer un raccourci', androidInstall: 'Installer' },
    inApp: { title: "Ouvrez d'abord cette page dans le navigateur", text: "L'installation ne marche pas depuis Instagram ou Facebook. Copiez le lien, puis collez-le dans Safari sur iPhone ou Chrome sur Android.", copy: 'Copier le lien', copied: 'Lien copié' },
    desktop: { title: 'Ouvrez la page sur votre téléphone', text: "Visez le code avec l'appareil photo du téléphone, puis suivez les étapes.", qr: "Code QR de la page d'installation" },
    done: { title: "L'application est installée", text: "L'icône BCLT est sur votre écran d'accueil.", cta: 'Aller à mes cours' },
  },
  en: {
    title: 'Install BCLT on your phone',
    sub: 'An icon on your home screen and your lessons one tap away. Free, no app store needed.',
    tabs: { ios: 'iPhone', android: 'Android' },
    install: 'Install the app',
    manual: 'Or install it by hand',
    ios: {
      share: ['Tap Share in your browser', "Can't see it? Tap the menu button next to the site's address first."],
      add: ['Scroll down and choose Add to Home Screen', ''],
      confirm: ['Leave Open as Web App on, then tap Add', ''],
      login: ['Open BCLT from your home screen and log in', "Only once: the app doesn't share the browser's login."],
    },
    android: {
      menu: ['Open the browser menu (three dots)', ''],
      add: ['Choose Install and create shortcut', 'On some phones: Add to Home screen.'],
      confirm: ['Tap Install', ''],
      open: ['Open BCLT from your home screen', ''],
    },
    labels: { share: 'Share', addHome: 'Add to Home Screen', webApp: 'Open as Web App', add: 'Add', androidAdd: 'Install and create shortcut', androidInstall: 'Install' },
    inApp: { title: 'Open this page in your browser first', text: "Installing doesn't work inside Instagram or Facebook. Copy the link, then paste it into Safari on iPhone or Chrome on Android.", copy: 'Copy the link', copied: 'Link copied' },
    desktop: { title: 'Open this page on your phone', text: "Point your phone's camera at the code, then follow the steps.", qr: 'QR code of the install page' },
    done: { title: 'The app is installed', text: 'The BCLT icon is on your home screen.', cta: 'Go to my courses' },
  },
} satisfies Record<Lang, unknown>;

/** What the student will see on the phone: a menu row with its label and icon. */
const Row = ({ label, icon }: { label: string; icon: ReactNode }) => (
  <span className="flex items-center justify-between gap-3 rounded-xl bg-[var(--cream)] px-3.5 py-2.5 text-[15px] font-semibold ring-1 ring-black/5">
    {label}<span className="text-[var(--brand)]">{icon}</span>
  </span>
);

const HomeIcon = () => (
  <span className="inline-flex flex-col items-center gap-1">
    <img src="/icons/icon-192x192.png" alt="" className="h-14 w-14 rounded-[14px] shadow-sm" />
    <span className="text-xs font-semibold">BCLT</span>
  </span>
);

function Steps({ steps }: { steps: { text: string[]; visual: ReactNode }[] }) {
  return (
    <ol className="grid gap-6">
      {steps.map(({ text: [main, note], visual }, i) => (
        <li key={main} className="flex gap-3.5">
          <span className="font-display grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--gold-soft)] text-lg font-extrabold text-[var(--gold-ink)]">{i + 1}</span>
          <div className="min-w-0 flex-1 pt-1">
            <p className="text-[17px] font-bold leading-snug">{main}</p>
            {note && <p className="mt-1 text-[15px] leading-relaxed text-[var(--ink-soft)]">{note}</p>}
            <div className="mt-3">{visual}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Public guide: put BCLT on the phone's home screen, with the steps for the visitor's own device. */
export default function Install() {
  const { installed, canPrompt, platform } = useInstall();
  const [lang, setLangState] = useState<Lang>(savedLang);
  const [tab, setTab] = useState<'ios' | 'android'>(platform === 'android' ? 'android' : 'ios');
  const [copied, setCopied] = useState(false);
  const t = TEXT[lang];
  const { labels } = t;

  useEffect(() => {
    const previous = document.title;
    document.title = `${t.title} · BCLT Academy`;
    return () => { document.title = previous; };
  }, [t.title]);

  const install = async () => track('install_prompt', { accepted: await promptInstall() });
  const copy = async () => {
    try { await navigator.clipboard.writeText(PAGE_URL); setCopied(true); } catch { /* the address stays visible and selectable */ }
  };

  const icon = 'h-5 w-5';
  const steps = tab === 'ios' ? [
    { text: t.ios.share, visual: (
      <div className="flex gap-2">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--cream)] text-[var(--brand)] ring-1 ring-black/5"><Ellipsis className={icon} /></span>
        <div className="flex-1"><Row label={labels.share} icon={<Share className={icon} />} /></div>
      </div>) },
    { text: t.ios.add, visual: <Row label={labels.addHome} icon={<SquarePlus className={icon} />} /> },
    { text: t.ios.confirm, visual: (
      <div className="grid gap-2">
        <Row label={labels.webApp} icon={<span className="flex h-6 w-10 justify-end rounded-full bg-[var(--mint)] p-0.5"><span className="h-5 w-5 rounded-full bg-[#fff]" /></span>} />
        <span className="justify-self-end rounded-full bg-[var(--brand-soft)] px-4 py-1.5 text-sm font-bold text-[var(--brand)]">{labels.add}</span>
      </div>) },
    { text: t.ios.login, visual: <HomeIcon /> },
  ] : [
    { text: t.android.menu, visual: <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--cream)] text-[var(--brand)] ring-1 ring-black/5"><EllipsisVertical className={icon} /></span> },
    { text: t.android.add, visual: <Row label={labels.androidAdd} icon={<Download className={icon} />} /> },
    { text: t.android.confirm, visual: <span className="inline-block rounded-full bg-[var(--brand-soft)] px-4 py-1.5 text-sm font-bold text-[var(--brand)]">{labels.androidInstall}</span> },
    { text: t.android.open, visual: <HomeIcon /> },
  ];

  const pill = (active: boolean) => `rounded-full transition ${active ? 'bg-[var(--ink)] text-white' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'}`;

  return (
    <BrandPage>
      <div dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang} className="mx-auto max-w-lg px-4 pb-16 sm:px-5">
        <header className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logo} alt="BCLT Academy" className="h-9 w-9 rounded-xl object-cover" />
            <span className="font-display hidden text-lg font-bold sm:inline">BCLT Academy</span>
          </Link>
          <div role="radiogroup" aria-label="Language" className="flex rounded-full bg-white p-1 text-sm font-semibold ring-1 ring-black/5">
            {LANGS.map(l => (
              <button key={l.id} role="radio" aria-checked={lang === l.id} onClick={() => { setLangState(l.id); saveLang(l.id); }}
                className={`h-7 min-w-9 px-2.5 ${pill(lang === l.id)}`}>{l.label}</button>
            ))}
          </div>
        </header>

        <motion.div {...rise} className="pt-6 text-center">
          <img src="/icons/icon-192x192.png" alt="" className="mx-auto h-20 w-20 rounded-[20px] shadow-[0_18px_36px_-16px_rgba(78,106,136,.6)]" />
          <h1 className="font-display mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">{t.title}</h1>
          <p className="mx-auto mt-3 max-w-md text-[17px] leading-relaxed text-[var(--ink-soft)]">{t.sub}</p>
        </motion.div>

        {installed ? (
          <BrandCard className="mt-8 p-6 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[var(--mint-soft)] text-[var(--mint-ink)]"><Check className="h-6 w-6" /></span>
            <h2 className="font-display mt-4 text-2xl font-extrabold">{t.done.title}</h2>
            <p className="mt-1 text-[var(--ink-soft)]">{t.done.text}</p>
            <Link to="/app" className={`${pressClass('gold')} mt-5`}>{t.done.cta}</Link>
          </BrandCard>
        ) : platform === 'in-app' ? (
          <BrandCard className="mt-8 p-6">
            <h2 className="font-display text-2xl font-extrabold">{t.inApp.title}</h2>
            <p className="mt-2 leading-relaxed text-[var(--ink-soft)]">{t.inApp.text}</p>
            <p dir="ltr" className="mt-4 select-all break-all rounded-xl bg-[var(--cream)] px-3.5 py-2.5 text-sm font-semibold ring-1 ring-black/5">{PAGE_URL}</p>
            <PressButton onClick={copy} className="mt-4 w-full">
              {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />} {copied ? t.inApp.copied : t.inApp.copy}
            </PressButton>
          </BrandCard>
        ) : (
          <>
            {platform === 'desktop' && (
              <BrandCard className="mt-8 flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:text-start">
                <img src="/install-qr.svg" alt={t.desktop.qr} className="h-40 w-40 shrink-0 rounded-2xl ring-1 ring-black/5" />
                <div>
                  <h2 className="font-display text-2xl font-extrabold">{t.desktop.title}</h2>
                  <p className="mt-2 leading-relaxed text-[var(--ink-soft)]">{t.desktop.text}</p>
                </div>
              </BrandCard>
            )}
            {platform === 'android' && canPrompt && (
              <div className="mt-8 text-center">
                <PressButton size="lg" onClick={install} className="w-full"><Download className="h-5 w-5" /> {t.install}</PressButton>
                <p className="mt-8 font-semibold text-[var(--ink-soft)]">{t.manual}</p>
              </div>
            )}
            <BrandCard className={`${platform === 'android' && canPrompt ? 'mt-3' : 'mt-8'} p-5 sm:p-6`}>
              <div role="radiogroup" aria-label="iPhone / Android" className="mb-6 grid grid-cols-2 rounded-full bg-[var(--cream)] p-1 text-[15px] font-bold ring-1 ring-black/5">
                {(['ios', 'android'] as const).map(p => (
                  <button key={p} role="radio" aria-checked={tab === p} onClick={() => setTab(p)} className={`h-10 ${pill(tab === p)}`}>{t.tabs[p]}</button>
                ))}
              </div>
              <Steps steps={steps} />
            </BrandCard>
          </>
        )}
      </div>
    </BrandPage>
  );
}
