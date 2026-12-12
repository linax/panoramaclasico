/** Marca: un calderon, el signo que pide sostener la nota. Decorativo. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 40 28" className={className}>
      <path d="M3 24 C 3 6, 37 6, 37 24" fill="none" className="stroke-gold" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="20" cy="21" r="3.6" className="fill-gold" />
    </svg>
  );
}

/** Separador de programa de mano: filete dorado con un rotulo al centro. */
export function Ornament({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center gap-4 text-gold ${className}`}>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/60" />
      {label ? (
        <span className="font-serif text-lg italic tracking-wide">{label}</span>
      ) : (
        <BrandMark className="h-5 w-7" />
      )}
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/60" />
    </div>
  );
}
