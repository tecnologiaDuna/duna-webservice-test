const database = require('../services/database');

const baseQuery = `
  SELECT 
    ps.id AS pedido_id,
    ps.id_pedido_web,
    ps.nit,
    ps.consecutivo,
    ps.fecha_creacion,
    ps.subtotal,
    ps.subtotal_con_descuento,
    ps.iva,
    ps.total,
    ps.estado,
    psd.codigo,
    psd.descripcion,
    psd.unidades_pedidas,
    psd.subtotal AS detalle_subtotal
  FROM pedidos_separacion ps
  INNER JOIN pedidos_separacion_detalles psd 
    ON psd.pedido_separacion_id = ps.id
  WHERE ps.nit = LPAD(TRIM(?), 14, '0')
    AND ps.prefijo = 'PDC'
  ORDER BY ps.fecha_creacion DESC, ps.id DESC, psd.id ASC
`;

async function findByNit(context) {
  const binds = [String(context.nit)];
  const result = await database.simpleExecuteMysql(baseQuery, binds);
  const rows = result.rows || result || [];

  // Agrupar encabezados con su respectivo array de detalles
  const pedidosMap = new Map();

  for (const row of rows) {
    if (!pedidosMap.has(row.pedido_id)) {
      pedidosMap.set(row.pedido_id, {
        id_pedido_web: row.id_pedido_web ?? null,
        nit: row.nit,
        consecutivo: row.consecutivo,
        fecha_creacion: row.fecha_creacion,
        subtotal: row.subtotal,
        subtotal_con_descuento: row.subtotal_con_descuento,
        iva: row.iva,
        total: row.total,
        estado: row.estado,
        detalles: []
      });
    }

    pedidosMap.get(row.pedido_id).detalles.push({
      codigo: row.codigo,
      descripcion: row.descripcion,
      unidades_pedidas: row.unidades_pedidas,
      subtotal: row.detalle_subtotal
    });
  }

  return Array.from(pedidosMap.values());
}

module.exports.findByNit = findByNit;