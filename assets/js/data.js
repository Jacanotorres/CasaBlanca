// Todo el contenido editable del sitio está en este archivo.

const SITE = {
  nombre: 'Casablanca Store',
  lema: 'La casa de todos',
  ciudad: 'Buenaventura, Valle del Cauca',
  instagram: 'https://www.instagram.com/licorescasablanca/',
  instagramUsuario: '@licorescasablanca'
};

// Sedes y sucursales. Para agregar otra, copiar un bloque.
// telefono, horario y mapa vacíos no se muestran.
// POR CONFIRMAR con el cliente: que ambas sean del mismo negocio, nombres, teléfonos y horarios.
const SEDES = [
  {
    id: 'centro',
    nombre: 'Sede Centro',
    tipo: 'Licorera',
    direccion: 'Calle 1 # 3-03, Hotel Torremar',
    telefono: '318 249 4414',        // WhatsApp dado por el cliente (se asumió que es el de esta sede)
    whatsapp: '573182494414',
    horario: '',
    mapa: 'Licores Casa Blanca, Calle 1 # 3-03, Buenaventura',
    facebook: ''
  },
  {
    id: 'el-jorge',
    nombre: 'Sede El Jorge',
    tipo: 'Distribuidora',
    direccion: 'Calle 3 # 18-42',
    telefono: '315 568 0185',        // WhatsApp dado por el cliente (coincide con su Facebook)
    whatsapp: '573155680185',
    horario: '',
    mapa: '',                        // vacío: Google no ubica bien esta dirección; pedir el punto exacto
    facebook: 'https://www.facebook.com/p/Casa-Blanca-Distribuidora-100063699272287/'
  }
];

const CATEGORIAS = [
  { id: 'aguardiente', nombre: 'Aguardiente' },
  { id: 'ron',         nombre: 'Ron' },
  { id: 'whisky',      nombre: 'Whisky' },
  { id: 'tequila',     nombre: 'Tequila' },
  { id: 'vodka',       nombre: 'Vodka' },
  { id: 'ginebra',     nombre: 'Ginebra' },
  { id: 'vino',        nombre: 'Vinos y espumosos' },
  { id: 'cerveza',     nombre: 'Cervezas' }
];

// Catálogo de referencia: ajustar con el inventario real.
// foto: ruta opcional (ej. 'assets/img/productos/old-parr.jpg'); sin foto se dibuja la botella.
// Las fotos actuales son provisionales (olimpica.com y jumbocolombia.com):
// reemplazarlas por fotos propias u oficiales antes de publicar.
// precio / precioOferta en pesos; destacado: aparece en la portada.
// OJO: estos precios son de ejemplo. Los reales los cargan los empleados desde panel.html.
const PRODUCTOS = [
  { id: 'blanco-valle', precio: 47500,   cat: 'aguardiente', nombre: 'Aguardiente Blanco del Valle', detalle: 'Sin azúcar · 750 ml', destacado: true, foto: 'assets/img/productos/blanco-valle.jpg' },
  { id: 'antioqueno', precio: 52000, precioOferta: 47900,     cat: 'aguardiente', nombre: 'Aguardiente Antioqueño',       detalle: '750 ml', foto: 'assets/img/productos/antioqueno.jpg' },
  { id: 'nectar', precio: 54000,         cat: 'aguardiente', nombre: 'Aguardiente Néctar',           detalle: '750 ml', foto: 'assets/img/productos/nectar.jpg' },
  { id: 'viejo-caldas', precio: 52500,   cat: 'ron',         nombre: 'Ron Viejo de Caldas',          detalle: '750 ml', destacado: true, foto: 'assets/img/productos/viejo-caldas.jpg' },
  { id: 'medellin', precio: 52000,       cat: 'ron',         nombre: 'Ron Medellín 3 Años', detalle: '750 ml', foto: 'assets/img/productos/medellin.jpg' },
  { id: 'old-parr', precio: 139500,       cat: 'whisky',      nombre: 'Old Parr 12 años',             detalle: '750 ml', destacado: true, foto: 'assets/img/productos/old-parr.jpg' },
  { id: 'buchanans', precio: 159000,      cat: 'whisky',      nombre: "Buchanan's Deluxe 12 años",    detalle: '750 ml', destacado: true, foto: 'assets/img/productos/buchanans.jpg' },
  { id: 'jw-red', precio: 89000, precioOferta: 79900,         cat: 'whisky',      nombre: 'Johnnie Walker Red Label',     detalle: '700 ml', foto: 'assets/img/productos/jw-red.jpg' },
  { id: 'jose-cuervo', precio: 72000,    cat: 'tequila',     nombre: 'José Cuervo Especial',         detalle: '750 ml', foto: 'assets/img/productos/jose-cuervo.jpg' },
  { id: 'don-julio', precio: 295000,      cat: 'tequila',     nombre: 'Don Julio Reposado', detalle: '700 ml', destacado: true, foto: 'assets/img/productos/don-julio.jpg' },
  { id: 'absolut', precio: 89000,        cat: 'vodka',       nombre: 'Absolut Original',             detalle: '700 ml', foto: 'assets/img/productos/absolut.jpg' },
  { id: 'smirnoff', precio: 46000,       cat: 'vodka',       nombre: 'Smirnoff Red', detalle: '700 ml', foto: 'assets/img/productos/smirnoff.jpg' },
  { id: 'tanqueray', precio: 115000,      cat: 'ginebra',     nombre: 'Tanqueray London Dry',         detalle: '700 ml', destacado: true, foto: 'assets/img/productos/tanqueray.jpg' },
  { id: 'beefeater', precio: 88000,      cat: 'ginebra',     nombre: 'Beefeater London Dry',         detalle: '700 ml', foto: 'assets/img/productos/beefeater.jpg' },
  { id: 'casillero', precio: 46000,      cat: 'vino',        nombre: 'Casillero del Diablo Cabernet', detalle: '750 ml', foto: 'assets/img/productos/casillero.jpg' },
  { id: 'gato-negro', precio: 29000,     cat: 'vino',        nombre: 'Gato Negro Merlot',            detalle: '750 ml', foto: 'assets/img/productos/gato-negro.jpg' },
  { id: 'jp-chenet', precio: 56000,      cat: 'vino',        nombre: 'JP Chenet Ice Edition Rosado', detalle: '750 ml', destacado: true, foto: 'assets/img/productos/jp-chenet.jpg' },
  { id: 'club-colombia', precio: 24000,  cat: 'cerveza',     nombre: 'Club Colombia Dorada', detalle: 'Six pack · 330 ml', foto: 'assets/img/productos/club-colombia.jpg' },
  { id: 'poker', precio: 21600,          cat: 'cerveza',     nombre: 'Poker', detalle: 'Six pack en lata · 330 ml', foto: 'assets/img/productos/poker.jpg' },
  { id: 'corona', precio: 27000, precioOferta: 24500,         cat: 'cerveza',     nombre: 'Corona Extra', detalle: 'Six pack · 330 ml', destacado: true, foto: 'assets/img/productos/corona.jpg' }
];
