--
-- PostgreSQL database dump
--

\restrict zae04hbTnf6e80DgnD6cgHeFZYI9m89QItMCwiFS58oQg2BfUZ7XmfAn2jQ96BI

-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

-- Started on 2026-12-03 02:01:24

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 228 (class 1259 OID 24626)
-- Name: agencia_transporte; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.agencia_transporte (
    id_agencia integer NOT NULL,
    nombre character varying(100) NOT NULL,
    direccion character varying(150),
    telefono character varying(45),
    horario character varying(100)
);


ALTER TABLE public.agencia_transporte OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 24625)
-- Name: agencia_transporte_id_agencia_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.agencia_transporte_id_agencia_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.agencia_transporte_id_agencia_seq OWNER TO postgres;

--
-- TOC entry 5130 (class 0 OID 0)
-- Dependencies: 227
-- Name: agencia_transporte_id_agencia_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.agencia_transporte_id_agencia_seq OWNED BY public.agencia_transporte.id_agencia;


--
-- TOC entry 242 (class 1259 OID 24739)
-- Name: ajuste_inventario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ajuste_inventario (
    id_ajuste integer NOT NULL,
    producto_id integer,
    caja_realizacion_id integer,
    usuario_id integer,
    fecha_ajuste timestamp without time zone,
    tipo_movimiento character varying(45),
    cantidad integer NOT NULL,
    motivo character varying(200)
);


ALTER TABLE public.ajuste_inventario OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 24738)
-- Name: ajuste_inventario_id_ajuste_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ajuste_inventario_id_ajuste_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ajuste_inventario_id_ajuste_seq OWNER TO postgres;

--
-- TOC entry 5131 (class 0 OID 0)
-- Dependencies: 241
-- Name: ajuste_inventario_id_ajuste_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ajuste_inventario_id_ajuste_seq OWNED BY public.ajuste_inventario.id_ajuste;


--
-- TOC entry 235 (class 1259 OID 24673)
-- Name: caja_realizacion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.caja_realizacion (
    id_caja_realizacion integer NOT NULL,
    usuario_id integer,
    monto_inicial numeric(10,2),
    efectivo_esperado numeric(10,2),
    yape_esperado numeric(10,2),
    efectivo_contado numeric(10,2),
    yape_contado numeric(10,2),
    diferencia_yape numeric(10,2),
    diferencia_efectivo numeric(10,2),
    diferencia_total numeric(10,2),
    motivo_diferencia character varying(255),
    estado character varying(45),
    monto_final numeric(10,2),
    fecha_apertura timestamp without time zone,
    fecha_cierre timestamp without time zone
);


ALTER TABLE public.caja_realizacion OWNER TO postgres;

--
-- TOC entry 234 (class 1259 OID 24672)
-- Name: caja_realizacion_id_caja_realizacion_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.caja_realizacion_id_caja_realizacion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.caja_realizacion_id_caja_realizacion_seq OWNER TO postgres;

--
-- TOC entry 5132 (class 0 OID 0)
-- Dependencies: 234
-- Name: caja_realizacion_id_caja_realizacion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.caja_realizacion_id_caja_realizacion_seq OWNED BY public.caja_realizacion.id_caja_realizacion;


--
-- TOC entry 248 (class 1259 OID 24825)
-- Name: cambio_mercaderia; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cambio_mercaderia (
    id_cambio_mercaderia integer NOT NULL,
    fecha_cambio timestamp without time zone,
    diferencia_monto numeric(10,2),
    tipo_diferencia character varying(45),
    metodo_pago character varying(45),
    observacion character varying(255),
    venta_id integer,
    usuario_id integer
);


ALTER TABLE public.cambio_mercaderia OWNER TO postgres;

--
-- TOC entry 247 (class 1259 OID 24824)
-- Name: cambio_mercaderia_id_cambio_mercaderia_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cambio_mercaderia_id_cambio_mercaderia_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cambio_mercaderia_id_cambio_mercaderia_seq OWNER TO postgres;

--
-- TOC entry 5133 (class 0 OID 0)
-- Dependencies: 247
-- Name: cambio_mercaderia_id_cambio_mercaderia_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cambio_mercaderia_id_cambio_mercaderia_seq OWNED BY public.cambio_mercaderia.id_cambio_mercaderia;


--
-- TOC entry 237 (class 1259 OID 24687)
-- Name: cliente; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cliente (
    id_cliente integer NOT NULL,
    agencia_preferida_id integer,
    nombre character varying(100) NOT NULL,
    apellido character varying(100),
    telefono character varying(45),
    dni character varying(20),
    ciudad character varying(100),
    total_pedidos integer,
    ruc character varying(20),
    nombre_negocio character varying(100)
);


ALTER TABLE public.cliente OWNER TO postgres;

--
-- TOC entry 236 (class 1259 OID 24686)
-- Name: cliente_id_cliente_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cliente_id_cliente_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cliente_id_cliente_seq OWNER TO postgres;

--
-- TOC entry 5134 (class 0 OID 0)
-- Dependencies: 236
-- Name: cliente_id_cliente_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cliente_id_cliente_seq OWNED BY public.cliente.id_cliente;


--
-- TOC entry 244 (class 1259 OID 24764)
-- Name: compra; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.compra (
    id_compra integer NOT NULL,
    usuario_id integer,
    caja_realizacion_id integer,
    cant_devueltas integer,
    total numeric(10,2) NOT NULL,
    fecha_compra timestamp without time zone,
    fecha_recepcion timestamp without time zone,
    cant_recibidas integer
);


ALTER TABLE public.compra OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 24763)
-- Name: compra_id_compra_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.compra_id_compra_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.compra_id_compra_seq OWNER TO postgres;

--
-- TOC entry 5135 (class 0 OID 0)
-- Dependencies: 243
-- Name: compra_id_compra_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.compra_id_compra_seq OWNED BY public.compra.id_compra;


--
-- TOC entry 238 (class 1259 OID 24701)
-- Name: detalle_caja; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.detalle_caja (
    caja_realizacion_id integer NOT NULL,
    tipo_dinero_id integer NOT NULL,
    cantidad integer,
    subtotal numeric(10,2)
);


ALTER TABLE public.detalle_caja OWNER TO postgres;

