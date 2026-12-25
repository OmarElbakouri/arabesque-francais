import api from '@/lib/api';

export type PlanKey = 'NORMAL' | 'VIP';

/** Student's bank transfer request, as returned by GET /payment-requests/current. */
export interface PaymentRequestState {
  state: 'NONE' | 'PENDING' | 'REFUSED' | 'ACCEPTED';
  currentPlan: string;
  canSubmit: boolean;
  prices: Record<PlanKey, number>;
  planName?: PlanKey | null;
  amount?: number;
  sentAt?: string;
  refusalReason?: string | null;
}

export const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
export const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

/** Phone photos often weigh more than the limit: reduce those, leave everything else untouched. */
async function shrinkPhoto(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.size <= MAX_RECEIPT_BYTES) return file;
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 2200 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('image'))), 'image/jpeg', 0.85));
}

export const paymentRequestService = {
  current: async (): Promise<PaymentRequestState> => (await api.get('/payment-requests/current')).data.data,

  submit: async (data: { planName: PlanKey; bank: string; phone: string; receipt: File }): Promise<PaymentRequestState> => {
    const form = new FormData();
    form.append('planName', data.planName);
    form.append('bank', data.bank);
    form.append('phone', data.phone);
    form.append('receipt', await shrinkPhoto(data.receipt), 'receipt');
    const response = await api.post('/payment-requests', form, {
      headers: { 'Content-Type': 'multipart/form-data' }, // the client's default is JSON
      timeout: 120_000,
    });
    return response.data.data;
  },
};
