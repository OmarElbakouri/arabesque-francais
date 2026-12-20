import { Link } from 'react-router-dom';
import { Newspaper } from 'lucide-react';
import { BrandPage, pressClass } from '@/components/brand/brand';

// The sample articles (invented author and dates) were removed; the blog comes back when real articles exist.
export default function Blog() {
  return (
    <BrandPage>
      <div dir="rtl" className="flex min-h-[75vh] items-center justify-center px-4">
        <div className="max-w-md rounded-[32px] bg-white p-10 text-center ring-1 ring-black/5">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)]">
            <Newspaper className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-extrabold">المدونة قريبًا</h1>
          <p className="mt-2 text-[var(--ink-soft)]">نحضّر مقالات ونصائح لتعلّم الإنجليزية والفرنسية.</p>
          <Link to="/" className={`${pressClass('gold')} mt-6`}>العودة إلى الصفحة الرئيسية</Link>
        </div>
      </div>
    </BrandPage>
  );
}
