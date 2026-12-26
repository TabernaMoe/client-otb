import { api } from '../../../services/api';
import { toServiceError } from '../../../services/error';

export class AccionAlcantarilladoService {
  static async getAll() {
    try {
      const response = await api.get('/admin/acciones/alcantarillado');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getSocios() {
    try {
      const response = await api.get('/admin/acciones/alcantarillado/socios');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getCalles() {
    try {
      const response = await api.get('/admin/acciones/alcantarillado/calles');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getDetallesAccion() {
    try {
      const response = await api.get(
        '/admin/acciones/alcantarillado/detalles-accion',
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getById({ id }) {
    try {
      const response = await api.get(`/admin/acciones/alcantarillado/${id}`);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async create({ payload }) {
    try {
      const response = await api.post(
        `/admin/acciones/alcantarillado/`,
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
        `/admin/acciones/alcantarillado/${id}`,
        payload,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
