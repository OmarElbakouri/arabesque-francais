import { useNavigate, Navigate } from 'react-router-dom';
import { Users, Settings, UserPlus } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import BackOfficeShell, { type BackOfficeNavItem } from '@/components/brand/BackOfficeShell';

const CommercialLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  if (!user || user.role !== 'COMMERCIAL') {
    return <Navigate to="/login" replace />;
  }

  const navItems: BackOfficeNavItem[] = [
    { icon: Users, label: 'Utilisateurs', path: '/commercial', exact: true },
    { icon: UserPlus, label: 'Créer un compte', path: '/commercial/create-user' },
    { icon: Settings, label: 'Paramètres', path: '/commercial/settings' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <BackOfficeShell
      title="BCLT Commercial"
      subtitle="Tableau de bord - Commercial"
      role="Commercial"
      navItems={navItems}
      user={user}
      onLogout={handleLogout}
    />
  );
};

export default CommercialLayout;
