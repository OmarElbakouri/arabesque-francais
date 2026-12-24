import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit, Save, Shield, Loader2, Eye, EyeOff, Smartphone, UserRound, ChevronLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BrandPage, BrandCard, Pill, PressButton, type PillTone } from '@/components/brand/brand';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/hooks/use-toast';
import api from '@/lib/api';

export default function Profile() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    firstName: user?.prenom || '',
    lastName: user?.nom || '',
    phoneNumber: user?.telephone || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.prenom || '',
        lastName: user.nom || '',
        phoneNumber: user.telephone || '',
      });
    }
  }, [user]);

  const handleSave = async () => {
    try {
      setLoading(true);
      const response = await api.put('/profile', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phoneNumber,
      });

      if (response.data.success) {
        // Update local store
        updateUser({
          prenom: formData.firstName,
          nom: formData.lastName,
          telephone: formData.phoneNumber,
        });
        setIsEditing(false);
        toast({ title: 'تم حفظ التغييرات بنجاح' });
      }
    } catch (error: unknown) {
      console.error('Error updating profile:', error);
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء حفظ التغييرات',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    // Validate passwords
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast({
        title: 'خطأ',
        description: 'الرجاء ملء جميع الحقول',
        variant: 'destructive'
      });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: 'خطأ',
        description: 'كلمة المرور الجديدة غير متطابقة',
        variant: 'destructive'
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: 'خطأ',
        description: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
        variant: 'destructive'
      });
      return;
    }

    try {
      setPasswordLoading(true);
      const response = await api.put('/profile/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      if (response.data.success) {
        // The change logs out every device; this one continues with the new token
        if (response.data.data?.token) localStorage.setItem('jwt_token', response.data.data.token);
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        toast({ title: 'تم تغيير كلمة المرور بنجاح' });
      }
    } catch (error: unknown) {
      console.error('Error changing password:', error);
      const axiosError = error as { response?: { data?: { message?: string } } };
      const errorMessage = axiosError.response?.data?.message || 'حدث خطأ أثناء تغيير كلمة المرور';
      toast({
        title: 'خطأ',
        description: errorMessage === 'Current password is incorrect' ? 'كلمة المرور الحالية غير صحيحة' : errorMessage,
        variant: 'destructive'
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  const getPlanBadge = (): { tone: PillTone; label: string } => {
    if (user?.role === 'ADMIN') return { tone: 'coral', label: 'مدير' };
    if (user?.role === 'COMMERCIAL') return { tone: 'mint', label: 'تجاري' };
    const plan = user?.plan || 'FREE';
    return plan === 'VIP' ? { tone: 'gold', label: 'VIP' } : plan === 'NORMAL' ? { tone: 'brand', label: 'عادي' } : { tone: 'plain', label: 'مجاني' };
  };

  const tabClass = 'rounded-full px-4 py-2 text-sm font-bold text-[var(--ink-soft)] data-[state=active]:bg-[var(--ink)] data-[state=active]:text-white data-[state=active]:shadow-none';
  const inputClass = 'h-12 rounded-2xl border-[var(--line)] bg-white text-[15px] disabled:opacity-100 disabled:bg-[var(--cream)]';
  const badge = getPlanBadge();
  const initials = `${user?.prenom?.[0] ?? ''}${user?.nom?.[0] ?? ''}` || (user?.email?.[0] ?? '?').toUpperCase();

  const passwordField = (label: string, value: string, onChange: (v: string) => void, shown: boolean, toggle: () => void) => (
    <div>
      <Label className="mb-1.5 block font-semibold">{label}</Label>
      <div className="relative">
        <Input type={shown ? 'text' : 'password'} placeholder="••••••••" value={value}
          onChange={(e) => onChange(e.target.value)} className={`${inputClass} pl-12 text-right`} />
        <button type="button" onClick={toggle} aria-label={shown ? 'إخفاء' : 'إظهار'}
          className="absolute left-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--cream)]">
          {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <BrandPage>
      <div dir="rtl" className="mx-auto max-w-4xl px-4 pb-20 pt-6 sm:px-5 sm:pt-10">
        {/* Profile header */}
        <BrandCard className="p-6 sm:p-8">
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-right">
            <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-[var(--gold)] font-display text-3xl font-extrabold text-[var(--ink)] shadow-[0_6px_0_var(--gold-deep)]">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <h1 className="font-display text-3xl font-extrabold">{user?.prenom} {user?.nom}</h1>
                <Pill tone={badge.tone}>{badge.label}</Pill>
              </div>
              <p dir="ltr" className="mt-1 text-[var(--ink-soft)] sm:text-right">{user?.email}</p>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">
                عضو منذ: {user?.dateInscription ? new Date(user.dateInscription).toLocaleDateString('ar-MA') : '-'}
              </p>
            </div>
          </div>
        </BrandCard>

        <Tabs defaultValue="info" dir="rtl" className="mt-6 w-full">
          <TabsList className="mb-5 h-auto flex-wrap justify-start gap-1 rounded-full bg-white p-1 ring-1 ring-black/5">
            <TabsTrigger value="info" className={tabClass}><UserRound className="ml-1.5 h-4 w-4" />المعلومات الشخصية</TabsTrigger>
            <TabsTrigger value="security" className={tabClass}><Shield className="ml-1.5 h-4 w-4" />الأمان</TabsTrigger>
          </TabsList>

          <TabsContent value="info">
            <BrandCard className="p-6 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-extrabold">المعلومات الشخصية</h2>
                {isEditing ? (
                  <PressButton size="sm" onClick={handleSave} disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    حفظ
                  </PressButton>
                ) : (
                  <PressButton tone="white" size="sm" onClick={() => setIsEditing(true)}>
                    <Edit className="h-4 w-4" />
                    تعديل
                  </PressButton>
                )}
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <Label htmlFor="firstName" className="mb-1.5 block font-semibold">الاسم</Label>
                  <Input id="firstName" value={formData.firstName} disabled={!isEditing} className={inputClass}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="lastName" className="mb-1.5 block font-semibold">اللقب</Label>
                  <Input id="lastName" value={formData.lastName} disabled={!isEditing} className={inputClass}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="email" className="mb-1.5 block font-semibold">البريد الإلكتروني</Label>
                  <Input id="email" type="email" dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                    value={user?.email || ''} disabled className={`${inputClass} text-right`} />
                  <p className="mt-1 text-xs text-[var(--ink-soft)]">لا يمكن تغيير البريد الإلكتروني</p>
                </div>
                <div>
                  <Label htmlFor="phoneNumber" className="mb-1.5 block font-semibold">رقم الهاتف</Label>
                  <Input id="phoneNumber" dir="ltr" value={formData.phoneNumber} disabled={!isEditing} className={`${inputClass} text-right`}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })} />
                </div>
              </div>
            </BrandCard>
          </TabsContent>

          <TabsContent value="security">
            <BrandCard className="p-6 sm:p-7">
              <h2 className="mb-5 flex items-center gap-2 font-display text-2xl font-extrabold">
                <Shield className="h-5 w-5 text-[var(--brand)]" />
                تغيير كلمة المرور
              </h2>
              <div className="max-w-md space-y-4">
                {passwordField('كلمة المرور الحالية', passwordData.currentPassword,
                  v => setPasswordData({ ...passwordData, currentPassword: v }), showCurrentPassword, () => setShowCurrentPassword(!showCurrentPassword))}
                {passwordField('كلمة المرور الجديدة', passwordData.newPassword,
                  v => setPasswordData({ ...passwordData, newPassword: v }), showNewPassword, () => setShowNewPassword(!showNewPassword))}
                {passwordField('تأكيد كلمة المرور', passwordData.confirmPassword,
                  v => setPasswordData({ ...passwordData, confirmPassword: v }), showConfirmPassword, () => setShowConfirmPassword(!showConfirmPassword))}
                <PressButton onClick={handleChangePassword} disabled={passwordLoading} className="w-full sm:w-auto">
                  {passwordLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  تحديث كلمة المرور
                </PressButton>
              </div>
            </BrandCard>
          </TabsContent>
        </Tabs>

        {/* Devices: its own page */}
        <button type="button" onClick={() => navigate('/devices')}
          className="mt-6 flex w-full items-center gap-4 rounded-[28px] bg-white p-5 text-right ring-1 ring-black/5 transition hover:ring-[var(--gold)]">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)]"><Smartphone className="h-5 w-5" /></span>
          <span className="flex-1">
            <span className="block font-bold">الأجهزة</span>
            <span className="block text-sm text-[var(--ink-soft)]">الأجهزة المتصلة بحسابك</span>
          </span>
          <ChevronLeft className="h-5 w-5 text-[var(--ink-soft)]" />
        </button>
      </div>
    </BrandPage>
  );
}
