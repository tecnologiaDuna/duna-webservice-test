const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `
    SELECT * FROM CRM_PEDIDO_DET WHERE 1 = 1
`;

async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.idpedido) {
        console.log(context.idpedido);
        binds.idpedido = parseInt( context.idpedido );
        query += `\nAND IDPEDIDO = :idpedido`;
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