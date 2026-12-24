import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Smartphone } from 'lucide-react';
import { useInstall } from '@/lib/install';
import type { Copy } from './copy';
import { rise } from './motion';
import { track } from './track';

/** Landing section that presents the phone app and leads to the install guide; nothing inside the installed app. */
export function InstallSection({ t }: { t: Copy['app'] }) {
  const { installed } = useInstall();
  if (installed) return null;
  return (
    <section id="app" className="scroll-mt-20 px-4 pb-16 sm:px-5 md:pb-20">
      <motion.div {...rise} className="relative mx-auto grid max-w-6xl items-center gap-8 overflow-hidden rounded-[32px] bg-[var(--ink)] px-6 pt-9 text-white sm:px-10 md:grid-cols-[1.2fr_.8fr] md:gap-10 md:pt-0 lg:px-14">
        <div className="text-center md:py-14 md:text-start">
          <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">{t.title}</h2>
          <p className="mx-auto mt-3 max-w-lg text-lg leading-relaxed text-white/75 md:mx-0">{t.sub}</p>
          <ul className="mx-auto mt-6 grid w-fit gap-3 text-start md:mx-0">
            {t.points.map(point => (
              <li key={point} className="flex items-center gap-3 text-[16px] font-semibold">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--mint)]"><Check className="h-4 w-4" /></span>
                {point}
              </li>
            ))}
          </ul>
          <Link to="/install" onClick={() => track('install_link_click', { from: 'section' })}
            className="btn-press mt-8 inline-flex items-center gap-2.5 rounded-2xl bg-[var(--gold)] px-7 py-4 text-lg font-bold text-[var(--ink)]">
            <Smartphone className="h-5 w-5" /> {t.cta}
          </Link>
        </div>
        <HomeScreen />
      </motion.div>
    </section>
  );
}

const TILES = ['bg-[#cfe0f2]', 'bg-[#d8f2e7]', 'bg-[#fde2d9]', 'bg-[#fdecc8]', 'bg-[#e5edf6]', 'bg-[#d8f2e7]', 'bg-[#cfe0f2]', 'bg-[#fde2d9]'];

/** A phone's home screen with the BCLT icon among blank ones, cut off by the bottom of the card. */
const HomeScreen = () => (
  <div aria-hidden dir="ltr" className="mx-auto h-[270px] w-[230px] self-end overflow-hidden md:h-[350px] md:w-[260px]">
    <div className="h-[480px] rounded-[40px] border-[7px] border-[#3b4c62] bg-[var(--cream)] px-5 pt-3">
      <div className="mx-auto h-5 w-20 rounded-full bg-[#3b4c62]" />
      <div className="mt-7 grid grid-cols-3 gap-x-4 gap-y-5">
        {TILES.slice(0, 4).map((tile, i) => <span key={i} className={`aspect-square rounded-[16px] ${tile}`} />)}
        <span className="relative">
          <img src="/icons/icon-192x192.png" alt="" className="aspect-square w-full scale-[1.22] rounded-[16px] shadow-[0_12px_24px_-8px_rgba(29,42,58,.55)] ring-4 ring-[var(--gold)]" />
        </span>
        {TILES.slice(4).map((tile, i) => <span key={i} className={`aspect-square rounded-[16px] ${tile}`} />)}
      </div>
    </div>
  </div>
);
