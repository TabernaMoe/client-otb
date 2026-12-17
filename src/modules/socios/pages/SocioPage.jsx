import { useEffect, useMemo, useState } from 'react';
import {
  EyeIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  PlusIcon,
  PowerIcon,
  UserIcon,
  BeakerIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import DataTable from '../../../components/DataTable';
import SelectComponent from '../../../components/Select';
import ConfirmModal from '../../../components/ConfirmModal';
import PageHeader from '../../../components/PageHeader';
import SocioModal from '../components/SocioModal';
import SocioDetalleModal from '../components/SocioDetalleModal';
import { SocioServices } from '../services/socio.services';
import DataTableLocal from '../../../components/DataTableLocal';

const estados = [
  { value: '', label: 'Todos' },
  { value: 'true', label: 'Activos' },
  { value: 'false', label: 'Inactivos' },
];

const nombreCompleto = (socio) =>
  [socio.nombres, socio.primer_apellido, socio.segundo_apellido]
    .filter(Boolean)
    .join(' ');

export default function SocioPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [estado, setEstado] = useState('');
  const [formSocio, setFormSocio] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [detalleId, setDetalleId] = useState(null);
  const [confirmSocio, setConfirmSocio] = useState(null);
  const [changing, setChanging] = useState(false);

  const fetchSocios = async () => {
    try {
      setLoading(true);

      const response = await SocioServices.getAll();
      setData(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'No se pudieron cargar los socios',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSocios();
  }, []);

  const filteredData = useMemo(() => {
    const term = search.trim().toLowerCase();

    return data.filter((socio) => {
      const matchSearch =
        String(socio.ci_socio ?? '')
          .toLowerCase()
          .includes(term) || (socio.socio ?? '').toLowerCase().includes(term);

      const matchEstado = estado === '' || socio.estado === (estado === 'true');

      return matchSearch && matchEstado;
    });
  }, [data, search, estado]);

  const changeEstado = async () => {
    try {
      setChanging(true);
      const response = await SocioServices.changeEstado(confirmSocio.id);
      toast.success(response.message);
      setConfirmSocio(null);
      fetchSocios();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'No se pudo cambiar el estado',
      );
    } finally {
      setChanging(false);
    }
  };

  const columns = useMemo(
    () => [
      { accessorKey: 'ci_socio', header: 'CEDULA IDENTIDAD' },
      { accessorKey: 'socio', header: 'NOMBRE COMPLETO' },
      { accessorKey: 'numero_celular', header: 'CELULAR' },
      { accessorKey: 'genero', header: 'GENERO' },
      { accessorKey: 'nombre_usuario', header: 'USUARIO' },
      {
        accessorKey: 'estado',
        header: 'Estado',
        cell: ({ getValue }) => (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-bold ${getValue() ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}
          >
            {getValue() ? 'Activo' : 'Inactivo'}
          </span>
        ),
      },
      {
        id: 'acciones',
        header: 'Acciones',
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setDetalleId(row.original.id)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              title="Ver detalle"
            >
              <EyeIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => {
                setFormSocio(row.original);
                setFormOpen(true);
              }}
              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
              title="Editar"
            >
              <PencilSquareIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => setConfirmSocio(row.original)}
              className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
              title="Cambiar estado"
            >
              <PowerIcon className="h-5 w-5" />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <UserGroupIcon className="h-7 w-7" />
          </div>

          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Gestión de socios
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Consulta, administra y actualiza la información de los socios
              registrados.
            </p>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="grid items-end gap-4 border-t border-slate-100 p-5 md:grid-cols-[1fr_220px]">
        <div>
          <label
            htmlFor="search-socio"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Buscar socio
          </label>

          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

            <input
              id="search-socio"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar por CI o nombre completo..."
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            />
          </div>
        </div>

        <SelectComponent
          label="Estado"
          name="estado"
          value={estado}
          options={estados}
          onChange={(e) => {
            setEstado(e.target.value ?? '');
            setPage(1);
          }}
        />
      </div>
      <div className="relative z-0">
        <DataTableLocal
          data={filteredData}
          columns={columns}
          loading={loading}
        />
      </div>

      <SocioModal
        open={formOpen}
        socio={formSocio}
        onClose={() => setFormOpen(false)}
        onSuccess={fetchSocios}
      />
      <SocioDetalleModal
        open={Boolean(detalleId)}
        socioId={detalleId}
        onClose={() => setDetalleId(null)}
      />

      <ConfirmModal
        open={Boolean(confirmSocio)}
        title={confirmSocio?.estado ? 'Deshabilitar socio' : 'Habilitar socio'}
        message={`¿Deseas ${confirmSocio?.estado ? 'deshabilitar' : 'habilitar'} a ${confirmSocio ? nombreCompleto(confirmSocio) : ''}?`}
        confirmText="Confirmar"
        loading={changing}
        onConfirm={changeEstado}
        onClose={() => setConfirmSocio(null)}
      />
    </section>
  );
}
