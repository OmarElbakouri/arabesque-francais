import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, ArrowRight, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthShell, authIcon, authInput } from '@/components/brand/AuthShell';
import { PressButton } from '@/components/brand/brand';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from '@/hooks/use-toast';
import api from '@/lib/api';

type Step = 'email' | 'sent';

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();

  // Send reset email
  const handleSendEmail = async (data: any) => {
    try {
      setLoading(true);
      setError('');
      const userEmail = data.email.trim().toLowerCase();
      setEmail(userEmail);
      
      await api.post('/auth/forgot-password/send-email', { email: userEmail });
      
      toast({
        title: 'تم إرسال البريد',
        description: 'تحقق من بريدك الإلكتروني لإعادة تعيين كلمة المرور',
      });
      setStep('sent');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'فشل إرسال البريد الإلكتروني. حاول مرة أخرى';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Resend email
  const handleResendEmail = async () => {
    try {
      setLoading(true);
      setError('');
      
      await api.post('/auth/forgot-password/send-email', { email });
      
      toast({
        title: 'تم إعادة الإرسال',
        description: 'تم إرسال رابط جديد إلى بريدك الإلكتروني',
      });
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'فشل إعادة إرسال البريد';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={step === 'sent' ? 'تحقق من بريدك الإلكتروني' : 'نسيت كلمة المرور؟'}
      sub={step === 'sent' ? <>تم إرسال رابط إعادة التعيين إلى <bdi dir="ltr" className="font-semibold">{email}</bdi></> : 'أدخل بريدك الإلكتروني لاستلام رابط إعادة التعيين'}>
      {error && (
        <Alert variant="destructive" className="mb-5 rounded-2xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {step === 'email' && (
        <form onSubmit={handleSubmit(handleSendEmail)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="email" className="font-semibold">البريد الإلكتروني</Label>
            <div className="relative">
              <Mail className={authIcon} />
              <Input id="email" type="email" dir="ltr" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                placeholder="example@email.com" className={`${authInput} pr-12 text-right`}
                {...register('email', {
                  required: 'البريد الإلكتروني مطلوب',
                  pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'البريد الإلكتروني غير صالح' },
                })} />
            </div>
            {errors.email && <p className="text-sm text-destructive">{errors.email.message as string}</p>}
          </div>

          <PressButton type="submit" size="lg" className="w-full" disabled={loading}>
            {loading && <Loader2 className="h-5 w-5 animate-spin" />}
            {loading ? 'جاري الإرسال...' : 'إرسال رابط إعادة التعيين'}
          </PressButton>

          <Link to="/login" className="flex items-center justify-center gap-1.5 pt-2 text-sm font-semibold text-[var(--brand)] hover:text-[var(--ink)]">
            <ArrowRight className="h-4 w-4" /> العودة لتسجيل الدخول
          </Link>
        </form>
      )}

      {step === 'sent' && (
        <div className="space-y-4 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[var(--mint-soft)]">
            <Mail className="h-8 w-8 text-[var(--mint)]" />
          </div>
          <p className="text-[var(--ink-soft)]">إذا كان هناك حساب مرتبط بهذا البريد الإلكتروني، ستتلقى رابطًا لإعادة تعيين كلمة المرور.</p>
          <p className="text-sm text-[var(--ink-soft)]">⏰ الرابط صالح لمدة ساعة واحدة</p>
          <PressButton type="button" size="lg" className="w-full" onClick={() => navigate('/login')}>العودة لتسجيل الدخول</PressButton>
          <PressButton type="button" tone="white" className="w-full" onClick={handleResendEmail} disabled={loading}>
            {loading ? 'جاري إعادة الإرسال...' : 'إعادة إرسال الرابط'}
          </PressButton>
        </div>
      )}
    </AuthShell>
  );
}
