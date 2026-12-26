export type Lang = 'ar' | 'fr' | 'en';

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'ar', label: 'ع' },
  { id: 'fr', label: 'FR' },
  { id: 'en', label: 'EN' },
];

// Plan figures mirror the backend's AllowancePolicy (sessions / exercise sets, totals and per day) and current prices.
export const COPY = {
  ar: {
    nav: { courses: 'الدورات', pricing: 'الأسعار', faq: 'أسئلة', login: 'تسجيل الدخول', start: 'ابدأ مجانًا', myCourses: 'دوراتي', account: 'حسابي', logout: 'تسجيل الخروج', install: 'ثبّت التطبيق', installPhone: 'ثبّت التطبيق على هاتفك' },
    hero: {
      badge: 'أستاذ ذكي يتكلّم معك',
      title1: 'تكلّم الإنجليزية والفرنسية',
      title2: 'بثقة، والشرح بالعربية',
      sub: 'الأستاذ أنس يشرح لك، تكرّر بصوتك، ويصحّح لك فورًا.',
      cta: 'اكتشف الدورة المناسبة لك',
      ctaAlt: 'تصفّح الدورات',
      stats: (courses: number, lessons: number) => [`${courses} دورات`, `+${lessons} درس`, 'من A1 إلى B2'],
    },
    demo: { live: 'عرض مباشر', soundOn: 'شغّل الصوت', soundOff: 'كتم الصوت', you: 'أنت', listening: 'يستمع…', pick: 'لغة العرض' },
    badge: 'تصحيح فوري بالعربية',
    freeLesson: { cta: 'جرّب درسًا مجانًا', title: 'درس كامل مجاني، بدون تسجيل', sub: 'شاهد درس être و avoir، حلّ التمارين، وتكلّم 5 دقائق مع الأستاذ أنس.', points: ['فيديوهان مع الشرح', 'تمارين مع تصحيح فوري', 'محادثة مع الأستاذ أنس'] },
    how: {
      title: 'كيف تتعلّم معنا؟',
      steps: [
        { title: 'تعلّم', text: 'شرح بسيط بالعربية لكل جملة.' },
        { title: 'تكلّم', text: 'كرّر بصوتك وتدرّب في مواقف حقيقية.' },
        { title: 'تحسّن', text: 'تصحيح فوري، ثم تمرين قصير للتثبيت.' },
      ],
    },
    courses: {
      title: 'اختر دورتك',
      filters: { all: 'الكل', en: 'الإنجليزية', fr: 'الفرنسية' },
      lessons: (n: number) => `${n} درس`,
      start: 'ابدأ مجانًا',
    },
    pricing: {
      title: 'أسعار واضحة',
      sub: 'الأرصدة لا تنتهي صلاحيتها.',
      currency: 'درهم',
      best: 'الأكثر اكتمالًا',
      oneTime: 'دفعة واحدة',
      plans: [
        { name: 'مجاني', price: '0', features: ['الدرس الأول من كل دورة', 'جلسة واحدة مع الأستاذ أنس', '5 مجموعات تمارين ذكية'], cta: 'ابدأ مجانًا' },
        { name: 'عادي', price: '1000', features: ['جميع الدورات', '80 جلسة مع الأستاذ أنس (2 يوميًا)', '600 مجموعة تمارين ذكية', 'جلسة حتى 20 دقيقة'], cta: 'اختر العادي' },
        { name: 'VIP', price: '1500', features: ['جميع الدورات', '600 جلسة مع الأستاذ أنس (10 يوميًا)', '1000 مجموعة تمارين ذكية', 'جلسة حتى 20 دقيقة'], cta: 'اختر VIP' },
      ],
    },
    faq: {
      title: 'أسئلة شائعة',
      items: [
        { q: 'هل يمكنني البدء من الصفر؟', a: 'نعم. الدورات تبدأ من مستوى A1، وكل شيء مشروح بالعربية.' },
        { q: 'كيف يعمل الأستاذ أنس؟', a: 'تتكلّم بصوتك، يستمع إليك، ثم يصحّح أخطاءك ويشرحها بالعربية. الجلسة تصل إلى 20 دقيقة.' },
        { q: 'ماذا أحصل عليه مجانًا؟', a: 'الدرس الأول من كل دورة، وجلسة مع الأستاذ أنس، و5 مجموعات تمارين.' },
        { q: 'ما الفرق بين العادي و VIP؟', a: 'نفس الدورات. VIP يعطيك جلسات وتمارين أكثر: 600 جلسة (10 يوميًا) بدل 80 (2 يوميًا).' },
        { q: 'ماذا أحتاج للبدء؟', a: 'هاتف أو حاسوب فيه ميكروفون، واتصال بالإنترنت. لا شيء آخر.' },
      ],
    },
    final: { title: 'درسك الأول ينتظرك', sub: 'دقيقة واحدة لتجد الدورة المناسبة لك.', cta: 'اكتشف الدورة المناسبة لك' },
    app: {
      title: "BCLT على هاتفك",
      sub: "ضع التطبيق على شاشتك الرئيسية وافتح دروسك بلمسة واحدة.",
      points: ["مجاني، بدون متجر التطبيقات", "يعمل على iPhone و Android", "تسجّل الدخول مرة كل 30 يومًا"],
      cta: "ثبّت التطبيق",
    },
    footer: { rights: 'جميع الحقوق محفوظة' },
    quiz: {
      close: 'إغلاق', back: 'رجوع', step: (i: number, n: number) => `${i} / ${n}`,
      q1: 'أيّ لغة تريد أن تتكلّم؟', en: 'الإنجليزية', fr: 'الفرنسية',
      q2: 'ما هدفك؟', daily: 'الحياة اليومية', work: 'العمل', basics: 'القواعد والأساسيات',
      q3: 'ما مستواك الآن؟', l0: 'مبتدئ تمامًا', l1: 'أعرف الأساسيات', l2: 'أتكلّم قليلًا',
      result: 'دورتك المقترحة',
      tips: ['ابدأ من الدرس الأول، خطوة بخطوة.', 'راجع الدروس الأولى بسرعة ثم تقدّم.', 'ركّز على جلسات المحادثة مع الأستاذ أنس.'],
      signup: 'أنشئ حسابي المجاني', redo: 'تغيير الإجابات',
    },
  },
  fr: {
    nav: { courses: 'Cours', pricing: 'Tarifs', faq: 'FAQ', login: 'Connexion', start: 'Commencer', myCourses: 'Mes cours', account: 'Mon compte', logout: 'Se déconnecter', install: "Installer l'application", installPhone: "Installer l'app sur mon téléphone" },
    hero: {
      badge: 'Un professeur IA qui vous parle',
      title1: 'Parlez anglais et français',
      title2: 'avec confiance, expliqué en arabe',
      sub: 'Le professeur Anas explique, vous répétez à voix haute, il vous corrige aussitôt.',
      cta: 'Trouver mon cours',
      ctaAlt: 'Voir les cours',
      stats: (courses: number, lessons: number) => [`${courses} cours`, `${lessons}+ leçons`, 'De A1 à B2'],
    },
    demo: { live: 'Démo en direct', soundOn: 'Activer le son', soundOff: 'Couper le son', you: 'Vous', listening: 'Écoute…', pick: 'Langue de la démo' },
    badge: 'Corrections expliquées en arabe',
    freeLesson: { cta: 'Essayer une leçon gratuite', title: 'Une leçon complète, sans inscription', sub: 'Regardez la leçon être et avoir, faites les exercices et parlez 5 minutes avec le professeur Anas.', points: ['2 vidéos expliquées', 'Exercices corrigés aussitôt', 'Conversation avec Anas'] },
    how: {
      title: 'Comment ça marche ?',
      steps: [
        { title: 'Apprenez', text: 'Chaque phrase expliquée simplement en arabe.' },
        { title: 'Parlez', text: 'Répétez à voix haute et pratiquez des situations réelles.' },
        { title: 'Progressez', text: 'Correction immédiate, puis un court quiz pour retenir.' },
      ],
    },
    courses: {
      title: 'Choisissez votre cours',
      filters: { all: 'Tous', en: 'Anglais', fr: 'Français' },
      lessons: (n: number) => `${n} leçons`,
      start: 'Commencer gratuitement',
    },
    pricing: {
      title: 'Des tarifs simples',
      sub: 'Vos crédits n’expirent jamais.',
      currency: 'DH',
      best: 'Le plus complet',
      oneTime: 'Paiement unique',
      plans: [
        { name: 'Gratuit', price: '0', features: ['La première leçon de chaque cours', '1 séance avec le professeur Anas', '5 séries d’exercices IA'], cta: 'Commencer' },
        { name: 'Normal', price: '1000', features: ['Tous les cours', '80 séances avec le professeur Anas (2/jour)', '600 séries d’exercices IA', 'Séances jusqu’à 20 min'], cta: 'Choisir Normal' },
        { name: 'VIP', price: '1500', features: ['Tous les cours', '600 séances avec le professeur Anas (10/jour)', '1000 séries d’exercices IA', 'Séances jusqu’à 20 min'], cta: 'Choisir VIP' },
      ],
    },
    faq: {
      title: 'Questions fréquentes',
      items: [
        { q: 'Puis-je commencer de zéro ?', a: 'Oui. Les cours commencent au niveau A1 et tout est expliqué en arabe.' },
        { q: 'Comment fonctionne le professeur Anas ?', a: 'Vous parlez, il vous écoute, puis corrige vos erreurs en les expliquant en arabe. Une séance dure jusqu’à 20 minutes.' },
        { q: 'Qu’est-ce qui est gratuit ?', a: 'La première leçon de chaque cours, une séance avec le professeur Anas et 5 séries d’exercices.' },
        { q: 'Quelle différence entre Normal et VIP ?', a: 'Les mêmes cours. VIP donne plus de séances et d’exercices : 600 séances (10/jour) au lieu de 80 (2/jour).' },
        { q: 'De quoi ai-je besoin ?', a: 'Un téléphone ou un ordinateur avec un micro, et Internet. C’est tout.' },
      ],
    },
    final: { title: 'Votre première leçon vous attend', sub: 'Une minute pour trouver le bon cours.', cta: 'Trouver mon cours' },
    app: {
      title: "BCLT sur votre téléphone",
      sub: "Ajoutez l'application à votre écran d'accueil et ouvrez vos cours en un geste.",
      points: ["Gratuit, sans passer par un store", "Sur iPhone et Android", "Une seule connexion tous les 30 jours"],
      cta: "Installer l'application",
    },
    footer: { rights: 'Tous droits réservés' },
    quiz: {
      close: 'Fermer', back: 'Retour', step: (i: number, n: number) => `${i} / ${n}`,
      q1: 'Quelle langue voulez-vous parler ?', en: 'Anglais', fr: 'Français',
      q2: 'Quel est votre objectif ?', daily: 'La vie quotidienne', work: 'Le travail', basics: 'La grammaire et les bases',
      q3: 'Quel est votre niveau ?', l0: 'Grand débutant', l1: 'Je connais les bases', l2: 'Je parle un peu',
      result: 'Votre cours recommandé',
      tips: ['Commencez par la première leçon, pas à pas.', 'Révisez vite les premières leçons, puis avancez.', 'Misez sur les séances de conversation avec le professeur Anas.'],
      signup: 'Créer mon compte gratuit', redo: 'Modifier mes réponses',
    },
  },
  en: {
    nav: { courses: 'Courses', pricing: 'Pricing', faq: 'FAQ', login: 'Log in', start: 'Start free', myCourses: 'My courses', account: 'My account', logout: 'Log out', install: 'Install the app', installPhone: 'Install the app on your phone' },
    hero: {
      badge: 'An AI teacher that talks with you',
      title1: 'Speak English and French',
      title2: 'with confidence, explained in Arabic',
      sub: 'Professor Anas explains, you repeat out loud, and he corrects you instantly.',
      cta: 'Find my course',
      ctaAlt: 'Browse courses',
      stats: (courses: number, lessons: number) => [`${courses} courses`, `${lessons}+ lessons`, 'A1 to B2'],
    },
    demo: { live: 'Live demo', soundOn: 'Turn sound on', soundOff: 'Mute', you: 'You', listening: 'Listening…', pick: 'Demo language' },
    badge: 'Corrections explained in Arabic',
    freeLesson: { cta: 'Try a free lesson', title: 'A full lesson, no sign-up', sub: 'Watch the être and avoir lesson, do the exercises and talk with Professor Anas for 5 minutes.', points: ['2 explained videos', 'Exercises marked instantly', 'A chat with Professor Anas'] },
    how: {
      title: 'How it works',
      steps: [
        { title: 'Learn', text: 'Every phrase explained simply in Arabic.' },
        { title: 'Speak', text: 'Repeat out loud and practise real situations.' },
        { title: 'Improve', text: 'Instant correction, then a short quiz to make it stick.' },
      ],
    },
    courses: {
      title: 'Pick your course',
      filters: { all: 'All', en: 'English', fr: 'French' },
      lessons: (n: number) => `${n} lessons`,
      start: 'Start free',
    },
    pricing: {
      title: 'Simple pricing',
      sub: 'Your credits never expire.',
      currency: 'DH',
      best: 'Most complete',
      oneTime: 'One-time payment',
      plans: [
        { name: 'Free', price: '0', features: ['The first lesson of every course', '1 session with Professor Anas', '5 AI exercise sets'], cta: 'Start free' },
        { name: 'Normal', price: '1000', features: ['All courses', '80 sessions with Professor Anas (2/day)', '600 AI exercise sets', 'Sessions up to 20 min'], cta: 'Choose Normal' },
        { name: 'VIP', price: '1500', features: ['All courses', '600 sessions with Professor Anas (10/day)', '1000 AI exercise sets', 'Sessions up to 20 min'], cta: 'Choose VIP' },
      ],
    },
    faq: {
      title: 'Questions',
      items: [
        { q: 'Can I start from zero?', a: 'Yes. Courses start at A1 and everything is explained in Arabic.' },
        { q: 'How does Professor Anas work?', a: 'You speak, he listens, then corrects your mistakes and explains them in Arabic. A session lasts up to 20 minutes.' },
        { q: 'What is free?', a: 'The first lesson of every course, one session with Professor Anas and 5 exercise sets.' },
        { q: 'Normal vs VIP?', a: 'The same courses. VIP gives more sessions and exercises: 600 sessions (10/day) instead of 80 (2/day).' },
        { q: 'What do I need?', a: 'A phone or computer with a microphone, and an internet connection. Nothing else.' },
      ],
    },
    final: { title: 'Your first lesson is waiting', sub: 'One minute to find the right course.', cta: 'Find my course' },
    app: {
      title: "BCLT on your phone",
      sub: "Add the app to your home screen and open your lessons with one tap.",
      points: ["Free, no app store needed", "Works on iPhone and Android", "Log in once every 30 days"],
      cta: "Install the app",
    },
    footer: { rights: 'All rights reserved' },
    quiz: {
      close: 'Close', back: 'Back', step: (i: number, n: number) => `${i} / ${n}`,
      q1: 'Which language do you want to speak?', en: 'English', fr: 'French',
      q2: 'What is your goal?', daily: 'Everyday life', work: 'Work', basics: 'Grammar and basics',
      q3: 'What is your level now?', l0: 'Complete beginner', l1: 'I know the basics', l2: 'I speak a little',
      result: 'Your recommended course',
      tips: ['Start with lesson one, step by step.', 'Skim the first lessons, then move on.', 'Focus on conversation sessions with Professor Anas.'],
      signup: 'Create my free account', redo: 'Change answers',
    },
  },
};

