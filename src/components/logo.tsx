import Image from "next/image";
export function Logo({ className = "", sizes = "122px", prominent = false }: { className?: string; sizes?: string; prominent?: boolean }) {
  return <span className={`logo-crop ${className}`}><Image src="/logo.png" alt="" width={940} height={788} sizes={sizes} quality={100} loading="eager" fetchPriority={prominent ? "high" : undefined} /></span>;
}

function HeaderLogo() {
  return <span className="logo-crop header-brand-logo"><Image src="/logo-mark.png" alt="" width={373} height={373} unoptimized loading="eager" /></span>;
}

export function BrandMarks() {
  return <span className="brand-marks" aria-hidden="true">
    <span className="partner-logo partner-uin" />
    <span className="partner-logo partner-lppm" />
    <HeaderLogo />
  </span>;
}
