import { api } from '../../services/api';
import { toServiceError } from '../../services/error';

export class SocioServices {
  static async getAll() {
    try {
      const response = await api.get('/admin/socio');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }

  static async getById({ id }) {
    try {
      const response = await api.get(`/admin/socio/${id}`);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }

  static async create(payload) {
    const { data } = await api.post('/admin/socio', payload);
    return data;
  }

  static async update(id, payload) {
    const { data } = await api.patch(`/admin/socio/${id}`, payload);
    return data;
  }

  static async cambiarEstado({ id }) {
    try {
      const response = await api.patch(`/admin/socio/cambiar-estado/${id}`);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
