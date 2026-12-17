import { api } from '../../../services/api';
import { toServiceError } from '../../../services/error';

export class AccionService {
  static async getAll({ tipo_servicio, calle_id, tarifa_id, estado }) {
    try {
      const response = await api.get('/admin/reportes/accion', {
        params: { tipo_servicio, calle_id, tarifa_id, estado },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getSelectTarifa() {
    try {
      const response = await api.get('/admin/reportes/accion/tarifa');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getSelectCalle() {
    try {
      const response = await api.get('/admin/reportes/accion/calle');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