--
-- TOC entry 252 (class 1259 OID 24890)
-- Name: detalle_devolucion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.detalle_devolucion (
    id_devolucion integer NOT NULL,
    id_cambio_mercaderia integer,
    producto_devuelto_id integer,
    producto_nuevo_id integer,
    cantidad_devuelta integer,
    precio_unit_devuelto numeric(10,2),
    cantidad_nueva integer,
    precio_unit_nuevo numeric(10,2)
);


ALTER TABLE public.detalle_devolucion OWNER TO postgres;

--
-- TOC entry 251 (class 1259 OID 24889)
-- Name: detalle_devolucion_id_devolucion_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.detalle_devolucion_id_devolucion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.detalle_devolucion_id_devolucion_seq OWNER TO postgres;

--
-- TOC entry 5136 (class 0 OID 0)
-- Dependencies: 251
-- Name: detalle_devolucion_id_devolucion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.detalle_devolucion_id_devolucion_seq OWNED BY public.detalle_devolucion.id_devolucion;


--
-- TOC entry 246 (class 1259 OID 24805)
-- Name: detalle_venta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.detalle_venta (
    producto_id integer NOT NULL,
    venta_id integer NOT NULL,
    sub_total numeric(10,2) NOT NULL,
    cantidad_piezas integer NOT NULL
);


ALTER TABLE public.detalle_venta OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 24646)
-- Name: insumos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.insumos (
    id_insumo integer NOT NULL,
    nombre character varying(100) NOT NULL,
    color character varying(45),
    unidad_medida character varying(45),
    stock_actual numeric(10,2),
    precio_por_unidad numeric(10,2)
);


ALTER TABLE public.insumos OWNER TO postgres;

--
-- TOC entry 250 (class 1259 OID 24866)
-- Name: insumos_has_proveedor; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.insumos_has_proveedor (
    insumos_id integer NOT NULL,
    proveedor_id integer NOT NULL,
    compra_id integer NOT NULL,
    sub_total numeric(10,2),
    cant_por_insumo numeric(10,2)
);


ALTER TABLE public.insumos_has_proveedor OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 24645)
-- Name: insumos_id_insumo_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.insumos_id_insumo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.insumos_id_insumo_seq OWNER TO postgres;

--
-- TOC entry 5137 (class 0 OID 0)
-- Dependencies: 231
-- Name: insumos_id_insumo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.insumos_id_insumo_seq OWNED BY public.insumos.id_insumo;


--
-- TOC entry 245 (class 1259 OID 24783)
-- Name: insumos_por_lote; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.insumos_por_lote (
    insumos_id integer NOT NULL,
    lote_id character varying(45) NOT NULL,
    cant_por_insumo numeric(10,2),
    cant_piezas_esperadas integer,
    fecha_pedido timestamp without time zone,
    taller_id integer
);


ALTER TABLE public.insumos_por_lote OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 24655)
-- Name: lote; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lote (
    id_lote character varying(45) NOT NULL,
    fecha_recepcion timestamp without time zone,
    estado character varying(45),
    cant_piezas_pedidas integer,
    cant_piezas_recibidas integer,
    cant_piezas_devueltas integer,
    producto_id integer,
    taller_id integer
);


ALTER TABLE public.lote OWNER TO postgres;

--
-- TOC entry 249 (class 1259 OID 24843)
-- Name: pedido_provincia; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pedido_provincia (
    venta_id integer NOT NULL,
    fecha_embarque timestamp without time zone,
    fecha_llegada timestamp without time zone,
    foto_embarque bytea,
    foto_ticket bytea,
    estado_envio character varying(45),
    agencia_transporte_id integer,
    cliente_id integer
);


ALTER TABLE public.pedido_provincia OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 24595)
-- Name: producto; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.producto (
    id_producto integer NOT NULL,
    codigo character varying(45),
    nombre character varying(100) NOT NULL,
    precio_venta numeric(10,2) NOT NULL,
    talla character varying(45),
    color character varying(45),
    genero character varying(45),
    tipo character varying(45),
    stock_actual integer,
    stock_minimo integer
);


ALTER TABLE public.producto OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 24594)
-- Name: producto_id_producto_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.producto_id_producto_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.producto_id_producto_seq OWNER TO postgres;

--
-- TOC entry 5138 (class 0 OID 0)
-- Dependencies: 221
-- Name: producto_id_producto_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.producto_id_producto_seq OWNED BY public.producto.id_producto;


--
-- TOC entry 230 (class 1259 OID 24636)
-- Name: proveedor; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.proveedor (
    id_proveedor integer NOT NULL,
    nombre character varying(100) NOT NULL,
    apellido character varying(100),
    ruc character varying(20),
    telefono character varying(45),
    material character varying(100)
);


ALTER TABLE public.proveedor OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 24635)
-- Name: proveedor_id_proveedor_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.proveedor_id_proveedor_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.proveedor_id_proveedor_seq OWNER TO postgres;

--
-- TOC entry 5139 (class 0 OID 0)
-- Dependencies: 229
-- Name: proveedor_id_proveedor_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.proveedor_id_proveedor_seq OWNED BY public.proveedor.id_proveedor;


--
-- TOC entry 224 (class 1259 OID 24607)
-- Name: taller; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.taller (
    id_taller integer NOT NULL,
    nombre_encargado character varying(100) NOT NULL,
    horario character varying(45),
    telefono character varying(45)
);


ALTER TABLE public.taller OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 24606)
-- Name: taller_id_taller_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.taller_id_taller_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.taller_id_taller_seq OWNER TO postgres;

--
-- TOC entry 5140 (class 0 OID 0)
-- Dependencies: 223
-- Name: taller_id_taller_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.taller_id_taller_seq OWNED BY public.taller.id_taller;


--
-- TOC entry 226 (class 1259 OID 24617)
-- Name: tipo_dinero; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tipo_dinero (
    id_tipo_dinero integer NOT NULL,
    tipo character varying(45),
    valor numeric(10,2)
);


ALTER TABLE public.tipo_dinero OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 24616)
-- Name: tipo_dinero_id_tipo_dinero_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tipo_dinero_id_tipo_dinero_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tipo_dinero_id_tipo_dinero_seq OWNER TO postgres;

--
-- TOC entry 5141 (class 0 OID 0)
-- Dependencies: 225
-- Name: tipo_dinero_id_tipo_dinero_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tipo_dinero_id_tipo_dinero_seq OWNED BY public.tipo_dinero.id_tipo_dinero;


