from sqlalchemy import Boolean, Column, Integer, String, Numeric, DateTime, ForeignKey, LargeBinary, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

# 1. USUARIO
class Usuario(Base):
    __tablename__ = "usuario"
    id_usuario = Column(Integer, primary_key=True, index=True)
    rol = Column(String(45), nullable=False)
    nombre = Column(String(45), nullable=False)
    apellido = Column(String(45), nullable=False)
    correo = Column(String(100), unique=True, index=True, nullable=False)
    telefono = Column(String(45))
    password_hash = Column(String(255), nullable=False)

# 2. PRODUCTO E INVENTARIO
class Producto(Base):
    __tablename__ = "producto"
    id_producto = Column(Integer, primary_key=True, index=True)
    codigo = Column(String(45), unique=True, index=True)
    nombre = Column(String(100), nullable=False)
    precio_venta = Column(Numeric(10, 2), nullable=False)
    talla = Column(String(45))
    color = Column(String(45))
    genero = Column(String(45))
    tipo = Column(String(45))
    stock_actual = Column(Integer, default=0)
    stock_minimo = Column(Integer, default=5)

class Taller(Base):
    __tablename__ = "taller"
    id_taller = Column(Integer, primary_key=True, index=True)
    nombre_encargado = Column(String(100), nullable=False)
    horario = Column(String(45))
    telefono = Column(String(45))

class Lote(Base):
    __tablename__ = "lote"
    id_lote = Column(String(45), primary_key=True, index=True)
    fecha_recepcion = Column(DateTime, default=func.now())
    estado = Column(String(45))
    cant_piezas_pedidas = Column(Integer)
    cant_piezas_recibidas = Column(Integer)
    cant_piezas_devueltas = Column(Integer, default=0)
    producto_id = Column(Integer, ForeignKey("producto.id_producto"))
    taller_id = Column(Integer, ForeignKey("taller.id_taller"))

# 3. CAJA
class CajaRealizacion(Base):
    __tablename__ = "caja_realizacion"
    id_caja_realizacion = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuario.id_usuario"))
    monto_inicial = Column(Numeric(10, 2), default=0)
    efectivo_esperado = Column(Numeric(10, 2), default=0)
    yape_esperado = Column(Numeric(10, 2), default=0)
    efectivo_contado = Column(Numeric(10, 2), default=0)
    yape_contado = Column(Numeric(10, 2), default=0)
    diferencia_yape = Column(Numeric(10, 2), default=0)
    diferencia_efectivo = Column(Numeric(10, 2), default=0)
    diferencia_total = Column(Numeric(10, 2), default=0)
    motivo_diferencia = Column(String(255))
    estado = Column(String(45), default="ABIERTA")
    monto_final = Column(Numeric(10, 2), default=0)
    fecha_apertura = Column(DateTime, default=func.now())
    fecha_cierre = Column(DateTime, nullable=True)

class TipoDinero(Base):
    __tablename__ = "tipo_dinero"
    id_tipo_dinero = Column(Integer, primary_key=True, index=True)
    tipo = Column(String(45))  # Billete, Moneda, Yape
    valor = Column(Numeric(10, 2))

class DetalleCaja(Base):
    __tablename__ = "detalle_caja"
    caja_realizacion_id = Column(Integer, ForeignKey("caja_realizacion.id_caja_realizacion"), primary_key=True)
    tipo_dinero_id = Column(Integer, ForeignKey("tipo_dinero.id_tipo_dinero"), primary_key=True)
    cantidad = Column(Integer)
    subtotal = Column(Numeric(10, 2))

# 4. VENTAS Y CAMBIOS
class Venta(Base):
    __tablename__ = "venta"
    id_venta = Column(Integer, primary_key=True, index=True)
    fecha_venta = Column(DateTime, default=func.now())
    total = Column(Numeric(10, 2), nullable=False)
    metodo_pago = Column(String(45))  # Efectivo, Yape
    usuario_id = Column(Integer, ForeignKey("usuario.id_usuario"))
    caja_realizacion_id = Column(Integer, ForeignKey("caja_realizacion.id_caja_realizacion"))
    detalles = relationship("DetalleVenta", backref="venta", lazy="select")

