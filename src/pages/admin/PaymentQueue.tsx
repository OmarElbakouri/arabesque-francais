import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, Eye, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { bankLabel, isCashAgency } from '@/lib/bankAccounts';
import { PAYMENT_METHOD_DISPLAY } from '@/lib/paymentConstants';
import { PAYMENTS_CHANGED, adminService, type QueuedPayment } from '@/services/adminService';

// The student reads the reason in Arabic; the French label is for the admin
const REASONS = [
  { label: 'Argent non reçu', text: 'لم نتوصل بالمبلغ.' },
  { label: 'Montant incorrect', text: 'المبلغ المحوّل لا يطابق ثمن الباقة.' },
  { label: 'Reçu illisible', text: 'الوصل غير واضح. المرجو إرسال صورة أوضح.' },
];

/** "Demandes à vérifier": pending payments, oldest first, with the receipt and the two decisions. */
export default function PaymentQueue({ onDone }: { onDone: () => void }) {
  const { toast } = useToast();
  const [items, setItems] = useState<QueuedPayment[]>([]);
  const [failed, setFailed] = useState(false);
  const [action, setAction] = useState<{ type: 'accept' | 'refuse'; item: QueuedPayment } | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ url: string; pdf: boolean; item: QueuedPayment } | null>(null);

  const load = useCallback(async () => {
    try {
      setItems(await adminService.getPaymentQueue());
      setFailed(false);
    } catch { setFailed(true); }
  }, []);
  useEffect(() => {
    load();
    const timer = window.setInterval(load, 60_000);
    return () => window.clearInterval(timer);
  }, [load]);

  // Release the private file as soon as the preview closes
  useEffect(() => () => { if (receipt?.url.startsWith('blob:')) URL.revokeObjectURL(receipt.url); }, [receipt]);

  const openReceipt = async (item: QueuedPayment) => {
    if (!item.hasReceipt) return setReceipt({ url: item.receiptUrl!, pdf: false, item });
    try {
      const blob = await adminService.getPaymentReceipt(item.id);
      setReceipt({ url: URL.createObjectURL(blob), pdf: blob.type === 'application/pdf', item });
    } catch {
      toast({ title: 'Erreur', description: "Impossible d'ouvrir le reçu", variant: 'destructive' });
    }
  };

  const decide = async () => {
    if (!action) return;
    setBusy(true);
    try {
      if (action.type === 'accept') await adminService.acceptPayment(action.item.id);
      else await adminService.refusePayment(action.item.id, reason.trim());
      toast({ title: action.type === 'accept' ? 'Plan activé' : 'Demande refusée', description: action.item.userEmail });
      setAction(null);
      onDone();
    } catch (e: any) {
      toast({ title: 'Erreur', description: e?.response?.data?.message || 'Action impossible', variant: 'destructive' });
    } finally {
      setBusy(false);
      load();
      window.dispatchEvent(new Event(PAYMENTS_CHANGED));
    }
  };

  const ask = (type: 'accept' | 'refuse', item: QueuedPayment) => { setReason(''); setAction({ type, item }); };

  return (
    <section aria-labelledby="queue-title" className="space-y-3">
      <h2 id="queue-title" className="flex items-center gap-2 text-xl font-bold">
        Demandes à vérifier {items.length > 0 && <Badge className="bg-yellow-500 text-white">{items.length}</Badge>}
      </h2>
      {failed && <p role="alert" className="text-sm text-red-600">Impossible de charger les demandes. <button className="underline" onClick={load}>Réessayer</button></p>}
      {!failed && items.length === 0 && <p className="text-sm text-muted-foreground">Aucune demande en attente.</p>}
      <div className="grid gap-3 xl:grid-cols-2">
        {items.map(item => (
          <Card key={item.id}>
            <CardContent className="space-y-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold">{item.userName || item.userEmail}</p>
                  <p className="break-all text-sm text-muted-foreground">{item.userEmail}</p>
                  <p className="text-sm">{item.userPhone ? <a href={`tel:${item.userPhone}`} className="underline">{item.userPhone}</a> : 'Téléphone non renseigné'}</p>
                </div>
                <p className="text-right font-bold">{item.planName}<span className="block text-xl">{Number(item.amount)} DH</span></p>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <span>{item.bank ? bankLabel(item.bank) : PAYMENT_METHOD_DISPLAY[item.paymentMethod] || item.paymentMethod}</span>
                <span>{new Date(item.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span>
                {item.commercialName && <span>Commercial : {item.commercialName}</span>}
                <span>{item.submittedByStudent ? "Envoyée par l'étudiant" : "Saisie par l'équipe"}</span>
                {item.waitingHours >= 24 && <Badge className="bg-red-500 text-white"><Clock className="mr-1 h-3 w-3" />Plus de 24 h</Badge>}
              </div>
              {item.duplicateReceipt && (
                <p className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="min-w-0 break-words">Ce même fichier a déjà été envoyé : {item.duplicateReceipt}</span>
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {item.hasReceipt || item.receiptUrl
                  ? <Button size="sm" variant="outline" onClick={() => openReceipt(item)}><Eye className="mr-2 h-4 w-4" />Voir le reçu</Button>
                  : <span className="self-center text-sm text-muted-foreground">Sans reçu</span>}
                <Button size="sm" className="bg-green-600 text-white hover:bg-green-700" onClick={() => ask('accept', item)}><CheckCircle className="mr-2 h-4 w-4" />Accepter</Button>
                <Button size="sm" variant="destructive" onClick={() => ask('refuse', item)}><XCircle className="mr-2 h-4 w-4" />Refuser</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!action} onOpenChange={open => !open && !busy && setAction(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>{action?.type !== 'accept' ? 'Refuser la demande'
              : isCashAgency(action.item.bank) ? `Avez-vous retiré l'argent chez ${bankLabel(action.item.bank)} ?` : "Avez-vous vu l'argent sur le compte bancaire ?"}</DialogTitle>
            <DialogDescription>
              {action?.type === 'accept'
                ? `Le plan ${action.item.planName} (${Number(action.item.amount)} DH) sera activé pour ${action.item.userEmail}. Un reçu seul ne prouve pas que l'argent est arrivé.`
                : `${action?.item.userEmail} verra ce motif et pourra renvoyer un reçu.`}
            </DialogDescription>
          </DialogHeader>
          {action?.type === 'refuse' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {REASONS.map(r => <Button key={r.label} type="button" size="sm" variant="outline" onClick={() => setReason(r.text)}>{r.label}</Button>)}
              </div>
              <Textarea dir="auto" aria-label="Motif du refus" maxLength={500} rows={3} value={reason} onChange={e => setReason(e.target.value)} placeholder="Motif du refus (obligatoire)" />
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" disabled={busy} onClick={() => setAction(null)}>Annuler</Button>
            {action?.type === 'accept'
              ? <Button disabled={busy} className="bg-green-600 text-white hover:bg-green-700" onClick={decide}>{busy ? 'Activation...' : 'Oui, activer le plan'}</Button>
              : <Button disabled={busy || !reason.trim()} variant="destructive" onClick={decide}>{busy ? 'Envoi...' : 'Refuser'}</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!receipt} onOpenChange={open => !open && setReceipt(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[720px]">
          <DialogHeader>
            <DialogTitle>Reçu de paiement</DialogTitle>
            <DialogDescription>{receipt?.item.userEmail} · {receipt?.item.planName} · {Number(receipt?.item.amount)} DH</DialogDescription>
          </DialogHeader>
          {receipt && (receipt.pdf
            ? <iframe title="Reçu de virement" src={receipt.url} className="h-[60vh] w-full rounded-lg border" />
            : <img src={receipt.url} alt="Reçu de virement" className="mx-auto max-h-[60vh] rounded-lg object-contain" />)}
          <DialogFooter>
            {receipt && <Button variant="outline" asChild><a href={receipt.url} target="_blank" rel="noopener noreferrer">Ouvrir en grand</a></Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