--
-- TOC entry 220 (class 1259 OID 24578)
-- Name: usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuario (
    id_usuario integer NOT NULL,
    rol character varying(45) NOT NULL,
    nombre character varying(45) NOT NULL,
    apellido character varying(45) NOT NULL,
    correo character varying(100) NOT NULL,
    telefono character varying(45),
    password_hash character varying(255) NOT NULL
);


ALTER TABLE public.usuario OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 24577)
-- Name: usuario_id_usuario_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuario_id_usuario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuario_id_usuario_seq OWNER TO postgres;

--
-- TOC entry 5142 (class 0 OID 0)
-- Dependencies: 219
-- Name: usuario_id_usuario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuario_id_usuario_seq OWNED BY public.usuario.id_usuario;


--
-- TOC entry 240 (class 1259 OID 24719)
-- Name: venta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.venta (
    id_venta integer NOT NULL,
    fecha_venta timestamp without time zone,
    total numeric(10,2) NOT NULL,
    metodo_pago character varying(45),
    usuario_id integer,
    caja_realizacion_id integer
);


ALTER TABLE public.venta OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 24718)
-- Name: venta_id_venta_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.venta_id_venta_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.venta_id_venta_seq OWNER TO postgres;

--
-- TOC entry 5143 (class 0 OID 0)
-- Dependencies: 239
-- Name: venta_id_venta_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.venta_id_venta_seq OWNED BY public.venta.id_venta;


--
-- TOC entry 4848 (class 2604 OID 24629)
-- Name: agencia_transporte id_agencia; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.agencia_transporte ALTER COLUMN id_agencia SET DEFAULT nextval('public.agencia_transporte_id_agencia_seq'::regclass);


--
-- TOC entry 4854 (class 2604 OID 24742)
-- Name: ajuste_inventario id_ajuste; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ajuste_inventario ALTER COLUMN id_ajuste SET DEFAULT nextval('public.ajuste_inventario_id_ajuste_seq'::regclass);


--
-- TOC entry 4851 (class 2604 OID 24676)
-- Name: caja_realizacion id_caja_realizacion; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.caja_realizacion ALTER COLUMN id_caja_realizacion SET DEFAULT nextval('public.caja_realizacion_id_caja_realizacion_seq'::regclass);


--
-- TOC entry 4856 (class 2604 OID 24828)
-- Name: cambio_mercaderia id_cambio_mercaderia; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cambio_mercaderia ALTER COLUMN id_cambio_mercaderia SET DEFAULT nextval('public.cambio_mercaderia_id_cambio_mercaderia_seq'::regclass);


--
-- TOC entry 4852 (class 2604 OID 24690)
-- Name: cliente id_cliente; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cliente ALTER COLUMN id_cliente SET DEFAULT nextval('public.cliente_id_cliente_seq'::regclass);


--
-- TOC entry 4855 (class 2604 OID 24767)
-- Name: compra id_compra; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compra ALTER COLUMN id_compra SET DEFAULT nextval('public.compra_id_compra_seq'::regclass);


--
-- TOC entry 4857 (class 2604 OID 24893)
-- Name: detalle_devolucion id_devolucion; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_devolucion ALTER COLUMN id_devolucion SET DEFAULT nextval('public.detalle_devolucion_id_devolucion_seq'::regclass);


--
-- TOC entry 4850 (class 2604 OID 24649)
-- Name: insumos id_insumo; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.insumos ALTER COLUMN id_insumo SET DEFAULT nextval('public.insumos_id_insumo_seq'::regclass);


--
-- TOC entry 4845 (class 2604 OID 24598)
-- Name: producto id_producto; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto ALTER COLUMN id_producto SET DEFAULT nextval('public.producto_id_producto_seq'::regclass);


--
-- TOC entry 4849 (class 2604 OID 24639)
-- Name: proveedor id_proveedor; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proveedor ALTER COLUMN id_proveedor SET DEFAULT nextval('public.proveedor_id_proveedor_seq'::regclass);


--
-- TOC entry 4846 (class 2604 OID 24610)
-- Name: taller id_taller; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.taller ALTER COLUMN id_taller SET DEFAULT nextval('public.taller_id_taller_seq'::regclass);


--
-- TOC entry 4847 (class 2604 OID 24620)
-- Name: tipo_dinero id_tipo_dinero; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tipo_dinero ALTER COLUMN id_tipo_dinero SET DEFAULT nextval('public.tipo_dinero_id_tipo_dinero_seq'::regclass);


--
-- TOC entry 4844 (class 2604 OID 24581)
-- Name: usuario id_usuario; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario ALTER COLUMN id_usuario SET DEFAULT nextval('public.usuario_id_usuario_seq'::regclass);


--
-- TOC entry 4853 (class 2604 OID 24722)
-- Name: venta id_venta; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta ALTER COLUMN id_venta SET DEFAULT nextval('public.venta_id_venta_seq'::regclass);


--
-- TOC entry 5100 (class 0 OID 24626)
-- Dependencies: 228
-- Data for Name: agencia_transporte; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.agencia_transporte (id_agencia, nombre, direccion, telefono, horario) FROM stdin;
1	Shalom Empresarial	Av. 28 de Julio 1520, La Victoria	01-5007878	Lun-Sab 8:00 am - 7:00 pm
2	Marvisur	Jr. Antonio Bazo 845, La Victoria	01-4231122	Lun-Sab 8:30-18:30
3	Transportes Flores	Av. Paseo de la República 627, La Victoria	01-4800725	Lun-Dom 7:00-21:00
4	Cruz del Sur Cargo	Av. Javier Prado Este 1109, La Victoria	01-3115050	Lun-Sab 8:00-20:00
5	Olva Courier	Av. Argentina 4458, Callao	01-7140909	Lun-Sab 8:00-18:00
\.


--
-- TOC entry 5114 (class 0 OID 24739)
-- Dependencies: 242
-- Data for Name: ajuste_inventario; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ajuste_inventario (id_ajuste, producto_id, caja_realizacion_id, usuario_id, fecha_ajuste, tipo_movimiento, cantidad, motivo) FROM stdin;
1	1	1	4	2026-11-22 14:13:12.733722	ENTRADA	50	Ingreso inicial de Lote LOT-2026-01
2	2	2	4	2026-11-24 14:13:12.733722	ENTRADA	35	Ingreso de Lote LOT-2026-02
3	2	2	4	2026-11-25 14:13:12.733722	MERMA	2	Prendas con falla de estampado
4	3	3	4	2026-11-27 14:13:12.733722	ENTRADA	25	Ingreso de Lote LOT-2026-03
5	4	4	4	2026-11-29 14:13:12.733722	ENTRADA	43	Ingreso de Lote LOT-2026-04
\.


