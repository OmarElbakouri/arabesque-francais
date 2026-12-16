import { useState } from 'react';
import { Link } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { AudioLines, Play, X } from 'lucide-react';
import type { Lang } from './copy';
import { track } from './track';

const labels = {
  ar: { play: 'شاهد الجولة', start: 'اختر مجالك وابدأ اختبار تحديد المستوى', close: 'إغلاق', info: 'شرح بالفرنسية بصوت مولّد بالذكاء الاصطناعي', error: 'تعذّر تشغيل الفيديو.' },
  fr: { play: 'Voir la visite', start: 'Commencer le test de niveau', close: 'Fermer', info: 'Narration en français avec une voix de synthèse', error: 'Vidéo indisponible.' },
  en: { play: 'Take a tour', start: 'Start the placement test', close: 'Close', info: 'French narration with an AI-generated voice', error: 'Video unavailable.' },
};
const tracks = { ar: 'العربية', fr: 'Français', en: 'English' };

export function Showcase({ promo, lang, open, setOpen, signedIn }: {
  promo: string; signedIn: boolean; lang: Lang; open: boolean; setOpen: (value: boolean) => void;
}) {
  const t = labels[lang];
  const [error, setError] = useState(false);
  const handleOpenChange = (value: boolean) => {
    if (value) {
      setError(false);
      track('showcase_open', { lang, edition: 'tour' });
    }
    setOpen(value);
  };
  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <div className="mx-auto w-full max-w-2xl">
        <Dialog.Trigger type="button" className="group relative block aspect-video w-full overflow-hidden rounded-[26px] bg-[var(--ink)] text-white shadow-[0_20px_42px_-16px_rgba(27,54,79,.45)] ring-[6px] ring-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-8 focus-visible:outline-[var(--brand)]">
          <img src={promo + '/poster.webp'} width={1280} height={720} alt="" className="h-full w-full object-cover" />
          <span className="absolute left-[20%] top-[55%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--gold)] text-[var(--ink)] shadow-lg ring-[6px] ring-white/15 motion-safe:transition-transform motion-safe:group-hover:scale-110 sm:h-[76px] sm:w-[76px]">
              <Play aria-hidden className="ml-1 h-[45%] w-[45%] fill-current" />
            </span>
            <span className="mt-1 whitespace-nowrap text-sm font-bold sm:text-xl">{t.play}</span>
          </span>
          <span dir="ltr" className="absolute bottom-[5%] right-[3%] rounded-lg bg-black/65 px-2 py-0.5 text-xs font-bold text-white sm:text-sm">2:20</span>
        </Dialog.Trigger>
        <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs font-medium text-[var(--ink-soft)] sm:text-sm">
          <AudioLines className="h-4 w-4 shrink-0" aria-hidden />{t.info}
        </p>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm" />
        <Dialog.Content lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="landing fixed left-1/2 top-1/2 z-50 max-h-[96dvh] w-[96vw] max-w-[min(1060px,calc((100dvh-130px)*16/9))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl shadow-2xl max-sm:max-w-none">
          <div className="flex items-center justify-between gap-3 px-4 py-2">
            <Dialog.Title className="font-bold">BCLT Academy · <bdi dir="ltr">2:20</bdi></Dialog.Title>
            <Dialog.Close aria-label={t.close} className="rounded-full bg-white p-2 hover:bg-slate-100"><X className="h-5 w-5" /></Dialog.Close>
          </div>
          {error ? <p role="alert" className="p-10 text-center">{t.error}</p> : (
            <video className="showcase-player block aspect-video w-full bg-black" controls playsInline autoPlay dir="ltr"
              src={`${promo}/tour-fr.mp4`} onError={() => setError(true)}
              onEnded={() => track('showcase_complete', { lang, edition: 'tour' })}>
              {Object.entries(tracks).map(([id, label]) => (
                <track key={id} default={lang === id} src={`${promo}/tour-${id}.vtt`} srcLang={id} kind="subtitles" label={label} />
              ))}
            </video>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 max-sm:justify-center">
            <Dialog.Description className="text-center text-xs text-[var(--ink-soft)] sm:text-sm">{t.info}</Dialog.Description>
            <Link className="rounded-xl bg-[var(--gold)] px-5 py-2 text-center font-bold" to={signedIn ? '/orientation-test' : '/register'}
              onClick={() => track('showcase_start', { lang, signedIn })}>{t.start}</Link>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
