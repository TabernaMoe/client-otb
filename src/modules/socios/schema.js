import { z } from 'zod';

const soloLetras = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;

export const socioSchema = z.object({
  cedula_identidad: z
    .string()
    .trim()
    .min(5, 'Ingrese cedula de identidad')
    .max(12, 'Ingrese un CI válido'),
  ci_expedido: z.string().min(1, 'Seleccione el expedido'),
  nombres: z.string().trim().min(2, 'Ingrese los nombres').max(100),
  primer_apellido: z.string().trim(),
  segundo_apellido: z.string().trim(),
  numero_celular: z
    .string()
    .trim()
    .length(8, 'El celular debe tener 8 dígitos'),
  genero: z.enum(['MASCULINO', 'FEMENINO'], {
    message: 'Seleccione el género',
  }),
});

export const socioUpdateSchema = socioSchema.partial();