--
-- TOC entry 5107 (class 0 OID 24673)
-- Dependencies: 235
-- Data for Name: caja_realizacion; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.caja_realizacion (id_caja_realizacion, usuario_id, monto_inicial, efectivo_esperado, yape_esperado, efectivo_contado, yape_contado, diferencia_yape, diferencia_efectivo, diferencia_total, motivo_diferencia, estado, monto_final, fecha_apertura, fecha_cierre) FROM stdin;
1	3	100.00	240.00	144.00	240.00	144.00	0.00	0.00	0.00	Cuadre exacto	CERRADA	384.00	2026-11-28 13:13:53.011018	2026-11-28 21:13:53.011018
2	3	100.00	210.00	96.00	210.00	96.00	0.00	0.00	0.00	Cuadre exacto	CERRADA	306.00	2026-11-29 13:13:53.011018	2026-11-29 21:13:53.011018
3	5	150.00	315.00	150.00	315.00	150.00	0.00	0.00	0.00	Sin novedades	CERRADA	465.00	2026-11-30 13:13:53.011018	2026-11-30 21:13:53.011018
4	3	100.00	184.00	75.00	184.00	75.00	0.00	0.00	0.00	Cuadre exacto	CERRADA	259.00	2026-12-01 13:13:53.011018	2026-12-01 21:13:53.011018
5	3	100.00	170.00	48.00	0.00	0.00	0.00	0.00	0.00	\N	ABIERTA	0.00	2026-12-02 13:13:53.011018	\N
\.


--
-- TOC entry 5120 (class 0 OID 24825)
-- Dependencies: 248
-- Data for Name: cambio_mercaderia; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cambio_mercaderia (id_cambio_mercaderia, fecha_cambio, diferencia_monto, tipo_diferencia, metodo_pago, observacion, venta_id, usuario_id) FROM stdin;
1	2026-11-29 14:13:53.73296	13.00	A_FAVOR_TIENDA	Efectivo	Cambio de polo básico por polo oversize	1	3
2	2026-11-30 14:13:53.73296	0.00	SIN_DIFERENCIA	Ninguno	Cambio de talla M a talla L	2	3
3	2026-12-01 14:13:53.73296	20.00	A_FAVOR_TIENDA	Yape	Cambio de polo piqué por polera	3	5
4	2026-12-02 02:13:53.73296	0.00	SIN_DIFERENCIA	Ninguno	Cambio de color beige a negro	4	3
5	2026-12-02 12:13:53.73296	0.00	SIN_DIFERENCIA	Ninguno	Cambio de talla L a M	5	3
\.


--
-- TOC entry 5109 (class 0 OID 24687)
-- Dependencies: 237
-- Data for Name: cliente; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cliente (id_cliente, agencia_preferida_id, nombre, apellido, telefono, dni, ciudad, total_pedidos, ruc, nombre_negocio) FROM stdin;
2	2	José	Mamani	987111222	45678912	Arequipa	6	10456789122	Boutique Misti
3	1	Karla	Vargas	987111223	45678913	Chiclayo	3	10456789133	Tendencias Norte
4	3	Diego	Fernández	987111224	45678914	Cusco	5	10456789144	Inka Style
5	4	Sofía	Castro	987111225	45678915	Huancayo	2	10456789155	Galería Centro
1	1	María	Quispe	987111221	45678911	Trujillo	4	10456789111	Modas Trujillo
\.


--
-- TOC entry 5116 (class 0 OID 24764)
-- Dependencies: 244
-- Data for Name: compra; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.compra (id_compra, usuario_id, caja_realizacion_id, cant_devueltas, total, fecha_compra, fecha_recepcion, cant_recibidas) FROM stdin;
2	1	2	0	720.00	2026-11-22 13:21:31.401415	2026-11-23 13:21:31.401415	20
3	4	3	0	380.00	2026-11-25 13:21:31.401415	2026-11-26 13:21:31.401415	10
4	1	4	0	195.00	2026-11-27 13:21:31.401415	2026-11-28 13:21:31.401415	30
5	2	5	0	475.00	2026-11-30 13:21:31.401415	2026-12-01 13:21:31.401415	5
1	1	1	0	850.00	2026-11-20 14:09:20.268248	2026-11-21 14:09:20.268248	20
\.


--
-- TOC entry 5110 (class 0 OID 24701)
-- Dependencies: 238
-- Data for Name: detalle_caja; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.detalle_caja (caja_realizacion_id, tipo_dinero_id, cantidad, subtotal) FROM stdin;
1	1	1	100.00
1	2	2	100.00
1	3	2	40.00
2	1	1	100.00
2	2	2	100.00
\.


--
-- TOC entry 5124 (class 0 OID 24890)
-- Dependencies: 252
-- Data for Name: detalle_devolucion; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.detalle_devolucion (id_devolucion, id_cambio_mercaderia, producto_devuelto_id, producto_nuevo_id, cantidad_devuelta, precio_unit_devuelto, cantidad_nueva, precio_unit_nuevo) FROM stdin;
1	1	1	2	1	35.00	1	48.00
2	2	2	2	1	48.00	1	48.00
3	3	3	5	1	55.00	1	75.00
4	4	4	1	1	28.00	1	35.00
5	5	5	5	1	75.00	1	75.00
\.


--
-- TOC entry 5118 (class 0 OID 24805)
-- Dependencies: 246
-- Data for Name: detalle_venta; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.detalle_venta (producto_id, venta_id, sub_total, cantidad_piezas) FROM stdin;
1	1	140.00	4
2	2	144.00	3
3	3	165.00	3
4	4	84.00	3
5	5	150.00	2
\.


--
-- TOC entry 5104 (class 0 OID 24646)
-- Dependencies: 232
-- Data for Name: insumos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.insumos (id_insumo, nombre, color, unidad_medida, stock_actual, precio_por_unidad) FROM stdin;
1	Tela Jersey Algodón Pima 30/1	Negro	Kilos	30.00	42.50
2	Tela Jersey Algodón 20/1	Blanco	Kilos	60.00	36.00
3	Tela Rib Acanalado 2x1	Beige	Kilos	25.00	38.00
4	Cono de Hilo Poliéster 40/2	Negro	Conos	120.00	6.50
5	Etiqueta Marca DNaida Bordada	Blanco/Negro	Millares	10.00	95.00
\.


