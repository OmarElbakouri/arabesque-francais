import { useState } from 'react';
import { Languages, Loader2 } from 'lucide-react';
import { courseService } from '@/services/courseService';
import { useToast } from '@/hooks/use-toast';

export type Explanation = 'ar' | 'fr';

const OPTIONS: { value: Explanation; label: string; dir: 'rtl' | 'ltr' }[] = [
  { value: 'ar', label: 'العربية', dir: 'rtl' },
  { value: 'fr', label: 'Français', dir: 'ltr' },
];

/**
 * "Explanations: Arabic | French" for one course. Saves the student's choice for this course, then calls onChanged
 * so the page reloads the course (labels, chapter titles and the AI follow the new language). A quiz or tutor
 * conversation already running keeps its language: the server locked it when it started.
 */
export function ExplanationSwitch({ courseId, value, onChanged, compact = false, className = '' }: {
  courseId: number;
  value: Explanation;
  onChanged: (value: Explanation) => void | Promise<void>;
  compact?: boolean;
  className?: string;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState<Explanation | null>(null);

  const choose = async (next: Explanation) => {
    if (next === value || saving) return;
    setSaving(next);
    try {
      await courseService.setExplanation(courseId, next);
      await onChanged(next);
      toast(next === 'ar'
        ? { title: 'الشرح بالعربية', description: 'الاختبار أو المحادثة الجارية تحتفظ بلغتها، والتالية تكون بالعربية.' }
        : { title: 'Explications en français', description: 'Un quiz ou une conversation déjà en cours garde sa langue ; les suivants seront en français.' });
    } catch {
      toast({ title: 'Erreur', description: "Impossible d'enregistrer la langue des explications.", variant: 'destructive' });
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className={`inline-flex items-center gap-2 ${className}`} role="radiogroup"
      aria-label="Langue des explications / لغة الشرح">
      {!compact && (
        <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-soft)]">
          <Languages className="h-4 w-4" />
          <bdi>{value === 'ar' ? 'الشرح' : 'Explications'}</bdi>
        </span>
      )}
      <div className="inline-flex rounded-full bg-[var(--cream)] p-1 ring-1 ring-[var(--line)]">
        {OPTIONS.map(o => {
          const active = o.value === value;
          return (
            <button key={o.value} type="button" role="radio" aria-checked={active} dir={o.dir}
              disabled={!!saving} onClick={() => choose(o.value)}
              title={compact ? (o.value === 'ar' ? 'الشرح بالعربية' : 'Explications en français') : undefined}
              className={`flex items-center gap-1 rounded-full font-bold transition-colors ${compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'} ${
                active ? 'bg-[var(--gold)] text-[var(--ink)] shadow-sm' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
              } disabled:cursor-wait`}>
              {saving === o.value && <Loader2 className="h-3 w-3 animate-spin" />}
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
