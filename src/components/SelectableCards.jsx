export default function SelectableCards({
  label,
  name,
  value,
  options = [],
  onChange,
  multiple = false,
  required = false,
  disabled = false,
  loading = false,
  error,
  columns = 3,
  allowClear = false,
  maxSelected = null,
}) {
  const gridColumns = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
  };

  const selectedValues = Array.isArray(value) ? value : [];

  const errorMessage = Array.isArray(error) ? error[0] : error;

  // VERIFICAR SI UNA OPCIÓN ESTÁ SELECCIONADA
  const isSelected = (id) => {
    return multiple ? selectedValues.includes(id) : value === id;
  };

  // MANEJAR LA SELECCIÓN
  const handleSelect = (id) => {
    if (disabled || loading) return;

    let newValue;

    if (multiple) {
      if (selectedValues.includes(id)) {
        newValue = selectedValues.filter((item) => item !== id);
      } else {
        if (maxSelected !== null && selectedValues.length >= maxSelected) {
          return;
        }

        newValue = [...selectedValues, id];
      }
    } else {
      newValue = allowClear && value === id ? null : id;
    }

    onChange({
      target: {
        name,
        value: newValue,
      },
    });
  };

  return (
    <div className="w-full">
      {/* LABEL */}
      {label && (
        <div className="mb-2">
          <span className="text-sm font-semibold text-slate-700">
            {label}

            {required && <span className="ml-1 text-red-500">*</span>}
          </span>
        </div>
      )}

      {/* CONTENEDOR */}
      <div
        role="group"
        aria-label={label || name}
        aria-invalid={Boolean(errorMessage)}
        className={`
          grid gap-3
          ${gridColumns[columns] || gridColumns[3]}
        `}
      >
        {loading ? (
          // SKELETON
          Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="
                h-14 animate-pulse rounded-xl
                border border-slate-100 bg-slate-100
              "
            />
          ))
        ) : options.length === 0 ? (
          // SIN OPCIONES
          <div
            className="
              col-span-full rounded-xl border
              border-dashed border-slate-300
              bg-slate-50 px-4 py-5 text-center
              text-sm text-slate-400
            "
          >
            No hay opciones disponibles
          </div>
        ) : (
          options.map((option) => {
            const selected = isSelected(option.value);

            const limitReached =
              multiple &&
              maxSelected !== null &&
              selectedValues.length >= maxSelected &&
              !selected;

            const isDisabled = disabled || option.disabled || limitReached;

            return (
              <button
                key={option.value}
                type="button"
                disabled={isDisabled}
                aria-pressed={selected}
                onClick={() => handleSelect(option.value)}
                className={`
                  flex min-h-14 w-full items-center
                  justify-center rounded-xl border
                  px-4 py-3 text-center text-sm
                  font-semibold
                  transition-all duration-200
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-emerald-500
                  focus-visible:ring-offset-2

                  ${
                    selected
                      ? `
                        border-emerald-500
                        bg-emerald-50
                        text-emerald-700
                        shadow-sm
                        ring-1 ring-emerald-500
                      `
                      : `
                        border-slate-200
                        bg-white
                        text-slate-600
                      `
                  }

                  ${
                    isDisabled
                      ? 'cursor-not-allowed opacity-50'
                      : `
                        cursor-pointer
                        hover:border-emerald-400
                        hover:bg-emerald-50
                        hover:text-emerald-700
                        active:scale-[0.98]
                      `
                  }

                  ${errorMessage && !selected ? 'border-red-300' : ''}
                `}
              >
                <span className="wrap-break-word">{option.label}</span>
              </button>
            );
          })
        )}
      </div>

      {/* MENSAJE DE ERROR */}
      {errorMessage && (
        <p className="mt-1.5 text-xs font-medium text-red-500">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
