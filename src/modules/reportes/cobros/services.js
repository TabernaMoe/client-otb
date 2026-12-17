import { api } from '../../../services/api';
import { toServiceError } from '../../../services/error';

export class CobroService {
  static async getCobroBySocioByRangoFecha({
    page,
    limit,
    search,
    tipo_cobro,
    estado,
    socio_id,
    fecha_inicio,
    fecha_final,
    tipo_accion,
    calle_id,
  }) {
    try {
      const response = await api.get('/admin/reportes/cobro/socios', {
        params: {
          page,
          limit,
          search,
          tipo_cobro,
          estado,
          socio_id,
          fecha_inicio,
          fecha_final,
          tipo_accion,
          calle_id,
        },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getCobroByAccionByRangoFecha({
    page,
    limit,
    search,
    tipo_cobro,
    estado,
    accion_id,
    fecha_inicio,
    fecha_final,
    calle_id,
  }) {
    try {
      const response = await api.get('/admin/reportes/cobro/acciones', {
        params: {
          page,
          limit,
          search,
          tipo_cobro,
          estado,
          accion_id,
          fecha_inicio,
          fecha_final,
          calle_id,
        },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getSelectSocio({ search }) {
    try {
      const response = await api.get('/admin/reportes/cobro/select-socios', {
        params: { search },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getSelectAccion({ search, tipo_servicio }) {
    try {
      const response = await api.get('/admin/reportes/cobro/select-acciones', {
        params: { search, tipo_servicio },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getSelectCalle() {
    try {
      const response = await api.get('/admin/reportes/cobro/select-calles');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
