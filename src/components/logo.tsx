import Image from "next/image";
export function Logo({ className = "" }: { className?: string }) {
  return <span className={`logo-crop ${className}`}><Image src="/logo.png" alt="" width={940} height={788} priority /></span>;
}