export type Copy = (typeof COPY)['ar'];

/** Which landing: /english (English courses only) or /french (French courses only). */
export type Track = 'en' | 'fr';

type Override = { title: string; hero: Partial<Copy['hero']>; final: Partial<Copy['final']> };

/** The lines that name both languages, rewritten for one language. Everything else is shared. */
const EN_ONLY = {
  ar: {
    title: 'BCLT Academy · تكلّم الإنجليزية بثقة',
    hero: { badge: 'أستاذ ذكي يتكلّم معك بالإنجليزية', title1: 'تكلّم الإنجليزية', title2: 'بثقة، والشرح بالعربية' },
    final: { sub: 'دقيقة واحدة لتجد دورة الإنجليزية المناسبة لك.' },
  },
  fr: {
    title: 'BCLT Academy · Parlez anglais avec confiance',
    hero: { badge: 'Un professeur IA qui vous parle anglais', title1: 'Parlez anglais', title2: 'avec confiance, expliqué en arabe' },
    final: { sub: 'Une minute pour trouver votre cours d’anglais.' },
  },
  en: {
    title: 'BCLT Academy · Speak English with confidence',
    hero: { badge: 'An AI teacher that speaks English with you', title1: 'Speak English', title2: 'with confidence, explained in Arabic' },
    final: { sub: 'One minute to find your English course.' },
  },
} satisfies Record<Lang, Override>;

