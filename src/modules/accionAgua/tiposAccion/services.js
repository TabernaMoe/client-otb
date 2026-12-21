import { api } from '../../../services/api';
import { toServiceError } from '../../../services/error';

export class TipoAccionService {
  static async getAll() {
    try {
      const response = await api.get('/admin/acciones/agua/tipo-accion');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async create({ payload }) {
    try {
      const response = await api.post(
        '/admin/acciones/agua/tipo-accion',
        payload,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async update({ id, payload }) {
    try {
      const response = await api.put(
        `/admin/acciones/agua/tipo-accion/${id}`,
        payload,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
