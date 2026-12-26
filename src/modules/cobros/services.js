import { api } from '../../services/api';
import { toServiceError } from '../../services/error';

export class CobrosServices {
  static async getSocios({ search = '' }) {
    try {
      const response = await api.get('/admin/cobros/socios', {
        params: { search },
      });
      return response.data;
    } catch (error) {
      return toServiceError(error);
    }
  }
  static async getCobrosBySocio({ socio_id, tipo_cobro }) {
    try {
      const response = await api.get(`/admin/cobros/socios/${socio_id}`, {
        params: { tipo_cobro },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async PagarCobro({ payload }) {
    try {
      const response = await api.post('/admin/cobros/pagar', payload);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
