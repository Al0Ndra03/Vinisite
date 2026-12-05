const INITIAL_VINYLS = [
  {
    id: "v-01",
    title: "Sol de Medianoche",
    artist: "Los Astros del Sur",
    genre: "Funk Retro",
    format: "LP",
    year: 1978,
    price: 540,
    stock: 5,
    color: "#FF5A1F",
    featured: true,
    notes: "Prensado clásico de 180g con portada desplegable y sonido cálido."
  },
  {
    id: "v-02",
    title: "Neón en el Boulevard",
    artist: "Clara & El Sintetizador",
    genre: "Synth Pop",
    format: "Edición Especial",
    year: 1984,
    price: 690,
    stock: 3,
    color: "#FFB703",
    featured: true,
    notes: "Vinilo color ámbar translúcido con tema extra inédito en lado B."
  },
  {
    id: "v-03",
    title: "Brisa de Puerto",
    artist: "Trío Mariposa",
    genre: "Jazz Latino",
    format: "LP",
    year: 1973,
    price: 490,
    stock: 7,
    color: "#188FA7",
    featured: true,
    notes: "Grabación en vivo con percusiones y vientos de gran dinámica."
  },
  {
    id: "v-04",
    title: "Cintas de Garage",
    artist: "Cuarto Oscuro",
    genre: "Rock Alternativo",
    format: "EP",
    year: 1996,
    price: 380,
    stock: 6,
    color: "#FF70A6",
    featured: false,
    notes: "Edición corta de 45 RPM ideal para pistas de baile y sesiones."
  },
  {
    id: "v-05",
    title: "Café y Tornamesa",
    artist: "Orquesta Café Central",
    genre: "Jazz Latino",
    format: "LP",
    year: 1981,
    price: 510,
    stock: 4,
    color: "#FFB703",
    featured: false,
    notes: "Clásico de colección con arreglos de piano y contrabajo."
  },
  {
    id: "v-06",
    title: "Frecuencia 1989",
    artist: "Marea Alta",
    genre: "Synth Pop",
    format: "EP",
    year: 1989,
    price: 360,
    stock: 8,
    color: "#FF5A1F",
    featured: false,
    notes: "Sonido ochentero limpio con remasterización analógica."
  }
];

const INITIAL_ORDERS = [
  {
    id: "APT-101",
    vinylId: "v-01",
    vinylTitle: "Sol de Medianoche",
    artist: "Los Astros del Sur",
    buyerName: "Diego Morales",
    buyerContact: "diego.m@ejemplo.com",
    quantity: 1,
    pickupMode: "Recoger en puesto",
    total: 540,
    status: "Apartado confirmado"
  }
];