--
-- TOC entry 5122 (class 0 OID 24866)
-- Dependencies: 250
-- Data for Name: insumos_has_proveedor; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.insumos_has_proveedor (insumos_id, proveedor_id, compra_id, sub_total, cant_por_insumo) FROM stdin;
1	1	1	850.00	20.00
2	1	2	720.00	20.00
3	2	3	380.00	10.00
4	3	4	195.00	30.00
5	4	5	475.00	5.00
\.


--
-- TOC entry 5117 (class 0 OID 24783)
-- Dependencies: 245
-- Data for Name: insumos_por_lote; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.insumos_por_lote (insumos_id, lote_id, cant_por_insumo, cant_piezas_esperadas, fecha_pedido, taller_id) FROM stdin;
1	LOT-2026-01	22.50	100	2026-11-17 13:19:52.923563	1
2	LOT-2026-02	20.00	80	2026-11-20 13:19:52.923563	2
1	LOT-2026-03	15.00	60	2026-11-23 13:19:52.923563	1
3	LOT-2026-04	12.00	90	2026-11-25 13:19:52.923563	4
4	LOT-2026-05	10.00	50	2026-11-29 13:19:52.923563	5
\.


--
-- TOC entry 5105 (class 0 OID 24655)
-- Dependencies: 233
-- Data for Name: lote; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lote (id_lote, fecha_recepcion, estado, cant_piezas_pedidas, cant_piezas_recibidas, cant_piezas_devueltas, producto_id, taller_id) FROM stdin;
LOT-2026-01	2026-11-22 13:18:28.091801	COMPLETADO	100	100	0	1	1
LOT-2026-02	2026-11-24 13:18:28.091801	COMPLETADO	80	78	2	2	2
LOT-2026-03	2026-11-27 13:18:28.091801	COMPLETADO	60	60	0	3	1
LOT-2026-04	2026-11-29 13:18:28.091801	COMPLETADO	90	90	0	4	4
LOT-2026-05	2026-12-01 13:18:28.091801	EN_PROCESO	50	0	0	5	5
\.


--
-- TOC entry 5121 (class 0 OID 24843)
-- Dependencies: 249
-- Data for Name: pedido_provincia; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pedido_provincia (venta_id, fecha_embarque, fecha_llegada, foto_embarque, foto_ticket, estado_envio, agencia_transporte_id, cliente_id) FROM stdin;
1	2026-11-29 14:11:59.683924	2026-12-01 14:11:59.683924	\N	\N	ENTREGADO	1	1
2	2026-11-30 14:11:59.683924	2026-12-02 14:11:59.683924	\N	\N	ENTREGADO	2	2
3	2026-12-01 14:11:59.683924	\N	\N	\N	EMBARCADO	1	3
4	\N	\N	\N	\N	PREPARACION	3	4
5	\N	\N	\N	\N	PREPARACION	4	5
\.


--
-- TOC entry 5094 (class 0 OID 24595)
-- Dependencies: 222
-- Data for Name: producto; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.producto (id_producto, codigo, nombre, precio_venta, talla, color, genero, tipo, stock_actual, stock_minimo) FROM stdin;
1	POL-001	Polo Básico Algodón Pima	35.00	M	Negro	Unisex	Polo	45	10
2	POL-002	Polo Oversize Estampado Urbano	48.00	L	Blanco	Unisex	Polo	30	8
3	POL-003	Polo Cuello Camisero Piqué	55.00	M	Azul Marino	Hombre	Polo	22	6
4	TOP-004	Top Crop Rib Acanalado	28.00	S	Beige	Mujer	Top	40	10
5	POL-005	Polera Franela Reactiva	75.00	L	Plomo	Unisex	Polera	18	5
\.


--
-- TOC entry 5102 (class 0 OID 24636)
-- Dependencies: 230
-- Data for Name: proveedor; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proveedor (id_proveedor, nombre, apellido, ruc, telefono, material) FROM stdin;
1	Carlos	Mendoza	20601234567	912345678	Tela Jersey Algodón 30/1
2	María	Huamán	20601234562	912345672	Tela Franela Reactiva y Rib
3	Roberto	Gutiérrez	20601234563	912345673	Hilos de Remalle y Costura
4	Patricia	Salazar	20601234564	912345674	Etiquetas Tejidas y Hangtags
5	Fernando	Chávez	20601234565	912345675	Bolsas Biodegradables y Empaques
\.


--
-- TOC entry 5096 (class 0 OID 24607)
-- Dependencies: 224
-- Data for Name: taller; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.taller (id_taller, nombre_encargado, horario, telefono) FROM stdin;
1	Taller Confecciones El Sol - Sr. Manuel	Lun-Sab 8:00-18:00	911222331
2	Textiles Gamarra Sur - Sra. Rosa	Lun-Sab 8:30-19:00	911222332
3	Bordados y Estampados Lima - Sr. Pedro	Lun-Vie 9:00-18:00	911222333
4	Taller Acabados Finos - Sra. Elena	Lun-Sab 8:00-17:00	911222334
5	Confecciones Rápidas La Victoria - Sr. Luis	Lun-Sab 8:00-18:30	911222335
\.


--
-- TOC entry 5098 (class 0 OID 24617)
-- Dependencies: 226
-- Data for Name: tipo_dinero; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tipo_dinero (id_tipo_dinero, tipo, valor) FROM stdin;
1	Billete	100.00
2	Billete	50.00
3	Billete	20.00
4	Billete	10.00
5	Moneda	5.00
\.


--
-- TOC entry 5092 (class 0 OID 24578)
-- Dependencies: 220
-- Data for Name: usuario; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuario (id_usuario, rol, nombre, apellido, correo, telefono, password_hash) FROM stdin;
1	ADMINISTRADOR	Bianca	Valeria	bianca@dnaida.pe	987654321	hash_admin_123
2	ADMINISTRADOR	Angie	CV	angie@dnaida.pe	987654322	hash_admin_456
3	VENDEDOR	Lucía	Rojas	lucia.ventas@dnaida.pe	987654323	hash_vend_789
4	ALMACENERO	Jorge	Paredes	jorge.almacen@dnaida.pe	987654324	hash_alm_101
5	VENDEDOR	Valeria	Soto	valeria.tienda@dnaida.pe	987654325	hash_vend_202
\.


