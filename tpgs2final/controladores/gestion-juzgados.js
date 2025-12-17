/* CONTROLADOR DE JUZGADOS – Versión adaptada estética glass y botones modernos */

/* Importamos funciones del MODELO */
import { 
    seleccionarJuzgados, 
    insertarJuzgado, 
    actualizarJuzgado, 
    eliminarJuzgado 
} from '../modelos/juzgados.js';

/* Al cargarse el DOM */
document.addEventListener('DOMContentLoaded', () => {

    const tablaJuzgadosBody = document.getElementById('tablaJuzgadosBody');
    const formJuzgado = document.getElementById('formJuzgado');
    const modalJuzgadoLabel = document.getElementById('modalJuzgadoLabel');
    const btnNuevoJuzgado = document.getElementById('btnNuevoJuzgado');

    const modalJuzgado = new bootstrap.Modal(document.getElementById('modalJuzgado'));

    let modo = 'insertar';
    let idActual = null;

    /* Alertas estilo glass */
    const mostrarAlerta = (mensaje, tipo = 'success') => {
        const alertaDiv = document.createElement('div');
        alertaDiv.className = `alert alert-${tipo} position-fixed top-0 end-0 m-3 p-3 shadow`;
        alertaDiv.style.zIndex = '2000';
        alertaDiv.textContent = mensaje;

        document.body.appendChild(alertaDiv);

        setTimeout(() => alertaDiv.remove(), 3000);
    };

    /* Mostrar tabla */
    const mostrarJuzgados = async () => {
        const juzgados = await seleccionarJuzgados();
        tablaJuzgadosBody.innerHTML = '';

        if (juzgados.length === 0) {
            tablaJuzgadosBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted">No hay juzgados registrados.</td>
                </tr>`;
            return;
        }

        juzgados.forEach(j => {
            const fila = document.createElement('tr');

            fila.innerHTML = `
                <td>${j.nroJuzgado}</td>
                <td>${j.nombreJuzgado}</td>
                <td>${j.juezTram || '-'}</td>
                <td>${j.secretario || '-'}</td>
                <td>${j.telefono || '-'}</td>
                <td class="text-center">

                    <!-- Botón Editar -->
                    <button class="btn btn-edit btn-sm me-1 btn-editar"
                            data-id="${j.id}"
                            data-juzgado='${JSON.stringify(j)}'>
                        <i class="fas fa-edit"></i>
                    </button>

                    <!-- Botón Eliminar -->
                    <button class="btn btn-del btn-sm btn-eliminar"
                            data-id="${j.id}"
                            data-nombre="${j.nombreJuzgado}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;

            tablaJuzgadosBody.appendChild(fila);
        });
    };

    /* Nuevo juzgado */
    btnNuevoJuzgado.addEventListener('click', () => {
        modo = 'insertar';
        idActual = null;
        formJuzgado.reset();

        modalJuzgadoLabel.textContent = 'Nuevo Juzgado';
        modalJuzgado.show();
    });

    /* Guardar (insertar/actualizar) */
    formJuzgado.addEventListener('submit', async (e) => {
        e.preventDefault();

        const datos = new FormData(formJuzgado);
        let respuesta;

        try {
            if (modo === 'insertar') {
                respuesta = await insertarJuzgado(datos);
            } else {
                respuesta = await actualizarJuzgado(datos, idActual);
            }

            if (respuesta.success) {
                mostrarAlerta(respuesta.message);
                modalJuzgado.hide();
                mostrarJuzgados();
            } else {
                mostrarAlerta(respuesta.message, 'danger');
            }

        } catch (error) {
            mostrarAlerta('Error de conexión con la API.', 'danger');
        }
    });

    /* Botones editar y eliminar */
    tablaJuzgadosBody.addEventListener('click', async (e) => {

        const btnEditar = e.target.closest('.btn-editar');
        const btnEliminar = e.target.closest('.btn-eliminar');

        /* EDITAR */
        if (btnEditar) {
            modo = 'actualizar';
            idActual = btnEditar.dataset.id;

            const datos = JSON.parse(btnEditar.dataset.juzgado);

            formJuzgado.juzgadoId.value = datos.id;
            formJuzgado.nroJuzgado.value = datos.nroJuzgado;
            formJuzgado.nombreJuzgado.value = datos.nombreJuzgado;
            formJuzgado.juezTram.value = datos.juezTram || '';
            formJuzgado.secretario.value = datos.secretario || '';
            formJuzgado.telefono.value = datos.telefono || '';

            modalJuzgadoLabel.textContent = 'Modificar Juzgado';
            modalJuzgado.show();
        }

        /* ELIMINAR */
        if (btnEliminar) {
            const id = btnEliminar.dataset.id;
            const nombre = btnEliminar.dataset.nombre;

            if (confirm(`¿Eliminar el juzgado "${nombre}"?`)) {
                const respuesta = await eliminarJuzgado(id);

                if (respuesta.success) {
                    mostrarAlerta(respuesta.message);
                    mostrarJuzgados();
                } else {
                    mostrarAlerta(respuesta.message, 'danger');
                }
            }
        }
    });

    /* Carga inicial */
    mostrarJuzgados();
});