const FR_ONLY = {
  ar: {
    title: 'BCLT Academy · تكلّم الفرنسية بثقة',
    hero: { badge: 'أستاذ ذكي يتكلّم معك بالفرنسية', title1: 'تكلّم الفرنسية', title2: 'بثقة، والشرح بالعربية' },
    final: { sub: 'دقيقة واحدة لتجد دورة الفرنسية المناسبة لك.' },
  },
  fr: {
    title: 'BCLT Academy · Parlez français avec confiance',
    hero: { badge: 'Un professeur IA qui vous parle français', title1: 'Parlez français', title2: 'avec confiance, expliqué en arabe' },
    final: { sub: 'Une minute pour trouver votre cours de français.' },
  },
  en: {
    title: 'BCLT Academy · Speak French with confidence',
    hero: { badge: 'An AI teacher that speaks French with you', title1: 'Speak French', title2: 'with confidence, explained in Arabic' },
    final: { sub: 'One minute to find your French course.' },
  },
} satisfies Record<Lang, Override>;

export const PAGE_TITLES: Record<Lang, string> = {
  ar: 'BCLT Academy · تكلّم الإنجليزية والفرنسية بثقة',
  fr: 'BCLT Academy · Parlez anglais et français avec confiance',
  en: 'BCLT Academy · Speak English and French with confidence',
};

