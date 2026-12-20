import { useState, useEffect } from 'react';
import { BrandPage, BrandCard, Pill, PressButton, type PillTone } from '@/components/brand/brand';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Bell, CheckCheck, Trash2, Mail, MailOpen, RefreshCw, Eye, Clock, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from '@/lib/api';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  readAt: string | null;
  sentAt: string | null;
  deepLink: string | null;
  createdAt: string;
}

const Messages = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedMessage, setSelectedMessage] = useState<Notification | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { toast } = useToast();

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/user/notifications');
      setNotifications(response.data.data || []);
      
      // Calculate unread count
      const unread = (response.data.data || []).filter((n: Notification) => !n.isRead).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les messages",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id: number) => {
    try {
      await api.put(`/user/notifications/${id}/read`);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/user/notifications/read-all');
      setNotifications(prev => 
        prev.map(n => ({ ...n, isRead: true, readAt: new Date().toISOString() }))
      );
      setUnreadCount(0);
      toast({
        title: "Succès",
        description: "Tous les messages ont été marqués comme lus"
      });
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite",
        variant: "destructive"
      });
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      await api.delete(`/user/notifications/${id}`);
      const notification = notifications.find(n => n.id === id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      if (notification && !notification.isRead) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      toast({
        title: "Supprimé",
        description: "Message supprimé avec succès"
      });
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le message",
        variant: "destructive"
      });
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Message type → brand pill tone
  const typeTone = (type: string): PillTone =>
    type === 'URGENT' ? 'coral' : type === 'SUCCESS' ? 'mint' : type === 'WARNING' ? 'gold' : type === 'SYSTEM' ? 'ink' : 'brand';
  const typeSoft = (type: string) =>
    type === 'URGENT' ? 'bg-[var(--coral-soft)]' : type === 'SUCCESS' ? 'bg-[var(--mint-soft)]'
      : type === 'WARNING' ? 'bg-[var(--gold-soft)]' : 'bg-[var(--brand-soft)]';

  const openDetails = (notification: Notification) => {
    setSelectedMessage(notification);
    setDetailsOpen(true);
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
  };

  return (
    <BrandPage>
      <div dir="ltr" className="mx-auto max-w-3xl px-4 pb-20 pt-6 text-left sm:px-5 sm:pt-10">
        {/* Header */}
        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[var(--gold)] text-[var(--ink)] shadow-[0_5px_0_var(--gold-deep)]">
              <Bell className="h-7 w-7" />
            </span>
            <div>
              <h1 className="font-display text-3xl font-extrabold">Mes Messages</h1>
              <p className="text-sm text-[var(--ink-soft)]">
                {unreadCount > 0
                  ? `${unreadCount} message${unreadCount > 1 ? 's' : ''} non lu${unreadCount > 1 ? 's' : ''}`
                  : 'Tous vos messages sont lus'}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <PressButton tone="white" size="sm" onClick={fetchNotifications} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Actualiser
            </PressButton>
            {unreadCount > 0 && (
              <PressButton size="sm" onClick={markAllAsRead}>
                <CheckCheck className="h-4 w-4" />
                Tout marquer lu
              </PressButton>
            )}
          </div>
        </div>

        <BrandCard className="overflow-hidden">
          <div className="border-b border-[var(--line)] bg-[var(--cream)] px-5 py-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
              <Mail className="h-5 w-5 text-[var(--brand)]" />
              Boîte de réception
            </h2>
            <p className="text-sm text-[var(--ink-soft)]">Les messages et notifications de l'administration</p>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-16 text-center">
              <div>
                <RefreshCw className="mx-auto mb-3 h-10 w-10 animate-spin text-[var(--gold-deep)]" />
                <p className="text-[var(--ink-soft)]">Chargement...</p>
              </div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="px-4 py-16 text-center">
              <div className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-[var(--cream)]">
                <Bell className="h-10 w-10 text-[var(--ink-soft)]" />
              </div>
              <p className="mb-1 text-lg font-bold">Aucun message</p>
              <p className="text-sm text-[var(--ink-soft)]">Vous n'avez pas encore reçu de messages</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--line)]">
              {notifications.map((notification) => (
                <div key={notification.id}
                  className={`p-4 transition-colors hover:bg-[var(--cream)] sm:px-5 ${!notification.isRead ? 'bg-[color-mix(in_srgb,var(--gold-soft)_45%,transparent)]' : ''}`}>
                  <div className="flex items-start gap-3 sm:gap-4">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${notification.isRead ? 'bg-[var(--cream)] text-[var(--ink-soft)]' : 'bg-[var(--gold)] text-[var(--ink)]'}`}>
                      {notification.isRead ? <MailOpen className="h-5 w-5" /> : <Mail className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <h3 dir="auto" className="font-bold">{notification.title || 'Notification'}</h3>
                        {!notification.isRead && <Pill tone="gold">Nouveau</Pill>}
                        <Pill tone={typeTone(notification.type)}>{notification.type}</Pill>
                      </div>
                      <p dir="auto" className="mb-2 line-clamp-1 text-sm text-[var(--ink-soft)]">{notification.message}</p>
                      <span className="flex items-center gap-1 text-xs text-[var(--ink-soft)]">
                        <Clock className="h-3 w-3" />
                        {formatDate(notification.sentAt || notification.createdAt)}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <PressButton tone="white" size="sm" className="!px-3 !py-1.5 text-xs" onClick={() => openDetails(notification)}>
                        <Eye className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Détails</span>
                      </PressButton>
                      <button type="button" aria-label="Supprimer"
                        className="grid h-9 w-9 place-items-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--coral-soft)] hover:text-[var(--coral-ink)]"
                        onClick={(e) => { e.stopPropagation(); deleteNotification(notification.id); }}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </BrandCard>

        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent dir="ltr" className="max-w-lg rounded-[28px] text-left">
            <DialogHeader className="text-left">
              <div className="mb-2 flex items-center gap-3">
                <span className={`grid h-10 w-10 place-items-center rounded-full ${selectedMessage ? typeSoft(selectedMessage.type) : ''}`}>
                  <Mail className="h-5 w-5 text-[var(--brand)]" />
                </span>
                <div>
                  <DialogTitle dir="auto" className="font-display text-xl">{selectedMessage?.title || 'Message'}</DialogTitle>
                  <DialogDescription className="mt-1 flex items-center gap-2">
                    <Calendar className="h-3 w-3" />
                    {formatDate(selectedMessage?.sentAt || selectedMessage?.createdAt || null)}
                  </DialogDescription>
                </div>
              </div>
              {selectedMessage && <Pill tone={typeTone(selectedMessage.type)} className="w-fit">{selectedMessage.type}</Pill>}
            </DialogHeader>
            <div className={`mt-4 rounded-2xl p-4 ${selectedMessage ? typeSoft(selectedMessage.type) : ''}`}>
              <p dir="auto" className="whitespace-pre-wrap text-sm leading-relaxed">{selectedMessage?.message}</p>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <PressButton tone="white" size="sm" onClick={() => setDetailsOpen(false)}>Fermer</PressButton>
              <PressButton tone="white" size="sm" className="text-[var(--coral-ink)]"
                onClick={() => { if (selectedMessage) { deleteNotification(selectedMessage.id); setDetailsOpen(false); } }}>
                <Trash2 className="h-4 w-4" />
                Supprimer
              </PressButton>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </BrandPage>
  );
};

export default Messages;
