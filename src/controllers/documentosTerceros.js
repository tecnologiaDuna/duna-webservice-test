const tercerosApi = require('../db_apis/documentosTerceros');

function generarClaveDiaria() {
  const fecha = new Date();
  const yyyy = fecha.getFullYear();
  const dd = String(fecha.getDate()).padStart(2, '0');
  const mm = String(fecha.getMonth() + 1).padStart(2, '0'); // Enero = 0
  const base = '-t51TmpI8VhoODhXavNa1Nw0czZ-';
  return `${yyyy}${base}${dd}${mm}`;
}

async function post(req, res, next) {
  try {
    const { nit, razon_social, documentos, key } = req.body;

    // 🔐 Validar la clave
    const claveEsperada = generarClaveDiaria();
    if (key !== claveEsperada) {
      return res.status(401).json({ error: 'Clave de autenticación inválida o expirada.' });
    }

    // 📎 Validar mínimo 1 documento
    if (!documentos || Object.values(documentos).every(doc => !doc)) {
      return res.status(400).json({ error: 'Debe enviar al menos un documento en base64.' });
    }

    // 📨 Payload con la key incluida
    const payload = {
      nit,
      razon_social,
      documentos,
      key  // 👈 se incluye también al enviar
    };

    const resultado = await tercerosApi.enviar(payload);
    res.status(200).json(resultado);

  } catch (error) {
    console.error('Error al enviar datos a Laravel:', error.message);
    res.status(500).json({ error: 'Error interno al enviar los datos' });
  }
}

module.exports = { post };