import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandPage, BrandCard, Pill, PressButton } from '@/components/brand/brand';
import {
    Smartphone,
    Tablet,
    Laptop,
    Monitor,
    HelpCircle,
    Trash2,
    LogOut,
    Shield,
    Clock,
    Wifi
} from 'lucide-react';
import { deviceSessionService, DeviceInfo } from '@/services/deviceSessionService';
import { useAuthStore } from '@/stores/authStore';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from 'sonner';

// Get device icon based on type
function getDeviceIcon(type: string) {
    switch (type?.toUpperCase()) {
        case 'PHONE':
            return <Smartphone className="h-8 w-8" />;
        case 'TABLET':
            return <Tablet className="h-8 w-8" />;
        case 'LAPTOP':
            return <Laptop className="h-8 w-8" />;
        case 'DESKTOP':
            return <Monitor className="h-8 w-8" />;
        default:
            return <HelpCircle className="h-8 w-8" />;
    }
}

// Format date to readable format
function formatDate(dateString: string): string {
    if (!dateString) return 'Jamais';

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} minute${diffMins > 1 ? 's' : ''}`;
    if (diffHours < 24) return `Il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`;
    if (diffDays < 7) return `Il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`;

    return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

export default function DevicesPage() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuthStore();
    const [devices, setDevices] = useState<DeviceInfo[]>([]);
    const [loading, setLoading] = useState(true);
    const [removing, setRemoving] = useState<number | null>(null);

    // Redirect if not authenticated
    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    // Fetch devices on mount
    useEffect(() => {
        fetchDevices();
    }, []);

    const fetchDevices = async () => {
        try {
            setLoading(true);
            const devicesList = await deviceSessionService.getUserDevices();
            setDevices(devicesList);
        } catch (error) {
            console.error('Failed to fetch devices:', error);
            toast.error('Impossible de charger vos appareils');
        } finally {
            setLoading(false);
        }
    };

    const removeDevice = async (deviceId: number) => {
        try {
            setRemoving(deviceId);
            await deviceSessionService.removeDevice(deviceId);
            toast.success('Appareil supprimé avec succès');
            // Refresh devices list
            await fetchDevices();
        } catch (error: any) {
            console.error('Failed to remove device:', error);
            toast.error(error.message || 'Impossible de supprimer l\'appareil');
        } finally {
            setRemoving(null);
        }
    };

    const logoutFromAllDevices = async () => {
        try {
            setLoading(true);
            await deviceSessionService.logoutFromAllDevices();
            toast.success('Déconnecté de tous les appareils');
            // Logout current user
            useAuthStore.getState().logout();
            navigate('/login');
        } catch (error) {
            console.error('Failed to logout from all devices:', error);
            toast.error('Erreur lors de la déconnexion');
        } finally {
            setLoading(false);
        }
    };

    const confirmClass = 'rounded-2xl bg-[var(--coral)] text-white hover:bg-[var(--coral-ink)]';
    return (
        <BrandPage>
            <div dir="ltr" className="mx-auto max-w-4xl px-4 pb-20 pt-6 text-left sm:px-5 sm:pt-10">
                <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Mes Appareils</h1>
                <p className="mt-2 text-[var(--ink-soft)] sm:text-lg">
                    Gérez les appareils connectés à votre compte. Maximum 3 appareils autorisés.
                </p>

                {/* Info */}
                <div className="mt-6 flex items-start gap-4 rounded-[24px] bg-[var(--brand-soft)] p-5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/70 text-[var(--brand)]"><Shield className="h-5 w-5" /></span>
                    <div>
                        <h3 className="mb-1 font-bold text-[var(--brand)]">Sécurité du compte</h3>
                        <p className="text-sm leading-relaxed text-[var(--ink)]">
                            Vous pouvez vous connecter sur <strong>maximum 3 appareils</strong> différents.
                            Si vous vous connectez sur un 4ème appareil, le plus ancien sera automatiquement déconnecté.
                            <br /><br />
                            <strong>Note :</strong> Pendant un cours, une seule session peut être active à la fois.
                            Si vous commencez un cours sur un autre appareil, l'ancienne session sera terminée.
                        </p>
                    </div>
                </div>

                {/* Count + log out everywhere */}
                <div className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-3">
                    <Pill tone={devices.length >= 3 ? 'coral' : 'plain'} className="text-sm">{devices.length} / 3 appareils</Pill>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <PressButton tone="white" size="sm" className="text-[var(--coral-ink)]">
                                <LogOut className="h-4 w-4" />
                                Déconnecter tous les appareils
                            </PressButton>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="rounded-[28px]">
                            <AlertDialogHeader>
                                <AlertDialogTitle>Déconnecter tous les appareils ?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Vous serez déconnecté de tous vos appareils, y compris celui-ci.
                                    Vous devrez vous reconnecter.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel className="rounded-2xl">Annuler</AlertDialogCancel>
                                <AlertDialogAction onClick={logoutFromAllDevices} className={confirmClass}>Déconnecter tout</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>

                {loading ? (
                    <div className="grid gap-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex animate-pulse items-center gap-4 rounded-[24px] bg-white p-5 ring-1 ring-black/5">
                                <div className="h-12 w-12 rounded-2xl bg-[var(--cream-deep)]" />
                                <div className="flex-1">
                                    <div className="mb-2 h-5 w-32 rounded bg-[var(--cream-deep)]" />
                                    <div className="h-4 w-48 rounded bg-[var(--cream-deep)]" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : devices.length === 0 ? (
                    <BrandCard className="py-12 text-center">
                        <Smartphone className="mx-auto mb-4 h-12 w-12 text-[var(--ink-soft)]" />
                        <h3 className="mb-2 text-lg font-bold">Aucun appareil enregistré</h3>
                        <p className="text-[var(--ink-soft)]">Les appareils apparaîtront ici après votre connexion.</p>
                    </BrandCard>
                ) : (
                    <div className="grid gap-3">
                        {devices.map((device) => (
                            <div key={device.id}
                                className={`flex items-center gap-4 rounded-[24px] bg-white p-4 ring-1 sm:p-5 ${device.isCurrentDevice ? 'ring-2 ring-[var(--mint)]' : 'ring-black/5'}`}>
                                <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${device.isCurrentDevice ? 'bg-[var(--mint-soft)] text-[var(--mint-ink)]' : 'bg-[var(--cream)] text-[var(--ink-soft)]'}`}>
                                    {getDeviceIcon(device.deviceType)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="mb-1 flex flex-wrap items-center gap-2">
                                        <h3 className="truncate font-bold">{device.deviceName || 'Appareil inconnu'}</h3>
                                        {device.isCurrentDevice && <Pill tone="mint">Cet appareil</Pill>}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--ink-soft)]">
                                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDate(device.lastLoginAt)}</span>
                                        {device.ipAddress && <span className="flex items-center gap-1"><Wifi className="h-3 w-3" />{device.ipAddress}</span>}
                                    </div>
                                </div>
                                {!device.isCurrentDevice && (
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <button type="button" disabled={removing === device.id} aria-label="Supprimer cet appareil"
                                                className="grid h-10 w-10 place-items-center rounded-full text-[var(--coral-ink)] hover:bg-[var(--coral-soft)] disabled:opacity-50">
                                                {removing === device.id ? <span className="animate-spin">⏳</span> : <Trash2 className="h-5 w-5" />}
                                            </button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent className="rounded-[28px]">
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Supprimer cet appareil ?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    L'appareil "{device.deviceName}" sera déconnecté de votre compte.
                                                    Pour le réutiliser, vous devrez vous reconnecter.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel className="rounded-2xl">Annuler</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => removeDevice(device.id)} className={confirmClass}>Supprimer</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <PressButton tone="white" size="sm" className="mt-8" onClick={() => navigate(-1)}>← Retour</PressButton>
            </div>
        </BrandPage>
    );
}
