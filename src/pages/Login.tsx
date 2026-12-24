import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, Lock, AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AuthShell, AuthSwitch, authIcon, authInput } from '@/components/brand/AuthShell';
import { PressButton } from '@/components/brand/brand';
import { useAuthStore } from '@/stores/authStore';
import { isInstalledApp } from '@/lib/install';
import { toast } from '@/hooks/use-toast';

export default function Login() {
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const onSubmit = async (data: any) => {
    try {
      setError('');
      await login(data.email, data.password);
      toast({
        title: 'مرحباً بك!',
        description: 'تم تسجيل الدخول بنجاح',
      });

      // Redirect based on role
      const authState = useAuthStore.getState();
      if (authState.user?.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/courses');
      }
    } catch (err: any) {
      const serverMessage: string = err.response?.data?.message || '';
      // The server answers wrong credentials in French/English: show the page's Arabic message instead.
      const errorMessage = !serverMessage || /invalid|invalides|credentials|identifiants/i.test(serverMessage)
        ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
        : serverMessage;
      setError(errorMessage);
    }
  };

  // In the installed app, new students first pick English or French, like on the website
  const signUpPath = isInstalledApp() ? '/' : '/register';

  return (
    <AuthShell title="تسجيل الدخول" sub="أدخل بياناتك للوصول إلى حسابك"
      footer={<AuthSwitch question="ليس لديك حساب؟" to={signUpPath} label="إنشاء حساب جديد" />}>
      {error && (
        <Alert variant="destructive" className="mb-5 rounded-2xl">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="font-semibold">كلمة المرور</Label>
            <Link to="/forgot-password" className="text-sm font-semibold text-[var(--brand)] hover:text-[var(--ink)]">نسيت كلمة المرور؟</Link>
          </div>
          <div className="relative">
            <Lock className={authIcon} />
            <Input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false}
              placeholder="••••••••" className={`${authInput} pl-12 pr-12`}
              {...register('password', { required: 'كلمة المرور مطلوبة' })} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              className="absolute left-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--cream)] hover:text-[var(--ink)]">
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {errors.password && <p className="text-sm text-destructive">{errors.password.message as string}</p>}
        </div>

        <PressButton type="submit" size="lg" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />} تسجيل الدخول
        </PressButton>
      </form>
    </AuthShell>
  );
}
