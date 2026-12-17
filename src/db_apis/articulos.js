const database = require('../services/database');

const baseQuery = `SELECT CRM_PRODUCTOS.IDREF CODIGO, 
CRM_PRODUCTOS.UNDEMP1 UND_EMPAQUE,
CRM_PRODUCTOS.DESCRIPCION NOMBRE_PRODUCTO, 
CASE
    WHEN :LISTA_PRECIO = 1 THEN CRM_PRODUCTOS.PRECIO0
    WHEN :LISTA_PRECIO = 2 THEN CRM_PRODUCTOS.PRECIO1 
    WHEN :LISTA_PRECIO = 3 THEN CRM_PRODUCTOS.PRECIO2 
    WHEN :LISTA_PRECIO = 4 THEN CRM_PRODUCTOS.PRECIO3 
    WHEN :LISTA_PRECIO = 6 THEN CRM_PRODUCTOS.PRECIO4 
    WHEN :LISTA_PRECIO = 7 THEN CRM_PRODUCTOS.PRECIO5 
ELSE CRM_PRODUCTOS.PRECIO0 END PRECIO ,
CRM_STOCKITEM.STOCK CANTIDAD_INVENTARIO,
CRM_PRODUCTOS.IMPTO IVA,
TIADICIONUSUARIOS.MIB_OACOD_GRUPO GRUPO,
TIADICIONUSUARIOS.MIB_OGRUPO_ESP CATEGORIA,
TIGRUPOS.GR_NOM COD_CATEGORIA
FROM CRM_PRODUCTOS
LEFT JOIN TIADICIONUSUARIOS
ON TIADICIONUSUARIOS.MIB_RACOD_ARTIC = CRM_PRODUCTOS.IDREF
LEFT JOIN CRM_STOCKITEM 
ON CRM_PRODUCTOS.IDREF = CRM_STOCKITEM.IDREF
LEFT JOIN TIGRUPOS
ON TIGRUPOS.GR_GRUPO = TIADICIONUSUARIOS.MIB_OGRUPO_ESP 
WHERE CRM_STOCKITEM.STOCK > '0'
AND CRM_PRODUCTOS.PRECIO1 != '0'`;

async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.codigo) {
      console.log("entra a codigo ");
  
        binds.codigo = '%'+context.codigo+'%';

        query += `\nAND CRM_PRODUCTOS.IDREF LIKE UPPER (:codigo)`;
        query += `\nOR CRM_PRODUCTOS.DESCRIPCION  LIKE UPPER(:codigo)`;
      }

    if (context.lista_precio) {
    console.log("entra lista precio ");

      binds.lista_precio = context.lista_precio;

    }
    
    if (context.descripcion) {
    console.log("entra a descripcion ");

      binds.descripcion = '%'+context.descripcion+'%';

      query += `\nAND crm_productos.IDREF = (:descripcion)`;
      query += `\nOR crm_productos.IDREF LIKE UPPER (:descripcion)`;
      query += `\nOR crm_productos.descripcion  LIKE UPPER(:descripcion)`;
    }

    if (context.categoria) {
    console.log("entra a categoria ");

      binds.categoria = '%'+context.categoria+'%';
      binds.lista_precio = context.lista_precio;

      query += `\nAND substr(crm_productos.idref, 1, 2) LIKE UPPER(:categoria)`;

      /*query += `\nAND cp.idref LIKE UPPER(:categoria)`;*/

    }
    if (context.linea) {
    console.log("entra a linea ");

      binds.linea = '%'+context.linea+'%';
      binds.lista_precio = context.lista_precio;

    console.log("entra a linea "+binds.linea+binds.lista_precio);

      query += `\nAND substr(crm_productos.idref, 1, 2) LIKE UPPER(:linea)`;
      /*query += `\nAND cp.linea LIKE UPPER(:linea)`;*/
    }
    console.log("aqui jueee: "+query);
    const result = await database.simpleExecute(query, binds);
  
    return result.rows;
  }

  module.exports.find = find;
