import z from 'zod';

import { reqInteger, reqEnum, reqString } from '../../validators/funcionesZod';

export const cambioNombreSchema = z
  .object({
    socio_nuevo_id: z.coerce.number().int().positive('Selecciona un socio'),

    accion_id: z.coerce.number().int().positive('Selecciona una acción'),

    tipo: reqEnum({
      label: 'Tipo',
      values: ['AJENO', 'FAMILIAR'],
    }),

    monto: z.preprocess(
      (value) => (value === '' || value === null ? undefined : value),

      z.coerce.number().int('El monto debe ser un número entero').optional(),
    ),

    observacion: reqString({
      label: 'Observación',
      min: 3,
    }),
  })
  .superRefine((data, ctx) => {
    if (data.tipo === 'AJENO') {
      if (data.monto == null) {
        ctx.addIssue({
          code: 'custom',
          path: ['monto'],
          message: 'El monto es obligatorio para un cambio ajeno',
        });
      } else if (data.monto <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['monto'],
          message: 'El monto debe ser mayor a cero',
        });
      }
    }
  });