--
-- TOC entry 5112 (class 0 OID 24719)
-- Dependencies: 240
-- Data for Name: venta; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.venta (id_venta, fecha_venta, total, metodo_pago, usuario_id, caja_realizacion_id) FROM stdin;
1	2026-11-28 14:10:17.021622	140.00	Efectivo	3	1
2	2026-11-29 14:10:17.021622	144.00	Yape	3	2
3	2026-11-30 14:10:17.021622	165.00	Efectivo	5	3
4	2026-12-01 14:10:17.021622	84.00	Efectivo	3	4
5	2026-12-02 14:10:17.021622	150.00	Yape	3	5
\.


--
-- TOC entry 5144 (class 0 OID 0)
-- Dependencies: 227
-- Name: agencia_transporte_id_agencia_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.agencia_transporte_id_agencia_seq', 5, true);


--
-- TOC entry 5145 (class 0 OID 0)
-- Dependencies: 241
-- Name: ajuste_inventario_id_ajuste_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ajuste_inventario_id_ajuste_seq', 5, true);


--
-- TOC entry 5146 (class 0 OID 0)
-- Dependencies: 234
-- Name: caja_realizacion_id_caja_realizacion_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.caja_realizacion_id_caja_realizacion_seq', 5, true);


--
-- TOC entry 5147 (class 0 OID 0)
-- Dependencies: 247
-- Name: cambio_mercaderia_id_cambio_mercaderia_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cambio_mercaderia_id_cambio_mercaderia_seq', 5, true);


--
-- TOC entry 5148 (class 0 OID 0)
-- Dependencies: 236
-- Name: cliente_id_cliente_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cliente_id_cliente_seq', 5, true);


--
-- TOC entry 5149 (class 0 OID 0)
-- Dependencies: 243
-- Name: compra_id_compra_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.compra_id_compra_seq', 5, true);


--
-- TOC entry 5150 (class 0 OID 0)
-- Dependencies: 251
-- Name: detalle_devolucion_id_devolucion_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.detalle_devolucion_id_devolucion_seq', 5, true);


--
-- TOC entry 5151 (class 0 OID 0)
-- Dependencies: 231
-- Name: insumos_id_insumo_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.insumos_id_insumo_seq', 5, true);


--
-- TOC entry 5152 (class 0 OID 0)
-- Dependencies: 221
-- Name: producto_id_producto_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.producto_id_producto_seq', 6, true);


--
-- TOC entry 5153 (class 0 OID 0)
-- Dependencies: 229
-- Name: proveedor_id_proveedor_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.proveedor_id_proveedor_seq', 5, true);


--
-- TOC entry 5154 (class 0 OID 0)
-- Dependencies: 223
-- Name: taller_id_taller_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.taller_id_taller_seq', 5, true);


--
-- TOC entry 5155 (class 0 OID 0)
-- Dependencies: 225
-- Name: tipo_dinero_id_tipo_dinero_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tipo_dinero_id_tipo_dinero_seq', 5, true);


--
-- TOC entry 5156 (class 0 OID 0)
-- Dependencies: 219
-- Name: usuario_id_usuario_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.usuario_id_usuario_seq', 5, true);


--
-- TOC entry 5157 (class 0 OID 0)
-- Dependencies: 239
-- Name: venta_id_venta_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.venta_id_venta_seq', 5, true);


--
-- TOC entry 4873 (class 2606 OID 24633)
-- Name: agencia_transporte agencia_transporte_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.agencia_transporte
    ADD CONSTRAINT agencia_transporte_pkey PRIMARY KEY (id_agencia);


--
-- TOC entry 4896 (class 2606 OID 24746)
-- Name: ajuste_inventario ajuste_inventario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ajuste_inventario
    ADD CONSTRAINT ajuste_inventario_pkey PRIMARY KEY (id_ajuste);


--
-- TOC entry 4885 (class 2606 OID 24679)
-- Name: caja_realizacion caja_realizacion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.caja_realizacion
    ADD CONSTRAINT caja_realizacion_pkey PRIMARY KEY (id_caja_realizacion);


--
-- TOC entry 4906 (class 2606 OID 24831)
-- Name: cambio_mercaderia cambio_mercaderia_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cambio_mercaderia
    ADD CONSTRAINT cambio_mercaderia_pkey PRIMARY KEY (id_cambio_mercaderia);


--
-- TOC entry 4888 (class 2606 OID 24694)
-- Name: cliente cliente_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT cliente_pkey PRIMARY KEY (id_cliente);


--
-- TOC entry 4899 (class 2606 OID 24771)
-- Name: compra compra_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compra
    ADD CONSTRAINT compra_pkey PRIMARY KEY (id_compra);


--
-- TOC entry 4891 (class 2606 OID 24707)
-- Name: detalle_caja detalle_caja_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_caja
    ADD CONSTRAINT detalle_caja_pkey PRIMARY KEY (caja_realizacion_id, tipo_dinero_id);


--
-- TOC entry 4913 (class 2606 OID 24896)
-- Name: detalle_devolucion detalle_devolucion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_devolucion
    ADD CONSTRAINT detalle_devolucion_pkey PRIMARY KEY (id_devolucion);


--
-- TOC entry 4904 (class 2606 OID 24813)
-- Name: detalle_venta detalle_venta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_venta
    ADD CONSTRAINT detalle_venta_pkey PRIMARY KEY (producto_id, venta_id);


--
-- TOC entry 4911 (class 2606 OID 24873)
-- Name: insumos_has_proveedor insumos_has_proveedor_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.insumos_has_proveedor
    ADD CONSTRAINT insumos_has_proveedor_pkey PRIMARY KEY (insumos_id, proveedor_id, compra_id);


--
-- TOC entry 4879 (class 2606 OID 24653)
-- Name: insumos insumos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.insumos
    ADD CONSTRAINT insumos_pkey PRIMARY KEY (id_insumo);


--
-- TOC entry 4902 (class 2606 OID 24789)
-- Name: insumos_por_lote insumos_por_lote_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.insumos_por_lote
    ADD CONSTRAINT insumos_por_lote_pkey PRIMARY KEY (insumos_id, lote_id);


--
-- TOC entry 4883 (class 2606 OID 24660)
-- Name: lote lote_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lote
    ADD CONSTRAINT lote_pkey PRIMARY KEY (id_lote);


--
-- TOC entry 4909 (class 2606 OID 24850)
-- Name: pedido_provincia pedido_provincia_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido_provincia
    ADD CONSTRAINT pedido_provincia_pkey PRIMARY KEY (venta_id);


