const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');


async function find(context) {
  const { nit, prefijo, consecutivo } = context;
  const urlLaravel = `http://192.168.233.36/api/manifiestos/${nit}/${prefijo}/${consecutivo}`;

  try {
    const response = await axios.get(urlLaravel, {
      responseType: 'stream', // Importante para recibir binario
    });

    // Nombre aleatorio para el archivo
    const nombreArchivo = `manifiesto_${uuidv4()}.pdf`;
    const rutaArchivo = path.join(__dirname, '../public/archivos-temporales', nombreArchivo);

    // Asegúrate de que el directorio existe
    fs.mkdirSync(path.dirname(rutaArchivo), { recursive: true });

    // Guardar el PDF localmente
    const writer = fs.createWriteStream(rutaArchivo);
    response.data.pipe(writer);

    // Esperar a que se termine de escribir
    await new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });

    return {
      success: true,
      archivo_url: `http://api.duna-sa.com/archivos-temporales/${nombreArchivo}`,
      nombre_archivo: nombreArchivo,
      mime_type: 'application/pdf',
    };

  } catch (error) {
    console.error('Error al descargar o guardar el PDF:', error.message);
    return {
      success: false,
      error: 'No se pudo obtener el PDF desde la API Laravel',
    };
  }
}

module.exports.find = find;


