import { api } from '../../services/api';
import { toServiceError } from '../../services/error';

export class ReciboUniversalServices {
  static async getAcciones({ tipo_servicio, search }) {
    try {
      const response = await api.get(
        '/admin/cobros/recibo-uniserval/acciones',
        {
          params: {
            tipo_servicio,
            search,
          },
        },
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async create({ payload }) {
    try {
      const response = await api.post(
        '/admin/cobros/recibo-uniserval',
        payload,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