class DetalleVenta(Base):
    __tablename__ = "detalle_venta"
    producto_id = Column(Integer, ForeignKey("producto.id_producto"), primary_key=True)
    venta_id = Column(Integer, ForeignKey("venta.id_venta"), primary_key=True)
    sub_total = Column(Numeric(10, 2), nullable=False)
    cantidad_piezas = Column(Integer, nullable=False)

class AjusteInventario(Base):
    __tablename__ = "ajuste_inventario"
    id_ajuste = Column(Integer, primary_key=True, index=True)
    producto_id = Column(Integer, ForeignKey("producto.id_producto"))
    caja_realizacion_id = Column(Integer, ForeignKey("caja_realizacion.id_caja_realizacion"), nullable=True)
    usuario_id = Column(Integer, ForeignKey("usuario.id_usuario"))
    fecha_ajuste = Column(DateTime, default=func.now())
    tipo_movimiento = Column(String(45))  # ENTRADA, SALIDA, MERMA
    cantidad = Column(Integer, nullable=False)
    motivo = Column(String(200))

class CambioMercaderia(Base):
    __tablename__ = "cambio_mercaderia"
    id_cambio_mercaderia = Column(Integer, primary_key=True, index=True)
    fecha_cambio = Column(DateTime, default=func.now())
    diferencia_monto = Column(Numeric(10, 2), default=0)
    tipo_diferencia = Column(String(45))
    metodo_pago = Column(String(45))
    observacion = Column(String(255))
    venta_id = Column(Integer, ForeignKey("venta.id_venta"))
    usuario_id = Column(Integer, ForeignKey("usuario.id_usuario"))
    devoluciones = relationship("DetalleDevolucion", backref="cambio", lazy="select")

class DetalleDevolucion(Base):
    __tablename__ = "detalle_devolucion"
    id_devolucion = Column(Integer, primary_key=True, index=True)
    id_cambio_mercaderia = Column(Integer, ForeignKey("cambio_mercaderia.id_cambio_mercaderia"))
    producto_devuelto_id = Column(Integer, ForeignKey("producto.id_producto"))
    producto_nuevo_id = Column(Integer, ForeignKey("producto.id_producto"))
    cantidad_devuelta = Column(Integer)
    precio_unit_devuelto = Column(Numeric(10, 2))
    cantidad_nueva = Column(Integer)
    precio_unit_nuevo = Column(Numeric(10, 2))

# 5. CLIENTES Y PEDIDOS A PROVINCIA
class AgenciaTransporte(Base):
    __tablename__ = "agencia_transporte"
    id_agencia = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    direccion = Column(String(150))
    telefono = Column(String(45))
    horario = Column(String(100))

class Cliente(Base):
    __tablename__ = "cliente"
    id_cliente = Column(Integer, primary_key=True, index=True)
    agencia_preferida_id = Column(Integer, ForeignKey("agencia_transporte.id_agencia"), nullable=True)
    nombre = Column(String(100), nullable=False)
    apellido = Column(String(100))
    telefono = Column(String(45))
    dni = Column(String(20))
    ciudad = Column(String(100))
    total_pedidos = Column(Integer, default=0)
    ruc = Column(String(20))
    nombre_negocio = Column(String(100))
    activo = Column(Boolean, default=True, nullable=False)

class PedidoProvincia(Base):
    __tablename__ = "pedido_provincia"
    venta_id = Column(Integer, ForeignKey("venta.id_venta"), primary_key=True)
    fecha_embarque = Column(DateTime, nullable=True)
    fecha_llegada = Column(DateTime, nullable=True)
    foto_embarque = Column(LargeBinary, nullable=True)
    foto_ticket = Column(LargeBinary, nullable=True)
    estado_envio = Column(String(45), default="PREPARACION")
    agencia_transporte_id = Column(Integer, ForeignKey("agencia_transporte.id_agencia"))
    cliente_id = Column(Integer, ForeignKey("cliente.id_cliente"))

