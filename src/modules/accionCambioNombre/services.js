import { api } from '../../services/api';
import { toServiceError } from '../../services/error';

export class CambioNombreServices {
  static async getAll({ limit, page, search = '', tipo_servicio }) {
    try {
      const response = await api.get('/admin/acciones/cambio-nombre', {
        params: {
          limit,
          page,
          search,
          tipo_servicio,
        },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getSocios({ search }) {
    try {
      const response = await api.get('/admin/acciones/cambio-nombre/socios', {
        params: { search },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getAcciones({ search, tipo_servicio }) {
    try {
      const response = await api.get('/admin/acciones/cambio-nombre/acciones', {
        params: { search, tipo_servicio },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async create({ payload }) {
    try {
      const response = await api.post('/admin/acciones/cambio-nombre', payload);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
