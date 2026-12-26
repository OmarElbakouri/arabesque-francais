import { convertFreeLesson } from '@/lib/guest';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, Lock, Phone, AlertCircle, Tag, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AuthShell, AuthSwitch, authIcon, authInput } from '@/components/brand/AuthShell';
import { PressButton } from '@/components/brand/brand';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuthStore } from '@/stores/authStore';
import { signupTrack } from '@/pages/landing/prefs';

export default function Register() {
  const [error, setError] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting }, watch } = useForm();
  const english = signupTrack() === 'EN';
  const { register: registerUser } = useAuthStore();
  const navigate = useNavigate();

  const password = watch('password');

  const onSubmit = async (data: any) => {
    if (!acceptTerms) {
      setError('يجب الموافقة على الشروط والأحكام');
      return;
    }

    try {
      setError('');
      // Si le code promo est vide, ne pas l'envoyer
      const payload = { ...data };
      if (!payload.promoCode || payload.promoCode.trim() === '') {
        delete payload.promoCode;
      }
      // Came from the English landing (/english): English courses only
      const courseTrack = signupTrack();
      if (courseTrack) payload.courseTrack = courseTrack;

      const triedFreeLesson = convertFreeLesson();
      if (triedFreeLesson) payload.fromFreeLesson = true;

      await registerUser(payload);
      // Naviguer directement vers le test d'orientation pour éviter la page blanche
      // Le test d'orientation vérifiera si l'utilisateur a déjà complété le test
      // The orientation test is about French: English-track learners go straight to their courses
      navigate(courseTrack === 'EN' ? '/courses' : '/orientation-test');
    } catch (err: any) {
      const message: string = err?.response?.data?.message || err?.message || '';
      setError(/already registered/i.test(message)
        ? 'هذا البريد الإلكتروني مسجّل بالفعل. سجّل الدخول أو استعمل بريدًا آخر.'
        : 'حدث خطأ أثناء إنشاء الحساب');
    }
  };

  return (
    <AuthShell wide title="إنشاء حساب جديد" sub={english ? 'انضم إلينا وابدأ رحلتك في تعلم الإنجليزية' : 'انضم إلينا وابدأ رحلتك في تعلم الفرنسية'}
      footer={<AuthSwitch question="لديك حساب بالفعل؟" to="/login" label="تسجيل الدخول" />}>
      {error && (
        <Alert variant="destructive" className="mb-5 rounded-2xl">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="prenom" className="font-semibold">الاسم</Label>
            <Input id="prenom" placeholder="الاسم" autoComplete="given-name" className={authInput}
              {...register('prenom', { required: 'الاسم مطلوب' })} />
            {errors.prenom && <p className="text-sm text-destructive">{errors.prenom.message as string}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="nom" className="font-semibold">اللقب</Label>
            <Input id="nom" placeholder="اللقب" autoComplete="family-name" className={authInput}
              {...register('nom', { required: 'اللقب مطلوب' })} />
            {errors.nom && <p className="text-sm text-destructive">{errors.nom.message as string}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="font-semibold">البريد الإلكتروني</Label>
          <div className="relative">
            <Mail className={authIcon} />
            <Input id="email" type="email" dir="ltr" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false}
              placeholder="exemple@email.com" className={`${authInput} pr-12 text-right`}
              {...register('email', { required: 'البريد الإلكتروني مطلوب' })} />
          </div>
          {errors.email && <p className="text-sm text-destructive">{errors.email.message as string}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="telephone" className="font-semibold">رقم الهاتف</Label>
          <div className="relative">
            <Phone className={authIcon} />
            <Input id="telephone" type="tel" dir="ltr" autoComplete="tel" placeholder="+212 6XX-XXXXXX" className={`${authInput} pr-12 text-right`}
              {...register('telephone', { required: 'رقم الهاتف مطلوب' })} />
          </div>
          {errors.telephone && <p className="text-sm text-destructive">{errors.telephone.message as string}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="promoCode" className="font-semibold">كود البرومو <span className="text-xs font-normal text-[var(--ink-soft)]">(اختياري)</span></Label>
          <div className="relative">
            <Tag className={authIcon} />
            <Input id="promoCode" type="text" dir="ltr" autoCapitalize="characters" autoCorrect="off" spellCheck={false}
              placeholder="أدخل كود البرومو" className={`${authInput} pr-12 text-right uppercase`}
              {...register('promoCode', { setValueAs: (v: string) => (v ?? '').trim().toUpperCase() })} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
          <div className="space-y-2">
            <Label htmlFor="password" className="font-semibold">كلمة المرور</Label>
            <div className="relative">
              <Lock className={authIcon} />
              <Input id="password" type="password" autoComplete="new-password" placeholder="••••••••" className={`${authInput} pr-12`}
                {...register('password', {
                  required: 'كلمة المرور مطلوبة',
                  minLength: { value: 8, message: 'يجب أن تكون 8 أحرف على الأقل' },
                })} />
            </div>
            {errors.password && <p className="text-sm text-destructive">{errors.password.message as string}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="font-semibold">تأكيد كلمة المرور</Label>
            <div className="relative">
              <Lock className={authIcon} />
              <Input id="confirmPassword" type="password" autoComplete="new-password" placeholder="••••••••" className={`${authInput} pr-12`}
                {...register('confirmPassword', {
                  required: 'تأكيد كلمة المرور مطلوب',
                  validate: value => value === password || 'كلمات المرور غير متطابقة',
                })} />
            </div>
            {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword.message as string}</p>}
          </div>
        </div>

        <label htmlFor="terms" className="flex cursor-pointer items-center gap-2.5 rounded-2xl bg-[var(--cream)] px-4 py-3 text-sm">
          <Checkbox id="terms" checked={acceptTerms} onCheckedChange={(checked) => setAcceptTerms(checked === true)}
            className="border-[color-mix(in_srgb,var(--ink-soft)_40%,transparent)] data-[state=checked]:border-[var(--brand)] data-[state=checked]:bg-[var(--brand)]" />
          <span>أوافق على <span className="font-semibold">الشروط والأحكام</span></span>
        </label>

        <PressButton type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />} إنشاء الحساب
        </PressButton>
      </form>
    </AuthShell>
  );
}
