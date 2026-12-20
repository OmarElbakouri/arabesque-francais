import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Lock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthShell, authIcon, authInput } from '@/components/brand/AuthShell';
import { PressButton } from '@/components/brand/brand';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';
import api from '@/lib/api';

type Step = 'validating' | 'newPassword' | 'success' | 'invalid';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [step, setStep] = useState<Step>('validating');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const navigate = useNavigate();

  // Validate token on page load
  useEffect(() => {
    if (!token) {
      setStep('invalid');
      return;
    }

    const validateToken = async () => {
      try {
        const response = await api.post('/auth/forgot-password/validate-token', { token });
        if (response.data?.data?.valid) {
          setStep('newPassword');
        } else {
          setStep('invalid');
        }
      } catch {
        setStep('invalid');
      }
    };

    validateToken();
  }, [token]);

  // Reset password
  const handleResetPassword = async (data: any) => {
    if (data.newPassword !== data.confirmPassword) {
      setError('كلمات المرور غير متطابقة');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      await api.post('/auth/forgot-password/reset', { 
        token,
        newPassword: data.newPassword 
      });
      
      toast({
        title: 'تم تغيير كلمة المرور',
        description: 'يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة',
      });
      setStep('success');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'فشل تغيير كلمة المرور';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const titles = { validating: 'جاري التحقق...', newPassword: 'كلمة مرور جديدة', success: 'تم بنجاح!', invalid: 'رابط غير صالح' };
  const subs = {
    validating: 'يرجى الانتظار بينما نتحقق من الرابط',
    newPassword: 'أدخل كلمة المرور الجديدة',
    success: 'تم تغيير كلمة المرور بنجاح',
    invalid: 'الرابط منتهي الصلاحية أو غير صالح',
  };

  return (
    <AuthShell title={titles[step]} sub={subs[step]}>
      {error && (
        <Alert variant="destructive" className="mb-5 rounded-2xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {step === 'validating' && (
        <div className="py-8 text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-[var(--gold-deep)]" />
          <p className="mt-4 text-[var(--ink-soft)]">جاري التحقق من الرابط...</p>
        </div>
      )}

      {step === 'newPassword' && (
        <form onSubmit={handleSubmit(handleResetPassword)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="newPassword" className="font-semibold">كلمة المرور الجديدة</Label>
            <div className="relative">
              <Lock className={authIcon} />
              <Input id="newPassword" type="password" autoComplete="new-password" placeholder="••••••••" className={`${authInput} pr-12`}
                {...register('newPassword', {
                  required: 'كلمة المرور مطلوبة',
                  minLength: { value: 6, message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' },
                })} />
            </div>
            {errors.newPassword && <p className="text-sm text-destructive">{errors.newPassword.message as string}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="font-semibold">تأكيد كلمة المرور</Label>
            <div className="relative">
              <Lock className={authIcon} />
              <Input id="confirmPassword" type="password" autoComplete="new-password" placeholder="••••••••" className={`${authInput} pr-12`}
                {...register('confirmPassword', {
                  required: 'تأكيد كلمة المرور مطلوب',
                  validate: (value: string) => value === watch('newPassword') || 'كلمات المرور غير متطابقة',
                })} />
            </div>
            {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword.message as string}</p>}
          </div>
          <PressButton type="submit" size="lg" className="w-full" disabled={loading}>
            {loading && <Loader2 className="h-5 w-5 animate-spin" />}
            {loading ? 'جاري التغيير...' : 'تغيير كلمة المرور'}
          </PressButton>
        </form>
      )}

      {step === 'success' && (
        <div className="space-y-4 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[var(--mint-soft)]">
            <CheckCircle className="h-8 w-8 text-[var(--mint)]" />
          </div>
          <p className="text-[var(--ink-soft)]">يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة</p>
          <PressButton size="lg" className="w-full" onClick={() => navigate('/login')}>تسجيل الدخول</PressButton>
        </div>
      )}

      {step === 'invalid' && (
        <div className="space-y-4 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[var(--coral-soft)]">
            <XCircle className="h-8 w-8 text-[var(--coral)]" />
          </div>
          <p className="text-[var(--ink-soft)]">
            هذا الرابط منتهي الصلاحية أو تم استخدامه بالفعل.
            <br />
            يرجى طلب رابط جديد.
          </p>
          <PressButton size="lg" className="w-full" onClick={() => navigate('/forgot-password')}>طلب رابط جديد</PressButton>
          <PressButton tone="white" className="w-full" onClick={() => navigate('/login')}>العودة لتسجيل الدخول</PressButton>
        </div>
      )}
    </AuthShell>
  );
}
