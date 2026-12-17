const express = require('express');
const router = new express.Router();
const employees = require('../controllers/employees.js');
const users = require('../controllers/users');
const articulos = require('../controllers/articulos');
const partidas = require('../controllers/partidas');
const documentosTerceros = require('../controllers/documentosTerceros');
const guias = require('../controllers/guias');
const productosListas = require('../controllers/productosListas');
const pedidos = require('../controllers/pedidos');
const detallepedidos = require('../controllers/detallePedidos');
const clientes = require('../controllers/clientes');
const foto = require('../controllers/foto');
const facturas = require('../controllers/facturas');
const ciudades = require('../controllers/ciudades');
const login = require('../controllers/login');
const categorias = require('../controllers/categorias');
const cupoCliente = require('../controllers/cupoCliente');
const devoluciones = require('../controllers/devoluciones');
const promedio = require('../controllers/promedioPago');
const facturacionMensual = require('../controllers/facturacionMensual');
const facturacionAnual = require('../controllers/facturacionAnual');
const devolucionMensual = require('../controllers/devolucionMensual');
const pagosMensual = require('../controllers/pagosMensual');
const pagosAnual = require('../controllers/pagosAnual');
const asesores = require('../controllers/asesores');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../swagger.json');
const pedidosSeparacion = require('../controllers/pedidosSeparacion.js');

router.use('/api-docs', swaggerUi.serve);
router.get('/api-docs', swaggerUi.setup(swaggerDocument));
  
  
  /* Obtiene el token de seguridad
  * regresa los siguientes campos en formato json
  *
  * @token  >> token de seguridad
  * 
  */
 
 router.route('/login')
 .post(login.post);//secure
 
 //Modelo de usuarios, trae todos los usuarios ó uno solo por ID
 router.route('/users/:id?')
   .get(users.get);//secure
   
/* Obtiene los articulos
 * regresa los siguientes campos en formato json

 * @codigo               >> codigo del producto
 * @cod_categoria        >> codigo de la categoria
 * @nombre_categoria     >> nombre de la categoria
 * @cantidad_inventario  >> cantidad existencias del producto
 * @precio1              >> precio lista 1
 * @precio2              >> precio lista 2
 * @precio3              >> precio lista 3
 * @precio4              >> precio lista 4
 * @precio6              >> precio lista 6
 * @iva                  >> valor del impuesto iva
*
*/

router.route('/articulos/:codigo?')
.get(articulos.get);//secure
router.route('/articulosDescripcion/:descripcion?')
.get(articulos.get);//secure
router.route('/articulosCategoria/:categoria?')
.get(articulos.get);//secure
router.route('/articulosLinea/:linea?')
.get(articulos.get);//secure


router.route('/partidas/:nit/:prefijo/:consecutivo')
.get(partidas.get);//secure

router.route('/guias/:prefijo/:consecutivo')
.get(guias.get);//secure

/*Obtiene los pedidos
 * regresa los siguientes campos en formato json
 * @codigo >> codigo del producto
 */
router.route('/pedidos/:tipodoc?/:idpedido?')
    .get(pedidos.get)//secure
    .post(pedidos.post)//secure
    .put(pedidos.put)//secure
    .delete(pedidos.delete);//secure

router.route('/pedidosnit/:nit?')
    .get(pedidos.get);//secure

router.route('/pedidos-separacion/:nit?')
    .get(pedidosSeparacion.get);
    
router.route('/detallepedidos/:idpedido?')
    .get(detallepedidos.get)
    .post(detallepedidos.post)
    .put(detallepedidos.put)
    .delete(detallepedidos.delete);//secure
    
//Facturas para clientes
// router.route('/facturascliente/:nit?')
//     .get(facturas.get);
router.get('/facturascliente/:nit', facturas.get);
router.get('/facturascliente/:nit/:sucursal', facturas.get);

//cupos
// router.route('/cupocliente/:nit?')
//     .get(cupoCliente.get);
router.get('/cupocliente/:nit', cupoCliente.get);
router.get('/cupocliente/:nit/:sucursal', cupoCliente.get);

//Devoluciones
// router.route('/devoluciones/:nit?')
//     .get(devoluciones.get);
router.get('/devoluciones/:nit', devoluciones.get);
router.get('/devoluciones/:nit/:sucursal', devoluciones.get);

//Modelo de clientes, trae todos los clientes activos, o un unico cliente por nit;
router.route('/clientesnit/:nit?')
    .get(clientes.get);

//buscar clientes por el numero de telefono
router.route('/clientestelefono/:telefono?')
    .get(clientes.get);

router.route('/fotonit/:nit?')
    .get(foto.get);

    
//Modelo de ciudades, trae todas las ciudades o municipios segun el nombre de la ciudad.
router.route('/ciudades/:ci_ciudad?')
    .get(ciudades.get);
//Trae la ciudad o municipio segun el codigo de ciudad.
router.route('/ciudadescod/:ci_cod_ciudad?')
    .get(ciudades.get);



/*Obtiene todas las Categorias
 * regresa los siguientes campos en formato json
 * @codigo        >> codigo de la categoria
 * @descripcion   >> nombre de la categoria
 *
*/
router.route('/terceros')
  .post(documentosTerceros.post);
  
router.route('/productosListas')
    .get(productosListas.get);
    
router.route('/categorias')
    .get(categorias.get);
  
//promedio de pago en dias
router.route('/promedio/:nit?')
    .get(promedio.get);

//facturacion mensual en rango de fecha
// router.route('/facturacionMensual/:nit?')
//     .get(facturacionMensual.get);
router.get('/facturacionMensual/:nit', facturacionMensual.get);
router.get('/facturacionMensual/:nit/:sucursal', facturacionMensual.get);

//facturacion anual
router.route('/facturacionAnual/:nit?')
    .get(facturacionAnual.get);


//pagos anual
router.route('/pagosAnual/:nit?')
    .get(pagosAnual.get);
//facturacion anual
router.route('/pagosMensual/:nit?')
    .get(pagosMensual.get);

//devoluciones y promedio mensual en rango de fecha
// router.route('/devolucionMensual/:nit?')
//     .get(devolucionMensual.get);
router.get('/devolucionMensual/:nit', devolucionMensual.get);
router.get('/devolucionMensual/:nit/:sucursal', devolucionMensual.get);

//información asesores por zona
router.route('/asesorzona/:zona?')
    .get(asesores.get);

module.exports = router;
