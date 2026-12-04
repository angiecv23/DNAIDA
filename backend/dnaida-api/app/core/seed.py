from decimal import Decimal
from sqlalchemy.orm import Session
from app.core.security import hash_password
from app.models.models import (
    Usuario, Producto, Taller, Lote, CajaRealizacion, TipoDinero,
    AgenciaTransporte, Cliente, Proveedor, Insumos, EstructuraCosto,
    EgresoCaja, Venta, DetalleVenta, AjusteInventario, PedidoProvincia
)

def seed_database(db: Session):
    if db.query(Producto).count() > 0:
        return

    # 1. Usuarios
    naida = Usuario(
        rol="Administradora",
        nombre="Naida",
        apellido="Alvaro",
        correo="naida@dnaida.pe",
        telefono="987654321",
        password_hash=hash_password("dnaida2026")
    )
    carmen = Usuario(
        rol="Coordinadora de taller",
        nombre="Carmen",
        apellido="Quispe",
        correo="carmen@dnaida.pe",
        telefono="987000111",
        password_hash=hash_password("taller2026")
    )
    db.add_all([naida, carmen])
    db.flush()

    # 2. Productos
    p1 = Producto(codigo="BD-001", nombre="Body de algodón", precio_venta=Decimal("29.00"), talla="6 meses", color="Rosa", genero="Bebé", tipo="Body", stock_actual=18, stock_minimo=5)
    p2 = Producto(codigo="CJ-002", nombre="Conjunto osito", precio_venta=Decimal("59.00"), talla="12 meses", color="Beige", genero="Bebé", tipo="Conjunto", stock_actual=3, stock_minimo=5)
    p3 = Producto(codigo="PL-003", nombre="Polo arcoíris", precio_venta=Decimal("22.00"), talla="Talla 4", color="Rosa", genero="Infantil", tipo="Polo", stock_actual=2, stock_minimo=5)
    p4 = Producto(codigo="PJ-004", nombre="Pijama estrellas", precio_venta=Decimal("39.00"), talla="Talla 2", color="Celeste", genero="Infantil", tipo="Pijama", stock_actual=1, stock_minimo=5)
    p5 = Producto(codigo="BD-014", nombre="Body premium", precio_venta=Decimal("36.00"), talla="9 meses", color="Crema", genero="Bebé", tipo="Body", stock_actual=18, stock_minimo=5)
    db.add_all([p1, p2, p3, p4, p5])
    db.flush()

    # 3. Estructuras de costo
    db.add_all([
        EstructuraCosto(codigo="BD-001", articulo="Body de algodón", tela=8.0, hilo=0.5, taller=5.0, otros=1.5, precio1=29.0, precio3=25.0, precio2=22.0),
        EstructuraCosto(codigo="CJ-002", articulo="Conjunto osito", tela=16.0, hilo=1.0, taller=10.0, otros=3.0, precio1=59.0, precio3=53.0, precio2=48.0),
        EstructuraCosto(codigo="PL-003", articulo="Polo arcoíris", tela=8.0, hilo=0.4, taller=4.0, otros=0.6, precio1=22.0, precio3=20.0, precio2=19.0),
        EstructuraCosto(codigo="PJ-004", articulo="Pijama estrellas", tela=11.0, hilo=0.8, taller=7.0, otros=1.2, precio1=39.0, precio3=34.0, precio2=30.0),
        EstructuraCosto(codigo="BD-014", articulo="Body premium", tela=10.0, hilo=0.6, taller=6.0, otros=1.4, precio1=36.0, precio3=32.0, precio2=28.0),
    ])

    # 4. Taller y Lotes
    taller = Taller(nombre_encargado="Taller Rosita · Carmen", horario="L-S 8am-6pm", telefono="987555444")
    db.add(taller)
    db.flush()

    db.add_all([
        Lote(id_lote="L-031", estado="Recibido", cant_piezas_pedidas=30, cant_piezas_recibidas=30, cant_piezas_devueltas=0, producto_id=p1.id_producto, taller_id=taller.id_taller),
        Lote(id_lote="L-032", estado="Recibido", cant_piezas_pedidas=200, cant_piezas_recibidas=200, cant_piezas_devueltas=0, producto_id=p1.id_producto, taller_id=taller.id_taller),
        Lote(id_lote="L-033", estado="En confección", cant_piezas_pedidas=24, cant_piezas_recibidas=0, cant_piezas_devueltas=0, producto_id=p3.id_producto, taller_id=taller.id_taller),
        Lote(id_lote="L-034", estado="Corte", cant_piezas_pedidas=12, cant_piezas_recibidas=0, cant_piezas_devueltas=0, producto_id=p2.id_producto, taller_id=taller.id_taller),
    ])

    # 5. Agencias y Clientes
    ag1 = AgenciaTransporte(nombre="Shalom", direccion="Jr. Humboldt, La Victoria", telefono="01-4001000", horario="8am-7pm")
    ag2 = AgenciaTransporte(nombre="Olva Courier", direccion="Av. Argentina", telefono="01-7140909", horario="8am-6pm")
    ag3 = AgenciaTransporte(nombre="Marvisur", direccion="Av. 28 de Julio", telefono="01-3302010", horario="8am-7pm")
    db.add_all([ag1, ag2, ag3])
    db.flush()

    c1 = Cliente(agencia_preferida_id=ag1.id_agencia, nombre="Rosa", apellido="Quispe", telefono="987 654 321", dni="41234567", ruc="10452389011", ciudad="Arequipa", total_pedidos=3, nombre_negocio="Comercial Rosita")
    c2 = Cliente(agencia_preferida_id=ag2.id_agencia, nombre="Luz", apellido="Ramos", telefono="986 220 114", dni="44219873", ciudad="Piura", total_pedidos=2, nombre_negocio="")
    c3 = Cliente(agencia_preferida_id=ag1.id_agencia, nombre="Eva", apellido="Torres", telefono="985 310 778", dni="41827364", ciudad="Trujillo", total_pedidos=2, nombre_negocio="Novedades Eva")
    db.add_all([c1, c2, c3])
    db.flush()

    # 6. Proveedores e Insumos
    db.add_all([
        Proveedor(nombre="Textiles Sol", apellido="María", ruc="20541239801", telefono="987 111 220", material="Tela jersey · S/ 18.00 / m"),
        Proveedor(nombre="Telas Gamarra", apellido="Lucía", ruc="20601984312", telefono="987 222 330", material="Algodón · S/ 19.50 / m"),
        Proveedor(nombre="Tejidos Andinos", apellido="Pedro", ruc="20498761230", telefono="987 444 550", material="Tela jersey · S/ 20.00 / m"),
        Proveedor(nombre="Hilos Perú", apellido="José", ruc="20512894409", telefono="987 333 440", material="Hilo · S/ 5.00 / cono"),
    ])

    db.add_all([
        Insumos(nombre="Tela jersey de algodón", color="Rosa bebé", unidad_medida="Metros", stock_actual=Decimal("120.00"), precio_por_unidad=Decimal("18.00")),
        Insumos(nombre="Hilo de costura", color="Rosa", unidad_medida="Conos", stock_actual=Decimal("45.00"), precio_por_unidad=Decimal("5.00")),
    ])

    # 7. TipoDinero y Caja Abierta
    db.add_all([
        TipoDinero(tipo="Billete S/ 20", valor=Decimal("20.00")),
        TipoDinero(tipo="Billete S/ 10", valor=Decimal("10.00")),
        TipoDinero(tipo="Moneda S/ 5", valor=Decimal("5.00")),
        TipoDinero(tipo="Moneda S/ 2", valor=Decimal("2.00")),
        TipoDinero(tipo="Moneda S/ 1", valor=Decimal("1.00")),
        TipoDinero(tipo="Moneda S/ 0.50", valor=Decimal("0.50")),
    ])

    caja = CajaRealizacion(
        usuario_id=naida.id_usuario,
        monto_inicial=Decimal("50.00"),
        efectivo_esperado=Decimal("336.00"),
        yape_esperado=Decimal("200.00"),
        estado="ABIERTA"
    )
    db.add(caja)
    db.flush()

    db.add_all([
        EgresoCaja(caja_realizacion_id=caja.id_caja_realizacion, usuario_id=naida.id_usuario, concepto="Luz", detalle="Recibo noviembre · Luz del Sur", importe=Decimal("30.00"), pagado_con="Efectivo de caja", responsable="Naida"),
        EgresoCaja(caja_realizacion_id=caja.id_caja_realizacion, usuario_id=naida.id_usuario, concepto="Taller", detalle="Pasajes para recoger lote · Taller Rosita", importe=Decimal("15.00"), pagado_con="Efectivo de caja", responsable="Naida"),
    ])

    # 8. Ventas iniciales + Kárdex + Pedido Provincia
    v1 = Venta(total=Decimal("128.00"), metodo_pago="Yape", usuario_id=naida.id_usuario, caja_realizacion_id=caja.id_caja_realizacion)
    v2 = Venta(total=Decimal("58.00"), metodo_pago="Efectivo", usuario_id=naida.id_usuario, caja_realizacion_id=caja.id_caja_realizacion)
    v3 = Venta(total=Decimal("75.00"), metodo_pago="Efectivo", usuario_id=naida.id_usuario, caja_realizacion_id=caja.id_caja_realizacion)
    v4 = Venta(total=Decimal("4460.00"), metodo_pago="Contra entrega", usuario_id=naida.id_usuario, caja_realizacion_id=caja.id_caja_realizacion)
    db.add_all([v1, v2, v3, v4])
    db.flush()

    db.add_all([
        DetalleVenta(venta_id=v1.id_venta, producto_id=p1.id_producto, cantidad_piezas=3, sub_total=Decimal("75.00")),
        DetalleVenta(venta_id=v1.id_venta, producto_id=p2.id_producto, cantidad_piezas=1, sub_total=Decimal("53.00")),
        DetalleVenta(venta_id=v2.id_venta, producto_id=p1.id_producto, cantidad_piezas=2, sub_total=Decimal("58.00")),
        DetalleVenta(venta_id=v3.id_venta, producto_id=p1.id_producto, cantidad_piezas=3, sub_total=Decimal("75.00")),
        DetalleVenta(venta_id=v4.id_venta, producto_id=p1.id_producto, cantidad_piezas=200, sub_total=Decimal("4460.00")),
    ])

    db.add_all([
        AjusteInventario(producto_id=p1.id_producto, usuario_id=naida.id_usuario, tipo_movimiento="ENTRADA", cantidad=29, motivo="Entrega · Taller Rosita (lote L-031)"),
        AjusteInventario(producto_id=p1.id_producto, usuario_id=naida.id_usuario, tipo_movimiento="SALIDA", cantidad=3, motivo="Venta · B001-00128"),
    ])

    db.add(PedidoProvincia(
        venta_id=v4.id_venta,
        agencia_transporte_id=ag1.id_agencia,
        cliente_id=c1.id_cliente,
        estado_envio="ENVIADO"
    ))

    db.commit()
