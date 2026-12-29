import z from 'zod';
import {
  reqDecimal,
  reqInteger,
  reqString,
  reqIntegerSelect,
} from '../../validators/funcionesZod.js';

export const crearCobroSchema = z.object({
  accion_id: reqIntegerSelect('Accion'),
  concepto: reqString({ label: 'Conceto', min: 5 }),
  descripcion: reqString({ label: 'Descripcion', min: 5 }),
  monto: reqDecimal({ label: 'Monto' }),
});
