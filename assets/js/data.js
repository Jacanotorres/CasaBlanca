// Todo el contenido editable del sitio está en este archivo.

const SITE = {
  nombre: 'Casablanca Store',
  lema: 'La casa de todos',
  whatsapp: '573207203488',          // POR CONFIRMAR (Google Maps muestra 323 399 6269)
  telefonoVisible: '320 720 3488',
  direccion: 'Calle 1 # 3-03, Hotel Torremar, Centro',
  ciudad: 'Buenaventura, Valle del Cauca',
  instagram: 'https://www.instagram.com/licorescasablanca/',
  instagramUsuario: '@licorescasablanca',
  mapa: 'Licores Casa Blanca, Calle 1 # 3-03, Buenaventura',
  horario: ''                        // si se llena, aparece en contacto y en el pie
};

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
// precio: número en pesos (ej. 65000). Sin precio se muestra "Precio por WhatsApp".
// foto: ruta opcional (ej. 'assets/img/productos/old-parr.jpg'); sin foto se dibuja la botella.
const PRODUCTOS = [
  { id: 'blanco-valle',   cat: 'aguardiente', nombre: 'Aguardiente Blanco del Valle', detalle: '750 ml', destacado: true },
  { id: 'antioqueno',     cat: 'aguardiente', nombre: 'Aguardiente Antioqueño',       detalle: '750 ml' },
  { id: 'nectar',         cat: 'aguardiente', nombre: 'Aguardiente Néctar',           detalle: '750 ml' },
  { id: 'viejo-caldas',   cat: 'ron',         nombre: 'Ron Viejo de Caldas',          detalle: '750 ml', destacado: true },
  { id: 'medellin',       cat: 'ron',         nombre: 'Ron Medellín Añejo',           detalle: '750 ml' },
  { id: 'old-parr',       cat: 'whisky',      nombre: 'Old Parr 12 años',             detalle: '750 ml', destacado: true },
  { id: 'buchanans',      cat: 'whisky',      nombre: "Buchanan's Deluxe 12 años",    detalle: '750 ml', destacado: true },
  { id: 'jw-red',         cat: 'whisky',      nombre: 'Johnnie Walker Red Label',     detalle: '700 ml' },
  { id: 'jose-cuervo',    cat: 'tequila',     nombre: 'José Cuervo Especial',         detalle: '750 ml' },
  { id: 'don-julio',      cat: 'tequila',     nombre: 'Don Julio Reposado',           detalle: '750 ml', destacado: true },
  { id: 'absolut',        cat: 'vodka',       nombre: 'Absolut Original',             detalle: '700 ml' },
  { id: 'smirnoff',       cat: 'vodka',       nombre: 'Smirnoff No. 21',              detalle: '750 ml' },
  { id: 'tanqueray',      cat: 'ginebra',     nombre: 'Tanqueray London Dry',         detalle: '700 ml', destacado: true },
  { id: 'beefeater',      cat: 'ginebra',     nombre: 'Beefeater London Dry',         detalle: '700 ml' },
  { id: 'casillero',      cat: 'vino',        nombre: 'Casillero del Diablo Cabernet', detalle: '750 ml' },
  { id: 'gato-negro',     cat: 'vino',        nombre: 'Gato Negro Merlot',            detalle: '750 ml' },
  { id: 'jp-chenet',      cat: 'vino',        nombre: 'JP Chenet Ice Edition',        detalle: '750 ml', destacado: true },
  { id: 'club-colombia',  cat: 'cerveza',     nombre: 'Club Colombia Dorada',         detalle: 'Six pack' },
  { id: 'poker',          cat: 'cerveza',     nombre: 'Poker',                        detalle: 'Six pack' },
  { id: 'corona',         cat: 'cerveza',     nombre: 'Corona Extra',                 detalle: 'Six pack', destacado: true }
];
