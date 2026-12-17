import { api } from '../../services/api';
import { toServiceError } from '../../services/error';

export class LecturaService {
  static async getAll() {
    try {
      const response = await api.get('/admin/lectura');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getHistorialAccion({ accion_id }) {
    try {
      const response = await api.get(
        `/admin/lectura/historial-accion/${accion_id}`,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
