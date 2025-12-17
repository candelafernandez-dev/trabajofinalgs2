/*
 * MODELO DE JUZGADOS
 * Maneja la comunicación con la API (api/datos.php)
 * para la tabla 'juzgado'.
 * Exporta funciones CRUD.
 */

// URL base de esta tabla
const url = '../api/datos.php?tabla=juzgado';

/**
 * Seleccionar todos los juzgados (Read)
 * @returns {Promise<Array>}
 */
export const seleccionarJuzgados = async () => {
    try {
        const res = await fetch(`${url}&accion=seleccionar`);
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        return await res.json();

    } catch (error) {
        console.error('Error al seleccionar juzgados:', error);
        return []; // Evita fallos en la vista
    }
};

/**
 * Insertar un nuevo juzgado (Create)
 * @param {FormData} datos
 * @returns {Promise<Object>}
 */
export const insertarJuzgado = async (datos) => {
    try {
        const res = await fetch(`${url}&accion=insertar`, {
            method: 'POST',
            body: datos
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return await res.json();

    } catch (error) {
        console.error('Error al insertar juzgado:', error);
        return { success: false, message: error.message };
    }
};

/**
 * Actualizar juzgado (Update)
 * @param {FormData} datos
 * @param {number} id
 * @returns {Promise<Object>}
 */
export const actualizarJuzgado = async (datos, id) => {
    try {
        const res = await fetch(`${url}&accion=actualizar&id=${id}`, {
            method: 'POST',
            body: datos
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return await res.json();

    } catch (error) {
        console.error('Error al actualizar juzgado:', error);
        return { success: false, message: error.message };
    }
};

/**
 * Eliminar juzgado (Delete)
 * @param {number} id
 * @returns {Promise<Object>}
 */
export const eliminarJuzgado = async (id) => {
    try {
        const res = await fetch(`${url}&accion=eliminar&id=${id}`, {
            method: 'POST'
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return await res.json();

    } catch (error) {
        console.error('Error al eliminar juzgado:', error);
        return { success: false, message: error.message };
    }
};
