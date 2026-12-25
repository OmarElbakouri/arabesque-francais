import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  FileText,
  DollarSign,
  UserCog,
  MessageSquare,
  Bell,
  Video,
  Settings,
  CreditCard,
  KeyRound
} from 'lucide-react';
import { PAYMENTS_CHANGED, adminService } from '@/services/adminService';
import { useAuthStore } from '@/stores/authStore';
import BackOfficeShell, { type BackOfficeNavItem } from '@/components/brand/BackOfficeShell';

export default function AdminLayout() {
  const { user, logout } = useAuthStore();

  // Payments waiting for a decision, shown next to "Paiements"
  const isAdmin = user?.role === 'ADMIN';
  const [toCheck, setToCheck] = useState(0);
  useEffect(() => {
    if (!isAdmin) return;
    const load = () => adminService.countPaymentQueue().then(setToCheck).catch(() => { /* badge only */ });
    load();
    const timer = window.setInterval(load, 60_000);
    window.addEventListener(PAYMENTS_CHANGED, load);
    return () => { window.clearInterval(timer); window.removeEventListener(PAYMENTS_CHANGED, load); };
  }, [isAdmin]);

  // Check if user is admin
  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }

  const navItems: BackOfficeNavItem[] = [
    { icon: LayoutDashboard, label: 'Tableau de bord', path: '/admin', exact: true },
    { icon: Users, label: 'Utilisateurs', path: '/admin/users' },
    { icon: KeyRound, label: 'Réinit. Mot de passe', path: '/admin/password-reset' },
    { icon: UserCog, label: 'Équipe Commerciale', path: '/admin/sales' },
    { icon: BookOpen, label: 'Cours', path: '/admin/courses' },
    { icon: Video, label: 'Chapitres & Vidéos', path: '/admin/chapters' },
    { icon: FileText, label: 'Documents', path: '/admin/documents' },
    { icon: DollarSign, label: 'Paiements', path: '/admin/payments', badge: toCheck },
    { icon: CreditCard, label: 'Paiements Directs', path: '/admin/direct-payments' },
    { icon: MessageSquare, label: 'Crédits IA', path: '/admin/ai-credits' },
    { icon: Bell, label: 'Notifications', path: '/admin/notifications' },
    { icon: Settings, label: 'Paramètres', path: '/admin/settings' },
  ];

  return (
    <BackOfficeShell
      title="Admin BCLT"
      subtitle="Panneau de contrôle"
      role="Administrateur"
      navItems={navItems}
      user={user}
      onLogout={logout}
    />
  );
}
