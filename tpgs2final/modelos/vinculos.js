/* 
 * MODELO DE VÍNCULOS  
 * Maneja la relación cliente-expediente mediante la API (api/datos.php)
 * Exporta funciones CRUD para operar sobre la tabla 'cliente-expediente'.
 */

// URL base para esta tabla
const url = '../api/datos.php?tabla=cliente-expediente';

/**
 * Seleccionar vínculos por expediente
 * Devuelve todos los clientes vinculados a un expediente.
 * @param {number} idExpediente
 * @returns {Promise<Array>}
 */
export const obtenerVinculosPorExpediente = async (idExpediente) => {
    try {
        const res = await fetch(`${url}&accion=seleccionar&idExpediente=${idExpediente}`);
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return await res.json();
    } catch (error) {
        console.error('Error al obtener vínculos:', error);
        return []; // Evita cortes en la vista
    }
};

/**
 * Crear vínculo (Insertar)
 * Relaciona un cliente con un expediente.
 * @param {FormData} datos
 * @returns {Promise<Object>}
 */
export const agregarVinculo = async (datos) => {
    try {
        const res = await fetch(`${url}&accion=insertar`, {
            method: 'POST',
            body: datos
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return await res.json();

    } catch (error) {
        console.error('Error al agregar vínculo:', error);
        return { success: false, message: error.message };
    }
};

/**
 * Eliminar vínculo
 * Quita un cliente de un expediente.
 * @param {number} idExpediente
 * @param {number} idCliente
 * @returns {Promise<Object>}
 */
export const borrarVinculo = async (idExpediente, idCliente) => {
    try {
        const res = await fetch(
            `${url}&accion=eliminar&idExpediente=${idExpediente}&idCliente=${idCliente}`,
            { method: 'POST' }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return await res.json();

    } catch (error) {
        console.error('Error al borrar vínculo:', error);
        return { success: false, message: error.message };
    }
};
