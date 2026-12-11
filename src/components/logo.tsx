import Image from "next/image";
export function Logo({ className = "", sizes = "122px", prominent = false }: { className?: string; sizes?: string; prominent?: boolean }) {
  return <span className={`logo-crop ${className}`}><Image src="/logo.png" alt="" width={940} height={788} sizes={sizes} loading={prominent ? "eager" : "lazy"} fetchPriority={prominent ? "high" : undefined} /></span>;
}
