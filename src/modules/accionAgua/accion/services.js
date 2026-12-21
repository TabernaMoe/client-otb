import { api } from '../../../services/api';
import { toServiceError } from '../../../services/error';

export class AccionAguaService {
  static async getAll() {
    try {
      const response = await api.get('/admin/acciones/agua');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getSocios({ search }) {
    try {
      const response = await api.get('/admin/acciones/agua/socios', {
        params: {
          search,
        },
      });
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getTarifas() {
    try {
      const response = await api.get('/admin/acciones/agua/tarifas');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getCalles() {
    try {
      const response = await api.get('/admin/acciones/agua/calles');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getTiposAccion() {
    try {
      const response = await api.get('/admin/acciones/agua/tipos-accion');
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getDetallesAccion({ id }) {
    try {
      const response = await api.get(
        `/admin/acciones/agua/detalles-accion/${id}`,
      );
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async getById({ id }) {
    try {
      const response = await api.get(`/admin/acciones/agua/${id}`);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async create({ payload }) {
    try {
      const response = await api.post(`/admin/acciones/agua`, payload);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
  static async update({ id, payload }) {
    try {
      const response = await api.patch(`/admin/acciones/agua/${id}`, payload);
      return response.data;
    } catch (e) {
      return toServiceError(e);
    }
  }
}
