/**
 * Text direction by role, not by first letter.
 *
 * - Content in the language being learned (questions, options, answers, the learner's words) is always
 *   left-to-right.
 * - Explanations (tutor lines, corrections, hints, tips, chapter descriptions) follow the course: courses explained
 *   in Arabic ("en" = English course, "fr-ar" = French course explained in Arabic) read right-to-left; every other
 *   course keeps its French left-to-right layout.
 * - Inside a paragraph, each stretch written in the other script is isolated, so «quotes» and punctuation stay on
 *   the right side ("نقول «Je m'appelle» بدلًا من …").
 */
import { Fragment, type ReactNode } from 'react';

export type Dir = 'rtl' | 'ltr';

/**
 * Course language values sent by the server, for this student: "fr" (French explained in French), "fr-ar" (French
 * explained in Arabic), "en" (English explained in Arabic), "en-fr" (English explained in French).
 */
/** Courses whose explanations are written in Arabic. */
export function explainsInArabic(language?: string | null): boolean {
  return language === 'en' || language === 'fr-ar';
}

/** Language the course teaches: "en" for "en" and "en-fr", French otherwise. */
export function taughtLanguage(language?: string | null): 'en' | 'fr' {
  return language?.startsWith('en') ? 'en' : 'fr';
}

/** Direction of explanation text (tutor lines, hints, tips, descriptions) in this course. */
export function explanationDir(language?: string | null): Dir {
  return explainsInArabic(language) ? 'rtl' : 'ltr';
}

const ARABIC = '\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF';
const LATIN = 'A-Za-z\u00C0-\u024F0-9';
// A Latin stretch starts on a letter, a digit or «, runs over anything that is not Arabic, and keeps a «quoted»
// English or French phrase whole with its quotes ("Répète après moi : «Bonjour !»" stays one left-to-right block).
// It is then trimmed back to its last letter, digit, closing quote or closing punctuation.
const QUOTED = `«[^${ARABIC}«»]*»`;
const LATIN_RUN = new RegExp(`(?:${QUOTED}|[${LATIN}])(?:${QUOTED}|[^${ARABIC}«»])*`, 'g');
const LATIN_TAIL = new RegExp(`[^${LATIN}.!?…):%»]+$`);
const ARABIC_RUN = new RegExp(`[${ARABIC}](?:[^${LATIN}«»"“”]*[${ARABIC}.!?؟…])?`, 'g');
const HAS_ARABIC = new RegExp(`[${ARABIC}]`);

/** Direction of a field written in a single language (e.g. a chapter description): Arabic text reads right-to-left. */
export function dirOf(text?: string | null): Dir {
  return text && HAS_ARABIC.test(text) ? 'rtl' : 'ltr';
}

/** Splits text into plain parts and stretches written in the other script, each isolated in its own direction. */
export function isolateRuns(text: string, dir: Dir): ReactNode {
  const pattern = dir === 'rtl' ? LATIN_RUN : ARABIC_RUN;
  const runDir: Dir = dir === 'rtl' ? 'ltr' : 'rtl';
  if (dir === 'ltr' && !HAS_ARABIC.test(text)) return text;
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    // Punctuation right after a closing quote ends the Arabic sentence: it stays outside the isolated stretch.
    const run = dir === 'rtl' ? match[0].replace(LATIN_TAIL, '').replace(/»[.!?…:]+$/, '»') : match[0];
    if (!run) continue;
    if (start > last) parts.push(text.slice(last, start));
    parts.push(<bdi key={start} dir={runDir}>{run}</bdi>);
    last = start + run.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.map((part, i) => <Fragment key={i}>{part}</Fragment>);
}

/** A paragraph of explanation text in the course's explanation direction, with mixed stretches isolated. */
export function MixedText({ text, dir, className, as: Tag = 'span' }: {
  text: string | null | undefined;
  dir: Dir;
  className?: string;
  as?: 'span' | 'p' | 'div';
}) {
  if (!text) return null;
  return (
    <Tag dir={dir} lang={dir === 'rtl' ? 'ar' : undefined} className={className}
      style={{ textAlign: dir === 'rtl' ? 'right' : 'left', unicodeBidi: 'isolate' }}>
      {isolateRuns(text, dir)}
    </Tag>
  );
}

/**
 * Chapter titles of the daily courses read "<Arabic title> — <English or French title>": shown as the Arabic title
 * (right-to-left) with the original title under it (left-to-right). Titles translated to French read
 * "<French title> — <English title>" and are shown the same way, left-to-right. Other titles are shown as they are.
 */
export function splitChapterTitle(title: string): { main: string; sub: string | null; mainDir: Dir } {
  // First " — " after which there is no Arabic: "<Arabic> — <French or English>" (an original title may itself
  // contain " — "), or "<French> — <English>" for titles translated to French.
  for (let at = title.indexOf(' — '); at > 0; at = title.indexOf(' — ', at + 3)) {
    const main = title.slice(0, at), sub = title.slice(at + 3);
    if (!HAS_ARABIC.test(sub) && sub.trim()) {
      return { main, sub, mainDir: HAS_ARABIC.test(main) ? 'rtl' : 'ltr' };
    }
  }
  return { main: title, sub: null, mainDir: HAS_ARABIC.test(title) ? 'rtl' : 'ltr' };
}

export function ChapterTitle({ title, className, subClassName, truncate = false }: {
  title: string;
  className?: string;
  subClassName?: string;
  truncate?: boolean;
}) {
  const { main, sub, mainDir } = splitChapterTitle(title);
  const clip = truncate ? ' truncate' : '';
  return (
    <>
      <span dir={mainDir} className={`block${clip} ${className ?? ''}`}
        style={{ textAlign: mainDir === 'rtl' ? 'right' : 'left' }}>
        {main}
      </span>
      {sub && (
        <span dir="ltr" className={`block${clip} ${subClassName ?? 'text-xs opacity-70 font-normal'}`}
          style={{ textAlign: mainDir === 'rtl' ? 'right' : 'left' }}>
          {sub}
        </span>
      )}
    </>
  );
}