--
-- TOC entry 4865 (class 2606 OID 24603)
-- Name: producto producto_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto
    ADD CONSTRAINT producto_pkey PRIMARY KEY (id_producto);


--
-- TOC entry 4877 (class 2606 OID 24643)
-- Name: proveedor proveedor_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proveedor
    ADD CONSTRAINT proveedor_pkey PRIMARY KEY (id_proveedor);


--
-- TOC entry 4868 (class 2606 OID 24614)
-- Name: taller taller_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.taller
    ADD CONSTRAINT taller_pkey PRIMARY KEY (id_taller);


--
-- TOC entry 4871 (class 2606 OID 24623)
-- Name: tipo_dinero tipo_dinero_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tipo_dinero
    ADD CONSTRAINT tipo_dinero_pkey PRIMARY KEY (id_tipo_dinero);


--
-- TOC entry 4861 (class 2606 OID 24591)
-- Name: usuario usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_pkey PRIMARY KEY (id_usuario);


--
-- TOC entry 4894 (class 2606 OID 24726)
-- Name: venta venta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta
    ADD CONSTRAINT venta_pkey PRIMARY KEY (id_venta);


--
-- TOC entry 4874 (class 1259 OID 24634)
-- Name: ix_agencia_transporte_id_agencia; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_agencia_transporte_id_agencia ON public.agencia_transporte USING btree (id_agencia);


--
-- TOC entry 4897 (class 1259 OID 24762)
-- Name: ix_ajuste_inventario_id_ajuste; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_ajuste_inventario_id_ajuste ON public.ajuste_inventario USING btree (id_ajuste);


--
-- TOC entry 4886 (class 1259 OID 24685)
-- Name: ix_caja_realizacion_id_caja_realizacion; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_caja_realizacion_id_caja_realizacion ON public.caja_realizacion USING btree (id_caja_realizacion);


--
-- TOC entry 4907 (class 1259 OID 24842)
-- Name: ix_cambio_mercaderia_id_cambio_mercaderia; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cambio_mercaderia_id_cambio_mercaderia ON public.cambio_mercaderia USING btree (id_cambio_mercaderia);


--
-- TOC entry 4889 (class 1259 OID 24700)
-- Name: ix_cliente_id_cliente; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cliente_id_cliente ON public.cliente USING btree (id_cliente);


--
-- TOC entry 4900 (class 1259 OID 24782)
-- Name: ix_compra_id_compra; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_compra_id_compra ON public.compra USING btree (id_compra);


--
-- TOC entry 4914 (class 1259 OID 24912)
-- Name: ix_detalle_devolucion_id_devolucion; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_detalle_devolucion_id_devolucion ON public.detalle_devolucion USING btree (id_devolucion);


--
-- TOC entry 4880 (class 1259 OID 24654)
-- Name: ix_insumos_id_insumo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_insumos_id_insumo ON public.insumos USING btree (id_insumo);


--
-- TOC entry 4881 (class 1259 OID 24671)
-- Name: ix_lote_id_lote; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lote_id_lote ON public.lote USING btree (id_lote);


--
-- TOC entry 4862 (class 1259 OID 24604)
-- Name: ix_producto_codigo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_producto_codigo ON public.producto USING btree (codigo);


--
-- TOC entry 4863 (class 1259 OID 24605)
-- Name: ix_producto_id_producto; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_producto_id_producto ON public.producto USING btree (id_producto);


--
-- TOC entry 4875 (class 1259 OID 24644)
-- Name: ix_proveedor_id_proveedor; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proveedor_id_proveedor ON public.proveedor USING btree (id_proveedor);


--
-- TOC entry 4866 (class 1259 OID 24615)
-- Name: ix_taller_id_taller; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_taller_id_taller ON public.taller USING btree (id_taller);


--
-- TOC entry 4869 (class 1259 OID 24624)
-- Name: ix_tipo_dinero_id_tipo_dinero; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tipo_dinero_id_tipo_dinero ON public.tipo_dinero USING btree (id_tipo_dinero);


--
-- TOC entry 4858 (class 1259 OID 24592)
-- Name: ix_usuario_correo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_usuario_correo ON public.usuario USING btree (correo);


--
-- TOC entry 4859 (class 1259 OID 24593)
-- Name: ix_usuario_id_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_usuario_id_usuario ON public.usuario USING btree (id_usuario);


--
-- TOC entry 4892 (class 1259 OID 24737)
-- Name: ix_venta_id_venta; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_venta_id_venta ON public.venta USING btree (id_venta);


--
-- TOC entry 4923 (class 2606 OID 24752)
-- Name: ajuste_inventario ajuste_inventario_caja_realizacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ajuste_inventario
    ADD CONSTRAINT ajuste_inventario_caja_realizacion_id_fkey FOREIGN KEY (caja_realizacion_id) REFERENCES public.caja_realizacion(id_caja_realizacion);


--
-- TOC entry 4924 (class 2606 OID 24747)
-- Name: ajuste_inventario ajuste_inventario_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ajuste_inventario
    ADD CONSTRAINT ajuste_inventario_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.producto(id_producto);


--
-- TOC entry 4925 (class 2606 OID 24757)
-- Name: ajuste_inventario ajuste_inventario_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ajuste_inventario
    ADD CONSTRAINT ajuste_inventario_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 4917 (class 2606 OID 24680)
-- Name: caja_realizacion caja_realizacion_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.caja_realizacion
    ADD CONSTRAINT caja_realizacion_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 4933 (class 2606 OID 24837)
-- Name: cambio_mercaderia cambio_mercaderia_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cambio_mercaderia
    ADD CONSTRAINT cambio_mercaderia_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 4934 (class 2606 OID 24832)
-- Name: cambio_mercaderia cambio_mercaderia_venta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cambio_mercaderia
    ADD CONSTRAINT cambio_mercaderia_venta_id_fkey FOREIGN KEY (venta_id) REFERENCES public.venta(id_venta);


--
-- TOC entry 4918 (class 2606 OID 24695)
-- Name: cliente cliente_agencia_preferida_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT cliente_agencia_preferida_id_fkey FOREIGN KEY (agencia_preferida_id) REFERENCES public.agencia_transporte(id_agencia);


--
-- TOC entry 4926 (class 2606 OID 24777)
-- Name: compra compra_caja_realizacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compra
    ADD CONSTRAINT compra_caja_realizacion_id_fkey FOREIGN KEY (caja_realizacion_id) REFERENCES public.caja_realizacion(id_caja_realizacion);


