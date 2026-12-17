const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `
SELECT
  'PDC' AS docto,
  cpg.idpedido AS codigo, 
  cpg.created_at AS fecha_creacion,
  cpg.updated_at AS fecha_actualizacion,
  cpg.aprobcartera AS estado_cartera,
  cpg.sepbodega AS estado_bodega,
  cep.descripcion AS nombre_estado,

  ROUND(SUM(cpd.precio * cpd.cant), 0) AS valor_pedido_bruto,

  CASE 
    WHEN REGEXP_LIKE(TRIM(d.descuento), '^\\d+(\\.\\d+)?$') THEN TO_NUMBER(d.descuento)
    ELSE 0
  END AS porcentaje_descuento,

  ROUND(SUM((cpd.precio * cpd.cant) * 
      (1 - (CASE 
              WHEN REGEXP_LIKE(TRIM(d.descuento), '^\\d+(\\.\\d+)?$') THEN TO_NUMBER(d.descuento)
              ELSE 0 
           END) / 100)
     ), 0) AS valor_pedido_descuento,

  ROUND(SUM((cpd.precio * cpd.cant) * 
      (1 - (CASE 
              WHEN REGEXP_LIKE(TRIM(d.descuento), '^\\d+(\\.\\d+)?$') THEN TO_NUMBER(d.descuento)
              ELSE 0 
           END) / 100) * 0.19
     ), 0) AS valor_iva,

  ROUND(SUM((cpd.precio * cpd.cant) * 
      (1 - (CASE 
              WHEN REGEXP_LIKE(TRIM(d.descuento), '^\\d+(\\.\\d+)?$') THEN TO_NUMBER(d.descuento)
              ELSE 0 
           END) / 100) * 1.19
     ), 0) AS valor_pedido_iva,

  SUM(cpd.cant) AS unidades

FROM crm_pedido_gen cpg
JOIN crm_pedido_det cpd ON cpd.idpedido = cpg.idpedido
JOIN crm_estados_pedidos cep ON cep.cod_estados = cpg.sepbodega
LEFT JOIN crm_cond_pago d ON cpg.condpago = d.cod
WHERE 1=1
`;
 
async function find(context) {
  let query = baseQuery;
  const binds = {};

  if (context.idpedido && context.tipodoc) {
    binds.idpedido = context.idpedido;
    binds.tipodoc = context.tipodoc;
    query += `\nAND cpg.idpedido = :idpedido`;
    query += `\nAND cpg.tipodoc = :tipodoc`;
  }

  if (context.nit) {
      binds.nit = '%'+context.nit+'%';
    query += `\nAND cpg.idclien LIKE :nit`;
  }
  
  query += `
  GROUP BY 
    cpg.idpedido, 
    cpg.created_at, 
    cpg.updated_at, 
    cpg.aprobcartera, 
    cpg.sepbodega, 
    cep.descripcion,
    CASE 
      WHEN REGEXP_LIKE(TRIM(d.descuento), '^\\d+(\\.\\d+)?$') THEN TO_NUMBER(d.descuento)
      ELSE 0
    END
  ORDER BY cpg.idpedido DESC`;
  
  console.log('Hojala: '+query);
  const result = await database.simpleExecute(query, binds);
  
  return result.rows;
}



  module.exports.find = find;



  const createSql = 
  `
  INSERT INTO crm_pedido_gen(
    tipodoc,
    idclien,
    codvendedor,
    usuariocrea,
    listaprecios,
    condpago,
    dscto,
    direnvio,
    obscarte,
    created_at
    ) VALUES (
      :tipodoc,
      :idclien,
      :codvendedor, 
      :usuariocrea,
      :listaprecios,
      :condpago,
      :dscto,
      :direnvio,
      'PEDIDO WEB - ' || :obscarte,
      TO_DATE(:created_at, 'YYYYMMDD')
    ) returning idpedido
    into :idpedido`
    ;

  async function create(ped) {
    const pedido = Object.assign({}, ped);
    
    pedido.idpedido = {
      dir: oracledb.BIND_OUT,
      type: oracledb.NUMBER
    };
    console.log('SQL: '+createSql);
    console.log('SQL: '+pedido.tipodoc);
    console.log('SQL: '+pedido.listaprecios);
    const result = await database.simpleExecute(createSql, pedido, { autoCommit: true} );
  
    pedido.idpedido = result.outBinds.idpedido[0];
  
    return pedido;
  }
  
  module.exports.create = create;

  const updateSql =
 `update crm_pedido_gen
  set 
    direnvio = :direnvio,
    docdef = :idpedido,
    updated_at = TO_DATE(:updated_at, 'YYYYMMDD')
  where idpedido = :idpedido`;

  async function update(ped) {
    const binds = {};
    binds.idpedido = ped.idpedido;
    binds.direnvio = ped.direnvio;
    binds.updated_at = ped.updated_at;
    const result = await database.simpleExecute(updateSql, binds, { autoCommit: true} );

    if (result.rowsAffected && result.rowsAffected === 1) {
      return true;
    } else {
      return null;
    }
  }

  module.exports.update = update;

  const deleteSql =
 `begin

    delete from crm_pedido_gen
    where idpedido = :idpedido;

    :rowcount := sql%rowcount;

  end;`;

  async function del(idpedido) {
    const binds = {
      idpedido: idpedido,
      rowcount: {
        dir: oracledb.BIND_OUT,
        type: oracledb.NUMBER
      }
    };
    const result = await database.simpleExecute(deleteSql, binds, { autoCommit: true} );
  
    return result.outBinds.rowcount === 1;
  }
  
  module.exports.delete = del;