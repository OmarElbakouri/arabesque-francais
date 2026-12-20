import { useState, useEffect } from 'react';
import { FileText, Download, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandPage, PageHeader, Pill, PressButton, pressClass } from '@/components/brand/brand';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/authStore';
import { documentService, DocumentDTO } from '@/services/documentService';
import { api } from '@/lib/api';
import { SecureImage } from '@/components/SecureImage';
import { getFullUrl } from '@/lib/utils';

export default function Documents() {
  const { toast } = useToast();
  const { user } = useAuthStore();
  const [documents, setDocuments] = useState<DocumentDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  useEffect(() => {
    const loadDocuments = async () => {
      try {
        setLoading(true);
        const data = await documentService.getPublishedDocuments();
        console.log('Documents received:', data);
        
        // Ensure data is an array
        setDocuments(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Erreur lors du chargement des documents:', error);
        toast({
          title: 'خطأ',
          description: 'تعذر تحميل المستندات',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadDocuments();
  }, [toast]);

  const isLocked = (doc: DocumentDTO) => {
    if (!doc.visibility || doc.visibility === 'ALL') return false;
    if (user?.role === 'ADMIN' || user?.role === 'COMMERCIAL') return false;
    // Check if user has a paid plan (NORMAL or VIP)
    if (user?.plan === 'NORMAL' || user?.plan === 'VIP') return false;
    return true;
  };

  const handleDownload = async (doc: DocumentDTO) => {
    if (!doc.fileUrl) return;
    
    try {
      setDownloadingId(doc.id);
      const url = getFullUrl(doc.fileUrl);
      const response = await api.get(url, { responseType: 'blob' });
      
      // Create a blob URL and trigger download
      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', doc.title + (doc.fileUrl.endsWith('.pdf') ? '.pdf' : ''));
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
      
      toast({
        title: 'نجاح',
        description: 'تم تحميل الملف بنجاح',
      });
    } catch (error) {
      console.error('Download failed', error);
      toast({
        title: 'خطأ',
        description: 'فشل تحميل الملف. تأكد من صلاحياتك.',
        variant: 'destructive',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <BrandPage>
        <div dir="rtl" className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 pt-10 sm:px-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-80 animate-pulse rounded-[28px] bg-white ring-1 ring-black/5" />
          ))}
        </div>
      </BrandPage>
    );
  }

  return (
    <BrandPage>
      <div dir="rtl" className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-5 sm:pt-10">
        <PageHeader title="المستندات" sub="ملفات لمرافقة دروسك، جاهزة للتحميل." className="mb-8" />

        {documents.length === 0 ? (
          <div className="rounded-[28px] bg-white py-16 text-center ring-1 ring-black/5">
            <div className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-[var(--cream)]">
              <FileText className="h-10 w-10 text-[var(--ink-soft)]" />
            </div>
            <p className="text-[var(--ink-soft)]">لا توجد مستندات متاحة حالياً.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => {
              const locked = isLocked(doc);
              return (
                <article key={doc.id} className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-white ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(29,42,58,.35)]">
                  <div className="relative flex h-48 w-full items-center justify-center overflow-hidden bg-[var(--cream-deep)]">
                    {doc.imageUrl ? (
                      <SecureImage src={doc.imageUrl} alt={doc.title}
                        className={`h-full w-full object-cover transition-transform duration-300 ${locked ? '' : 'group-hover:scale-105'}`} />
                    ) : (
                      <FileText className="h-16 w-16 text-[var(--ink-soft)]" />
                    )}
                    {locked && (
                      <div className="absolute inset-0 z-10 flex items-center justify-center bg-[color-mix(in_srgb,var(--ink)_45%,transparent)] backdrop-blur-[2px]">
                        <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--gold)] text-[var(--ink)]"><Lock className="h-6 w-6" /></span>
                      </div>
                    )}
                    {doc.category && <Pill tone="plain" className="absolute right-3 top-3 z-20"><bdi>{doc.category}</bdi></Pill>}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 dir="auto" className="line-clamp-1 font-display text-xl font-extrabold">{doc.title}</h2>
                    {doc.description && <p dir="auto" className="mt-1 line-clamp-3 text-sm text-[var(--ink-soft)]">{doc.description}</p>}
                    {doc.fileSize && <p className="mt-2 text-xs text-[var(--ink-soft)]">الحجم: <bdi>{doc.fileSize}</bdi></p>}
                    <div className="mt-auto pt-5">
                      {locked ? (
                        <Link to="/premium-plans" className={`${pressClass('ink', 'md')} w-full`}>
                          <Lock className="h-4 w-4" />
                          متاح للمشتركين فقط
                        </Link>
                      ) : (
                        <PressButton className="w-full" onClick={() => handleDownload(doc)} disabled={downloadingId === doc.id}>
                          {downloadingId === doc.id
                            ? <span className="h-4 w-4 animate-spin rounded-full border-b-2 border-[var(--ink)]" />
                            : <Download className="h-4 w-4" />}
                          {downloadingId === doc.id ? 'جاري التحميل...' : 'تحميل'}
                        </PressButton>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </BrandPage>
  );
}
