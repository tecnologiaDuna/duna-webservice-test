const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `
SELECT 
A.IDPEDDET,
A.IDPEDIDO,
A.IDREF,
B.DESCRIPCION as DESC_REF,
A.CANT,
A.PRECIO,
D.DESCUENTO DESC_PORCENTAJE, 
(A.PRECIO * A.CANT / 100) * D.DESCUENTO DESCUENTO_VALOR,
((A.PRECIO * A.CANT) - (A.PRECIO * A.CANT / 100) * D.DESCUENTO) DES_SUBTOTAL, 
19 AS IMPTO,
(((A.PRECIO * A.CANT) - (A.PRECIO * A.CANT / 100) * D.DESCUENTO) / 100) * 19 VALOR_IVA,
A.CANTBK,
A.LISTA,
A.CODUSUARIO,
C.CONDPAGO,
E.MI_ARTIC_FABRICA PARTIDA_ARANCELARIA,
G.GR_NOM CATEGORIA
FROM 
CRM_PEDIDO_DET A
LEFT JOIN CRM_PEDIDO_GEN C ON A.IDPEDIDO = C.IDPEDIDO
LEFT JOIN CRM_COND_PAGO D ON C.CONDPAGO = D.COD
LEFT JOIN CRM_PRODUCTOS B ON A.IDREF = B.IDREF
LEFT JOIN TIARTICULOS E ON E.MI_ARTIC = B.IDREF
LEFT JOIN TIADICIONUSUARIOS F ON A.IDREF = F.MIB_RACOD_ARTIC
LEFT JOIN TIGRUPOS G ON F.MIB_OGRUPO_ESP = G.GR_GRUPO
`;

async function find(context) {
  let query = baseQuery;
  const binds = {};

  if (context.idpedido) {
      console.log(context.idpedido);
      binds.idpedido = parseInt( context.idpedido );
      query += `\nWHERE A.IDPEDIDO = :idpedido`;
  }else{
      return null;
  }
  console.log('aja: '+query);
  const result = await database.simpleExecute(query, binds);
  console.log('Ojala: '+result.rows.length);
  return result.rows;
}

module.exports.find = find;


const createSql = 
  `
  INSERT INTO crm_pedido_det(
      idpedido, 
      idref, 
      cant, 
      dscto, 
      impto, 
      precio, 
      cantbk, 
      lista
    ) VALUES (
      :idpedido, 
      :idref, 
      :cant, 
      :dscto, 
      :impto, 
      :precio,
      :cantbk, 
      :lista
    ) returning idpeddet 
    into :idpeddet
  `
    ;


  async function create(detped) {
    const detallepedido = Object.assign({}, detped);
  
    detallepedido.idpeddet = {
      dir: oracledb.BIND_OUT,
      type: oracledb.NUMBER
    };

    detallepedido.impto = 19;

    console.log('DB: '+createSql);
    console.log('LOG: ', detallepedido);
    const result = await database.simpleExecute(createSql, detallepedido, { autoCommit: true} );
    detallepedido.idpeddet = result.outBinds.idpeddet[0];
  
    return detallepedido;
  }
  
  module.exports.create = create;

  const updateSql =
 `update crm_pedido_det
  set 
    cant = :cant
  where idpedido = :idpedido
  and idref = :idref`;

  async function update(ped) {
    const binds = {};
    binds.idpedido = ped.idpedido;
    binds.cant = ped.cant;
    binds.idref = ped.idref;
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
 
     delete from crm_pedido_det
     where idpedido = :idpedido
     and idref = :idref;
 
     :rowcount := sql%rowcount;
 
   end;`;
 
   async function del(idpedido, idref) {
     const binds = {
       idpedido: idpedido,
       idref: idref,
       rowcount: {
         dir: oracledb.BIND_OUT,
         type: oracledb.NUMBER
       }
     };
     const result = await database.simpleExecute(deleteSql, binds, { autoCommit: true} );
   
     return result.outBinds.rowcount === 1;
   }
   
   module.exports.delete = del;