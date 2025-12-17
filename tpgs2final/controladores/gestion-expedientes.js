/* -------------------------------------------------------------
 * CONTROLADOR DE EXPEDIENTES – Versión Rediseñada
 * Estilo moderno, limpio y consistente con los demás módulos.
 * Maneja ABM de expedientes + gestión de partes/vínculos.
 * ------------------------------------------------------------- */

import {
    seleccionarExpedientes,
    insertarExpediente,
    actualizarExpediente,
    eliminarExpediente
} from '../MODELOS/expedientes.js';

import { seleccionarJuzgados } from '../modelos/juzgados.js';
import { seleccionarClientes } from '../modelos/clientes.js';
import {
    obtenerVinculosPorExpediente,
    agregarVinculo,
    borrarVinculo
} from '../modelos/vinculos.js';

document.addEventListener('DOMContentLoaded', () => {

    /* -------------------------------------------------------------
     * REFERENCIAS AL DOM
     * ------------------------------------------------------------- */
    const tablaBody = document.getElementById('tablaExpedientesBody');
    const form = document.getElementById('formExpediente');
    const modalEl = document.getElementById('modalExpediente');
    const modal = new bootstrap.Modal(modalEl);
    const modalLabel = document.getElementById('modalExpedienteLabel');
    const selectJuzgado = document.getElementById('juzgadoSelect');
    const btnNuevoExpediente = document.getElementById('btnNuevoExpediente');

    // Modal Partes
    const modalPartesEl = document.getElementById('modalPartes');
    const modalPartes = new bootstrap.Modal(modalPartesEl);
    const formParte = document.getElementById('formAgregarParte');
    const selectCliente = document.getElementById('selectClienteParte');
    const tablaPartesBody = document.getElementById('tablaPartesBody');
    const lblNroExpediente = document.getElementById('lblNroExpediente');
    const inputIdExpVinculo = document.getElementById('idExpedienteVinculo');

    /* -------------------------------------------------------------
     * VARIABLES DE ESTADO
     * ------------------------------------------------------------- */
    let modo = 'insertar';
    let idActual = null;
    let mapaJuzgados = {};
    let listaClientesCache = [];

    /* -------------------------------------------------------------
     * ALERTAS GLASS UI – Modernas
     * ------------------------------------------------------------- */
    const mostrarAlerta = (mensaje, tipo = 'success') => {
        const alerta = document.createElement('div');
        alerta.className = `alert alert-${tipo}`;
        alerta.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 14px 18px;
            border-radius: 12px;
            backdrop-filter: blur(8px);
            background: rgba(255,255,255,0.85);
            color: #000;
            box-shadow: 0 4px 14px rgba(0,0,0,0.25);
            font-weight: 600;
            z-index: 2000;
            transition: opacity .4s;
        `;
        alerta.textContent = mensaje;

        document.body.appendChild(alerta);

        setTimeout(() => (alerta.style.opacity = "0"), 2500);
        setTimeout(() => alerta.remove(), 3300);
    };

    /* -------------------------------------------------------------
     * INICIALIZACIÓN
     * ------------------------------------------------------------- */
    const inicializar = async () => {

        /* ---- JUZGADOS ---- */
        const juzgados = await seleccionarJuzgados();
        selectJuzgado.innerHTML = '<option value="">Seleccione un juzgado...</option>';

        if (Array.isArray(juzgados)) {
            juzgados.forEach(j => {
                mapaJuzgados[j.id] = j.nombreJuzgado;

                const op = document.createElement('option');
                op.value = j.id;
                op.textContent = j.nombreJuzgado;
                selectJuzgado.appendChild(op);
            });
        }

        /* ---- CLIENTES (para partes) ---- */
        listaClientesCache = await seleccionarClientes();
        selectCliente.innerHTML = '<option value="">Seleccione cliente...</option>';

        if (Array.isArray(listaClientesCache)) {
            listaClientesCache.forEach(c => {
                const op = document.createElement('option');
                op.value = c.id;
                op.textContent = `${c.apellidoRsocial}, ${c.nombres} — ${c.tipoDni}`;
                selectCliente.appendChild(op);
            });
        }

        /* ---- TABLA PRINCIPAL ---- */
        mostrarExpedientes();
    };

    /* -------------------------------------------------------------
     * TABLA PRINCIPAL – Mostrar expedientes
     * ------------------------------------------------------------- */
    const mostrarExpedientes = async () => {
        const expedientes = await seleccionarExpedientes();
        tablaBody.innerHTML = '';

        if (!expedientes?.length) {
            tablaBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-3">
                        No hay expedientes registrados.
                    </td>
                </tr>`;
            return;
        }

        expedientes.forEach(exp => {
            const nombreJuzgado = mapaJuzgados[exp.juzgado] || "No asignado";

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${exp.nroExpediente}</td>
                <td>${nombreJuzgado}</td>
                <td><span class="badge bg-${exp.estado === 'Activo' ? 'success' : 'secondary'}">${exp.estado}</span></td>
                <td>${exp.fInicio || '-'}</td>
            <td class="text-end">

    <button class="btn-glass btn-link-partes btn-partes me-1"
        data-id="${exp.id}" data-nro="${exp.nroExpediente}"
        title="Gestionar Partes">
        <i class="fas fa-users"></i>
    </button>

    <button class="btn-glass btn-link-edit btn-editar me-1"
        data-json='${JSON.stringify(exp)}'
        title="Editar">
        <i class="fas fa-pen"></i>
    </button>

    <button class="btn-glass btn-link-delete btn-eliminar"
        data-id="${exp.id}" data-nro="${exp.nroExpediente}"
        title="Eliminar">
        <i class="fas fa-trash"></i>
    </button>

</td>

                </td>`;
            tablaBody.appendChild(tr);
        });
    };

    /* -------------------------------------------------------------
     * PARTES / VÍNCULOS – Cargar lista
     * ------------------------------------------------------------- */
    const cargarPartes = async (idExpediente) => {
        const vinculos = await obtenerVinculosPorExpediente(idExpediente);
        tablaPartesBody.innerHTML = '';

        if (!Array.isArray(vinculos)) {
            tablaPartesBody.innerHTML = `
                <tr>
                    <td colspan="4" class="text-danger text-center">
                        Error al cargar vínculos.
                    </td>
                </tr>`;
            return;
        }

        if (vinculos.length === 0) {
            tablaPartesBody.innerHTML = `
                <tr>
                    <td colspan="4" class="text-center text-muted">
                        No hay clientes vinculados.
                    </td>
                </tr>`;
            return;
        }

        vinculos.forEach(v => {
            const cli = listaClientesCache.find(c => c.id == v.idCliente);
            const nombre = cli ? `${cli.apellidoRsocial}, ${cli.nombres}` : "Cliente desconocido";

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${nombre}</td>
                <td>${v.demandante}</td>
                <td>${cli ? cli.dni : '-'}</td>
                <td class="text-center">
                    <button class="btn btn-outline-danger btn-sm btn-borrar-parte"
                        data-cli="${v.idCliente}">
                        <i class="fas fa-unlink"></i>
                    </button>
                </td>`;
            tablaPartesBody.appendChild(tr);
        });
    };

    /* -------------------------------------------------------------
     * EVENTOS – NUEVO EXPEDIENTE
     * ------------------------------------------------------------- */
    btnNuevoExpediente.addEventListener('click', () => {
        modo = 'insertar';
        idActual = null;
        form.reset();
        modalLabel.textContent = "Nuevo Expediente";
        modal.show();
    });

    /* -------------------------------------------------------------
     * EVENTOS – GUARDAR / EDITAR EXPEDIENTE
     * ------------------------------------------------------------- */
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const datos = new FormData(form);
        let res;

        try {
            res = (modo === 'insertar')
                ? await insertarExpediente(datos)
                : await actualizarExpediente(datos, idActual);

            if (res.success) {
                mostrarAlerta(res.message);
                modal.hide();
                mostrarExpedientes();
            } else {
                mostrarAlerta(res.message, "danger");
            }
        } catch {
            mostrarAlerta("Error de conexión.", "danger");
        }
    });

    /* -------------------------------------------------------------
     * EVENTOS – BOTONES EN TABLA
     * ------------------------------------------------------------- */
    tablaBody.addEventListener('click', (e) => {

        const btnEditar = e.target.closest('.btn-editar');
        const btnEliminar = e.target.closest('.btn-eliminar');
        const btnPartes = e.target.closest('.btn-partes');

        /* ---- EDITAR ---- */
        if (btnEditar) {
            const data = JSON.parse(btnEditar.dataset.json);

            modo = 'actualizar';
            idActual = data.id;

            form.nroExpediente.value = data.nroExpediente;
            form.tipoExpediente.value = data.tipoExpediente;
            form.juzgadoSelect.value = data.juzgado;
            form.tipoJuicio.value = data.tipoJuicio;
            form.aCargoDe.value = data.aCargoDe;
            form.fInicio.value = data.fInicio;
            form.estado.value = data.estado;
            form.fFin.value = data.fFin;

            modalLabel.textContent = "Modificar Expediente";
            modal.show();
        }

        /* ---- ELIMINAR ---- */
        if (btnEliminar) {
            const nro = btnEliminar.dataset.nro;
            const id = btnEliminar.dataset.id;

            if (confirm(`¿Eliminar expediente N° ${nro}?`)) {
                eliminarExpediente(id).then(res => {
                    if (res.success) {
                        mostrarAlerta(res.message);
                        mostrarExpedientes();
                    } else {
                        mostrarAlerta(res.message, "danger");
                    }
                });
            }
        }

        /* ---- PARTES ---- */
        if (btnPartes) {
            const id = btnPartes.dataset.id;
            const nro = btnPartes.dataset.nro;

            lblNroExpediente.textContent = nro;
            inputIdExpVinculo.value = id;
            modalPartesEl.dataset.idExpActual = id;

            cargarPartes(id);
            modalPartes.show();
        }
    });

    /* -------------------------------------------------------------
     * EVENTOS – AGREGAR PARTE
     * ------------------------------------------------------------- */
    formParte.addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = new FormData(formParte);
        const res = await agregarVinculo(data);

        if (res.success) {
            const idExp = inputIdExpVinculo.value;
            formParte.reset();
            inputIdExpVinculo.value = idExp;

            mostrarAlerta("Cliente vinculado.");
            cargarPartes(idExp);
        } else {
            mostrarAlerta(res.message || "Error al vincular.", "danger");
        }
    });

    /* -------------------------------------------------------------
     * EVENTOS – BORRAR PARTE
     * ------------------------------------------------------------- */
    tablaPartesBody.addEventListener('click', async (e) => {
        const btn = e.target.closest('.btn-borrar-parte');
        if (!btn) return;

        const idCli = btn.dataset.cli;
        const idExp = modalPartesEl.dataset.idExpActual;

        if (confirm("¿Desvincular cliente del expediente?")) {
            const res = await borrarVinculo(idExp, idCli);

            if (res.success) {
                mostrarAlerta("Cliente desvinculado.");
                cargarPartes(idExp);
            } else {
                mostrarAlerta("Error al desvincular.", "danger");
            }
        }
    });

    /* -------------------------------------------------------------
     * INICIO
     * ------------------------------------------------------------- */
    inicializar();
});
