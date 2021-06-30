const oracledb = require('oracledb');
const database = require('../services/database');


const baseQuery = `
SELECT TO_CHAR(DIFERENCIA_DIAS, '00')
        AS "DIAS"
FROM (
    SELECT FECHA_UNO,
        FECHA_DOS,
        TRUNC((FECHA_DOS - FECHA_UNO)) DIFERENCIA_DIAS
    FROM (
        select to_date(tf.fc_fch_vence, 'YYYYMMDD') AS FECHA_UNO, to_date(trd.rc2_fch, 'YYYYMMDD') AS FECHA_DOS
        from tkfacturas tf, tkrecibosencabezado tre, tkrecibosdetalles trd where tf.fc_sal = 0
        and tf.fc_tipo between 'CCC' and 'FEE'
        and tre.rc_tipo = tf.fc_tipo_rec
        and tre.rc_recibo = tf.fc_recibo
        and trd.rc2_tipo = tf.fc_tipo_rec
        and trd.rc2_recibo = tf.fc_recibo
        and tf.fc_fch > '20201001'
`;



async function find(context) {
    let query = baseQuery;
    const binds = {};

    if (context.nit) {
        binds.nit = '%'+context.nit+'%';
        query += `\nAND tf.fc_cod like :nit))`;
        
    }else{
      return;
    }
    console.log('Aja: '+binds.nit);
    console.log('Query '+query);
    const result = await database.simpleExecute(query, binds);
    return result.rows;
  }

  module.exports.find = find;