const oracledb = require('oracledb');
const database = require('../services/database.js');

const baseQuery =
        `
        SELECT
    tf.fc_tipo as prefijo,
    tf.fc_num as numero,
    tf.fc_estado as estado,
    tf.fc_valor as valor_factura,
    tf.fc_vr_iva as iva,
    tf.fc_vr_dscto_g as descuento,
    tf.fc_sal as saldo,
    tf.fc_fch as fecha_emision,
    tf.fc_fch_vence as fecha_vencimiento
    
FROM tkfacturas tf WHERE 1=1
        `;

async function find(context) {
    let query = baseQuery;
    const binds = {};
    
    if (context.nit) {
        binds.nit = '%'+context.nit+'%';
        query += `\nAND tf.fc_cod like :nit`;
    }
    query += `\nORDER BY tf.fc_fch DESC`;
    const result = await database.simpleExecute(query, binds);
    return result.rows;
}


module.exports.find = find;