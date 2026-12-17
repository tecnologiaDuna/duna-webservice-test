const axios = require('axios');

async function find(context) {
  const { prefijo, consecutivo } = context;
  const url = `http://192.168.233.36:8000/consultar/guia/${prefijo}/${consecutivo}`;

  try {
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    if (error.response) {
      // La respuesta vino del servidor, pero no fue 2xx
      return error.response.data;
    } else {
      // Error diferente (conexión fallida, timeout, etc.)
      console.error('Error al consultar la API externa:', error.message);
      throw error;
    }
  }
}

module.exports.find = find;

