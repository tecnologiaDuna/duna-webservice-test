
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { pipeline } = require('stream');
const { promisify } = require('util');
const { v4: uuidv4 } = require('uuid');

const pipelineAsync = promisify(pipeline);

async function find(context) {
    const { nit, prefijo, consecutivo } = context;

    const urlLaravel =
        `http://192.168.233.36:8000/api/manifiestos/${encodeURIComponent(nit)}/${encodeURIComponent(prefijo)}/${encodeURIComponent(consecutivo)}`;

    let rutaArchivo = null;
    let response = null;

    try {
        // Solicitar el PDF a Laravel
        response = await axios.get(urlLaravel, {
            responseType: 'stream',
            timeout: 120000,
            headers: {
                Accept: 'application/pdf'
            }
        });

        // Verificar que Laravel haya devuelto un PDF
        const contentType = response.headers['content-type'] || '';

        if (!contentType.toLowerCase().includes('application/pdf')) {
            response.data.destroy();

            throw new Error(
                `Laravel no devolvió un PDF. Content-Type: ${contentType}`
            );
        }

        // Crear nombre único para el archivo
        const nombreArchivo = `manifiesto_${uuidv4()}.pdf`;

        // Definir carpeta de almacenamiento
        const carpeta = path.join(
            __dirname,
            '../public/archivos-temporales'
        );

        // Crear carpeta si no existe
        fs.mkdirSync(carpeta, { recursive: true });

        rutaArchivo = path.join(carpeta, nombreArchivo);

        // Crear archivo de destino
        const writer = fs.createWriteStream(rutaArchivo);

        // Transferir el PDF mediante stream
        await pipelineAsync(response.data, writer);

        // Devolver información del archivo
        return {
            success: true,
            archivo_url: `${process.env.NODE_PUBLIC_URL || 'http://192.168.233.91:3001'}/archivos-temporales/${nombreArchivo}`,
            nombre_archivo: nombreArchivo,
            mime_type: 'application/pdf'
        };

    } catch (error) {

        console.error('Error al descargar o guardar el PDF:', {
            mensaje: error.message,
            codigo: error.code,
            status: error.response ? error.response.status : null,
            url: error.config ? error.config.url : urlLaravel
        });

        // Cerrar el stream de respuesta si continúa abierto
        if (response && response.data && !response.data.destroyed) {
            response.data.destroy();
        }

        // Eliminar archivo incompleto si se alcanzó a crear
        if (rutaArchivo && fs.existsSync(rutaArchivo)) {
            try {
                fs.unlinkSync(rutaArchivo);
            } catch (errorArchivo) {
                console.error(
                    'No se pudo eliminar el archivo incompleto:',
                    errorArchivo.message
                );
            }
        }

        return {
            success: false,
            error: 'No se pudo obtener el PDF desde la API Laravel',
            detalle: error.message
        };
    }
}

module.exports.find = find;
