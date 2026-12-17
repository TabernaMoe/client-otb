import { api } from '../../../services/api';
import { toServiceError } from '../../../services/error';

export class EgresoReportesService {
  static async getEgresoByRangoFehcas({
    estado,
    fecha_final,
    fecha_inicio,
    limit,
    page,
    search,
  }) {
    try {
      const response = await api.get('admin/reportes/egresos', {
        params: { limit, page, search, fecha_final, fecha_inicio, estado },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
