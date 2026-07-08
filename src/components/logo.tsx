import logoAsset from "@/assets/logo.png";

// Central logo component. Swap the asset to replace the logo everywhere.
export function ShrineLogo({ className = "size-10", alt = "Munyonyo Martyrs Shrine" }: { className?: string; alt?: string }) {
  return (
    <img
      src={logoAsset}
      alt={alt}
      className={`${className} object-contain shrink-0`}
      draggable={false}
    />
  );
}