--
-- TOC entry 4927 (class 2606 OID 24772)
-- Name: compra compra_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.compra
    ADD CONSTRAINT compra_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuario(id_usuario);


--
-- TOC entry 4919 (class 2606 OID 24708)
-- Name: detalle_caja detalle_caja_caja_realizacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_caja
    ADD CONSTRAINT detalle_caja_caja_realizacion_id_fkey FOREIGN KEY (caja_realizacion_id) REFERENCES public.caja_realizacion(id_caja_realizacion);


--
-- TOC entry 4920 (class 2606 OID 24713)
-- Name: detalle_caja detalle_caja_tipo_dinero_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_caja
    ADD CONSTRAINT detalle_caja_tipo_dinero_id_fkey FOREIGN KEY (tipo_dinero_id) REFERENCES public.tipo_dinero(id_tipo_dinero);


--
-- TOC entry 4941 (class 2606 OID 24897)
-- Name: detalle_devolucion detalle_devolucion_id_cambio_mercaderia_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_devolucion
    ADD CONSTRAINT detalle_devolucion_id_cambio_mercaderia_fkey FOREIGN KEY (id_cambio_mercaderia) REFERENCES public.cambio_mercaderia(id_cambio_mercaderia);


--
-- TOC entry 4942 (class 2606 OID 24902)
-- Name: detalle_devolucion detalle_devolucion_producto_devuelto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_devolucion
    ADD CONSTRAINT detalle_devolucion_producto_devuelto_id_fkey FOREIGN KEY (producto_devuelto_id) REFERENCES public.producto(id_producto);


--
-- TOC entry 4943 (class 2606 OID 24907)
-- Name: detalle_devolucion detalle_devolucion_producto_nuevo_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_devolucion
    ADD CONSTRAINT detalle_devolucion_producto_nuevo_id_fkey FOREIGN KEY (producto_nuevo_id) REFERENCES public.producto(id_producto);


--
-- TOC entry 4931 (class 2606 OID 24814)
-- Name: detalle_venta detalle_venta_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_venta
    ADD CONSTRAINT detalle_venta_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.producto(id_producto);


--
-- TOC entry 4932 (class 2606 OID 24819)
-- Name: detalle_venta detalle_venta_venta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.detalle_venta
    ADD CONSTRAINT detalle_venta_venta_id_fkey FOREIGN KEY (venta_id) REFERENCES public.venta(id_venta);


--
-- TOC entry 4938 (class 2606 OID 24884)
-- Name: insumos_has_proveedor insumos_has_proveedor_compra_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.insumos_has_proveedor
    ADD CONSTRAINT insumos_has_proveedor_compra_id_fkey FOREIGN KEY (compra_id) REFERENCES public.compra(id_compra);


--
-- TOC entry 4939 (class 2606 OID 24874)
-- Name: insumos_has_proveedor insumos_has_proveedor_insumos_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.insumos_has_proveedor
    ADD CONSTRAINT insumos_has_proveedor_insumos_id_fkey FOREIGN KEY (insumos_id) REFERENCES public.insumos(id_insumo);


--
-- TOC entry 4940 (class 2606 OID 24879)
-- Name: insumos_has_proveedor insumos_has_proveedor_proveedor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.insumos_has_proveedor
    ADD CONSTRAINT insumos_has_proveedor_proveedor_id_fkey FOREIGN KEY (proveedor_id) REFERENCES public.proveedor(id_proveedor);


--
-- TOC entry 4928 (class 2606 OID 24790)
-- Name: insumos_por_lote insumos_por_lote_insumos_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.insumos_por_lote
    ADD CONSTRAINT insumos_por_lote_insumos_id_fkey FOREIGN KEY (insumos_id) REFERENCES public.insumos(id_insumo);


--
-- TOC entry 4929 (class 2606 OID 24795)
-- Name: insumos_por_lote insumos_por_lote_lote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.insumos_por_lote
    ADD CONSTRAINT insumos_por_lote_lote_id_fkey FOREIGN KEY (lote_id) REFERENCES public.lote(id_lote);


--
-- TOC entry 4930 (class 2606 OID 24800)
-- Name: insumos_por_lote insumos_por_lote_taller_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.insumos_por_lote
    ADD CONSTRAINT insumos_por_lote_taller_id_fkey FOREIGN KEY (taller_id) REFERENCES public.taller(id_taller);


--
-- TOC entry 4915 (class 2606 OID 24661)
-- Name: lote lote_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lote
    ADD CONSTRAINT lote_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.producto(id_producto);


--
-- TOC entry 4916 (class 2606 OID 24666)
-- Name: lote lote_taller_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lote
    ADD CONSTRAINT lote_taller_id_fkey FOREIGN KEY (taller_id) REFERENCES public.taller(id_taller);


--
-- TOC entry 4935 (class 2606 OID 24856)
-- Name: pedido_provincia pedido_provincia_agencia_transporte_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido_provincia
    ADD CONSTRAINT pedido_provincia_agencia_transporte_id_fkey FOREIGN KEY (agencia_transporte_id) REFERENCES public.agencia_transporte(id_agencia);


--
-- TOC entry 4936 (class 2606 OID 24861)
-- Name: pedido_provincia pedido_provincia_cliente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido_provincia
    ADD CONSTRAINT pedido_provincia_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES public.cliente(id_cliente);


--
-- TOC entry 4937 (class 2606 OID 24851)
-- Name: pedido_provincia pedido_provincia_venta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedido_provincia
    ADD CONSTRAINT pedido_provincia_venta_id_fkey FOREIGN KEY (venta_id) REFERENCES public.venta(id_venta);


--
-- TOC entry 4921 (class 2606 OID 24732)
-- Name: venta venta_caja_realizacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta
    ADD CONSTRAINT venta_caja_realizacion_id_fkey FOREIGN KEY (caja_realizacion_id) REFERENCES public.caja_realizacion(id_caja_realizacion);


--
-- TOC entry 4922 (class 2606 OID 24727)
-- Name: venta venta_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta
    ADD CONSTRAINT venta_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuario(id_usuario);


-- Completed on 2026-12-03 02:01:24

--
-- PostgreSQL database dump complete
--

\unrestrict zae04hbTnf6e80DgnD6cgHeFZYI9m89QItMCwiFS58oQg2BfUZ7XmfAn2jQ96BI

