import { api } from '../../../services/api';
import { toServiceError } from '../../../services/error';

export class DetalleAccionService {
  static async getAll() {
    try {
      const response = await api.get('/admin/acciones/agua/detalle');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getSelectTipoAccion() {
    try {
      const response = await api.get(
        '/admin/acciones/agua/detalle/tipos-accion',
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getById({ id }) {
    try {
      const response = await api.get(`/admin/acciones/agua/detalle/${id}`);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async create({ payload }) {
    try {
      const response = await api.post('/admin/acciones/agua/detalle', payload);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async update({ id, payload }) {
    try {
      const response = await api.patch(
        `/admin/acciones/agua/detalle/${id}`,
        payload,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async cambiarEstado({ id }) {
    try {
      const response = await api.patch(
        `/admin/acciones/agua/detalle/cambiar-estado/${id}`,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
