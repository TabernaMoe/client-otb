import z from 'zod';
import { reqString } from '../../../validators/funcionesZod';

export const tipoAccionSchema = z.object({
  nombre_tipo_accion: reqString({
    label: 'Tipo accion',
    min: 3,
    max: 100,
  }),
});
