export default function Loading({
  variant = 'container',
  message = 'Cargando...',
  size = 'md',
  className = '',
}) {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-10 w-10 border-4',
    lg: 'h-14 w-14 border-4',
    xl: 'h-20 w-20 border-[5px]',
  };

  const isButton = variant === 'button';

  const spinner = (
    <span
      aria-hidden="true"
      className={`
        inline-block shrink-0 animate-spin rounded-full
        ${isButton ? sizes.sm : sizes[size] || sizes.md}
        ${
          isButton
            ? 'border-current border-t-transparent'
            : 'border-emerald-100 border-t-emerald-600'
        }
      `}
    />
  );

  // CARGANDO DENTRO DE UN BOTÓN
  if (isButton) {
    return (
      <span
        role="status"
        className={`inline-flex items-center justify-center gap-2 ${className}`}
      >
        {spinner}

        {message && <span className="text-sm font-semibold">{message}</span>}
      </span>
    );
  }

  // CARGANDO EN TODA LA PANTALLA
  if (variant === 'fullscreen') {
    return (
      <div
        role="status"
        className={`
          fixed inset-0 z-9999
          flex items-center justify-center
          bg-slate-950/30 backdrop-blur-xs
          ${className}
        `}
      >
        <div
          className="
            flex min-w-48 flex-col items-center
            justify-center gap-4 rounded-2xl
            bg-white px-8 py-7 shadow-2xl
          "
        >
          {spinner}

          {message && (
            <p className="text-sm font-semibold text-slate-600">{message}</p>
          )}
        </div>
      </div>
    );
  }

  // CARGANDO DENTRO DE UN CONTENEDOR
  return (
    <div
      role="status"
      className={`
        flex min-h-48 w-full flex-col
        items-center justify-center gap-4
        ${className}
      `}
    >
      {spinner}

      {message && (
        <p className="animate-pulse text-sm font-medium text-slate-500">
          {message}
        </p>
      )}
    </div>
  );
}
