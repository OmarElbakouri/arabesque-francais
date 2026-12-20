import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { BrandPage, pressClass } from "@/components/brand/brand";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <BrandPage>
      <div dir="rtl" className="flex min-h-[80vh] items-center justify-center px-4">
        <div className="text-center">
          <p className="font-display text-[96px] font-extrabold leading-none text-[var(--gold)] [text-shadow:0_6px_0_var(--gold-deep)]">404</p>
          <h1 className="mt-6 font-display text-3xl font-extrabold">الصفحة غير موجودة</h1>
          <p dir="ltr" className="mt-2 text-[var(--ink-soft)]">Oops! Page not found</p>
          <Link to="/" className={`${pressClass("gold", "lg")} mt-8`}>العودة إلى الصفحة الرئيسية</Link>
        </div>
      </div>
    </BrandPage>
  );
};

export default NotFound;