# 6. COMPRAS, PROVEEDORES E INSUMOS
class Proveedor(Base):
    __tablename__ = "proveedor"
    id_proveedor = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    apellido = Column(String(100))
    ruc = Column(String(20))
    telefono = Column(String(45))
    material = Column(String(100))
    activo = Column(Boolean, default=True, nullable=False)

class Insumos(Base):
    __tablename__ = "insumos"
    id_insumo = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    color = Column(String(45))
    unidad_medida = Column(String(45))
    stock_actual = Column(Numeric(10, 2), default=0)
    precio_por_unidad = Column(Numeric(10, 2))

class Compra(Base):
    __tablename__ = "compra"
    id_compra = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuario.id_usuario"))
    caja_realizacion_id = Column(Integer, ForeignKey("caja_realizacion.id_caja_realizacion"), nullable=True)
    cant_devueltas = Column(Integer, default=0)
    total = Column(Numeric(10, 2), nullable=False)
    fecha_compra = Column(DateTime, default=func.now())
    fecha_recepcion = Column(DateTime, nullable=True)
    cant_recibidas = Column(Integer, default=0)
    detalles = relationship("InsumosHasProveedor", backref="compra", lazy="select")

class InsumosHasProveedor(Base):
    __tablename__ = "insumos_has_proveedor"
    insumos_id = Column(Integer, ForeignKey("insumos.id_insumo"), primary_key=True)
    proveedor_id = Column(Integer, ForeignKey("proveedor.id_proveedor"), primary_key=True)
    compra_id = Column(Integer, ForeignKey("compra.id_compra"), primary_key=True)
    sub_total = Column(Numeric(10, 2))
    cant_por_insumo = Column(Numeric(10, 2))

class InsumosPorLote(Base):
    __tablename__ = "insumos_por_lote"
    insumos_id = Column(Integer, ForeignKey("insumos.id_insumo"), primary_key=True)
    lote_id = Column(String(45), ForeignKey("lote.id_lote"), primary_key=True)
    cant_por_insumo = Column(Numeric(10, 2))
    cant_piezas_esperadas = Column(Integer)
    fecha_pedido = Column(DateTime, default=func.now())
    taller_id = Column(Integer, ForeignKey("taller.id_taller"))


# 7. EGRESOS DE CAJA Y ESTRUCTURA DE COSTOS
class EgresoCaja(Base):
    __tablename__ = "egreso_caja"
    id_egreso = Column(Integer, primary_key=True, index=True)
    caja_realizacion_id = Column(Integer, ForeignKey("caja_realizacion.id_caja_realizacion"), nullable=True)
    usuario_id = Column(Integer, ForeignKey("usuario.id_usuario"), nullable=True)
    fecha = Column(DateTime, default=func.now())
    concepto = Column(String(45), nullable=False)
    detalle = Column(String(255), nullable=False)
    importe = Column(Numeric(10, 2), nullable=False)
    pagado_con = Column(String(60), default="Efectivo de caja")
    responsable = Column(String(100), default="Naida")

class EstructuraCosto(Base):
    __tablename__ = "estructura_costo"
    codigo = Column(String(45), primary_key=True, index=True)
    articulo = Column(String(100), nullable=False)
    tela = Column(Numeric(10, 2), default=0)
    hilo = Column(Numeric(10, 2), default=0)
    taller = Column(Numeric(10, 2), default=0)
    otros = Column(Numeric(10, 2), default=0)
    precio1 = Column(Numeric(10, 2), default=0)
    precio3 = Column(Numeric(10, 2), default=0)
    precio2 = Column(Numeric(10, 2), default=0)


# 8. MENSAJERÍA WHATSAPP A PROVEEDORES (IA + META CLOUD API)
class MensajeWhatsApp(Base):
    __tablename__ = "mensaje_whatsapp"
    id_mensaje = Column(Integer, primary_key=True, index=True)
    proveedor_id = Column(Integer, ForeignKey("proveedor.id_proveedor"), nullable=True)
    telefono = Column(String(30), nullable=False)
    direccion = Column(String(20), nullable=False)  # SALIENTE | ENTRANTE
    contenido = Column(Text, nullable=False)
    estado = Column(String(40), default="ENVIADO")
    meta_message_id = Column(String(120), nullable=True)
    fecha = Column(DateTime, default=func.now())
