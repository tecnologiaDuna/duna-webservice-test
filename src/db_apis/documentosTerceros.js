const axios = require('axios');

async function enviar(data) {
  try {
    const response = await axios.post('http://192.168.233.36:8000/api/terceros', data, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error en la API Laravel:', error.message);
    if (error.response) {
      return error.response.data;
    }
    throw error;
  }
}

module.exports = { enviar };