/** The landing's copy for one language. */
export function copyFor(lang: Lang, track: Track): { t: Copy; title: string } {
  const base = COPY[lang];
  const o = (track === 'en' ? EN_ONLY : FR_ONLY)[lang];
  return { t: { ...base, hero: { ...base.hero, ...o.hero }, final: { ...base.final, ...o.final } }, title: o.title };
}

/** The language chooser at "/". */
export const CHOOSER = {
  ar: {
    title: 'أيّ لغة تريد أن تتعلّم؟',
    en: { name: 'الإنجليزية', line: 'تكلّم الإنجليزية بثقة، من الصفر.' },
    fr: { name: 'الفرنسية', line: 'تكلّم الفرنسية بثقة، من الصفر.' },
    cta: 'ابدأ',
    last: 'اختيارك السابق',
  },
  fr: {
    title: 'Quelle langue voulez-vous apprendre ?',
    en: { name: 'Anglais', line: 'Parlez anglais avec confiance, en partant de zéro.' },
    fr: { name: 'Français', line: 'Parlez français avec confiance, en partant de zéro.' },
    cta: 'Commencer',
    last: 'Votre dernier choix',
  },
  en: {
    title: 'Which language do you want to learn?',
    en: { name: 'English', line: 'Speak English with confidence, from zero.' },
    fr: { name: 'French', line: 'Speak French with confidence, from zero.' },
    cta: 'Start',
    last: 'Your last choice',
  },
} satisfies Record<Lang, unknown>;
