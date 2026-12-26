import { api } from '../../../services/api';
import { toServiceError } from '../../../services/error';

export class DetalleAccionService {
  static async getAll() {
    try {
      const response = await api.get('/admin/acciones/alcantarillado/detalle');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getById({ id }) {
    try {
      const response = await api.get(
        `/admin/acciones/alcantarillado/detalle/${id}`,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async create({ payload }) {
    try {
      const response = await api.post(
        '/admin/acciones/alcantarillado/detalle',
        payload,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async update({ id, payload }) {
    try {
      const response = await api.patch(
        `/admin/acciones/alcantarillado/detalle/${id}`,
        payload,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async changeStatus({ id }) {
    try {
      const response = await api.patch(
        `/admin/acciones/alcantarillado/detalle/change-status/${id}`,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
