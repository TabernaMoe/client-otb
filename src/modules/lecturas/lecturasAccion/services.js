import { api } from '../../../services/api';
import { toServiceError } from '../../../services/error';

export class LectraAccionService {
  static async getLecturasAccion({ accion_id }) {
    try {
      const response = await api.get(
        `/admin/lectura/historial-accion/${accion_id}`,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async create({ id, payload }) {
    try {
      const response = await api.post(`/admin/lectura/${id}`, payload);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
