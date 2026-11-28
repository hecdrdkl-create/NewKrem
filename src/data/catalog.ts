// ==========================================================================
// KREM · ESSENTÍA — CATÁLOGO DE FRAGANCIAS Y MARCAS (HONDURAS)
// 8 Marcas · 24 Perfumes · 4 Categorías · Precios en Lempiras (L)
// Listo para ampliar añadiendo objetos a BRANDS y PERFUMES.
// ==========================================================================

export type CategoryId = "disenador" | "arabe" | "nicho" | "celebridad";
export type GenderId = "el" | "ella" | "unisex";
export type PresentationId = "50ml" | "100ml";

export interface PresentationOption {
  id: PresentationId;
  label: string;
  ml: string;
  price: number; // En Lempiras (L)
  subtitle: string;
}

export interface Brand {
  id: string;
  name: string;
  category: CategoryId;
  origin: string;
  editorialNote: string;
}

export interface Accord {
  name: string;
  level: number; // 0 a 100
  color: string;
}

export interface Perfume {
  id: string;
  code: string;
  name: string;
  inspirationRef: string;
  brandId: string;
  brandName: string;
  category: CategoryId;
  gender: GenderId;
  tagline: string;
  description: string;
  christmasScene: string;
  pyramid: {
    top: string[];
    heart: string[];
    base: string[];
  };
  accords: Accord[];
  elixir: {
    primary: string;
    secondary: string;
    glow: string;
  };
  bestSellerRank?: number;
  stickyFeatureOrder?: number;
  // Etiquetas semánticas para El Oráculo por reglas
  climates: Array<"calor" | "frio" | "templado" | "todo">;
  occasions: Array<"dia" | "noche" | "oficina" | "cita" | "gala" | "diario">;
  sensations: string[];
  intensity: "sutil" | "moderada" | "intensa";
}

export const BOUTIQUE_CONFIG = {
  country: "Honduras",
  currencySymbol: "L",
  cities: [
    "Tegucigalpa",
    "San Pedro Sula",
    "La Ceiba",
    "Choloma",
    "Comayagua",
    "Choluteca",
    "Puerto Cortés",
    "Roatán",
    "Santa Rosa de Copán",
    "Juticalpa",
    "Otra ciudad",
  ],
};

export const PRESENTATIONS: PresentationOption[] = [
  {
    id: "50ml",
    label: "50 ml",
    ml: "50 ml",
    price: 250,
    subtitle: "Formato Clásico · Uso cotidiano y viaje",
  },
  {
    id: "100ml",
    label: "100 ml",
    ml: "100 ml",
    price: 350,
    subtitle: "Gran Formato · Frasco de tocador",
  },
];

export const CATEGORIES: Array<{
  id: CategoryId;
  label: string;
  roman: string;
  subtitle: string;
  capStyle: string;
}> = [
  {
    id: "disenador",
    label: "Diseñador",
    roman: "I",
    subtitle: "Clásicos de alta costura europea con elegancia atemporal.",
    capStyle: "Tapa octogonal tallada en cristal esmeralda",
  },
  {
    id: "arabe",
    label: "Árabe",
    roman: "II",
    subtitle:
      "Opulencia oriental, resinas cálidas, especias y estela magnética.",
    capStyle: "Cúpula califal coronada en oro bruñido",
  },
  {
    id: "nicho",
    label: "Nicho",
    roman: "III",
    subtitle:
      "Perfumería de autor sin concesiones: acordes raros y memorables.",
    capStyle: "Esfera monolítica de latón de atelier",
  },
  {
    id: "celebridad",
    label: "Celebridad",
    roman: "IV",
    subtitle: "Íconos pop contemporáneos: nubes dulces, almizcles y carisma.",
    capStyle: "Doble anillo orbital Art Déco moderno",
  },
];

export const BRANDS: Brand[] = [
  {
    id: "dior",
    name: "Christian Dior",
    category: "disenador",
    origin: "París · Alta Costura",
    editorialNote:
      "Contrastes luminosos entre bergamota de Calabria, rosas de Grasse y maderas nobles.",
  },
  {
    id: "chanel",
    name: "Chanel",
    category: "disenador",
    origin: "París · Rue Cambon",
    editorialNote:
      "La arquitectura de la sofisticación limpia: aldehídos suaves, pachulí depurado e incienso azul.",
  },
  {
    id: "lattafa",
    name: "Lattafa",
    category: "arabe",
    origin: "Dubái · Alta Perfumería Árabe",
    editorialNote:
      "Banquetes sensoriales de dátiles, canela, praliné, vainilla tropical y maderas ambaradas.",
  },
  {
    id: "al-haramain",
    name: "Al Haramain",
    category: "arabe",
    origin: "La Meca & Dubái · Tradición Oriental",
    editorialNote:
      "Néctares frutales dorados sobre fondos hipnóticos de ámbar, almizcle blanco y oud pulido.",
  },
  {
    id: "mfk",
    name: "Maison Francis Kurkdjian",
    category: "nicho",
    origin: "París · Haute Parfumerie",
    editorialNote:
      "Alquimia cristalina donde el azafrán mineral, el ámbar gris y el benjuí parecen flotar en el aire.",
  },
  {
    id: "creed",
    name: "Creed",
    category: "nicho",
    origin: "Londres & Fontainebleau",
    editorialNote:
      "Estelas imperiales de piña asada con abedul ahumado, aguas alpinas y rosas aterciopeladas.",
  },
  {
    id: "ariana-grande",
    name: "Ariana Grande",
    category: "celebridad",
    origin: "Nueva York · Pop Couture",
    editorialNote:
      "Fantasías etéreas de crema batida, coco, pera jugosa, praliné y lavanda de ensueño.",
  },
  {
    id: "billie-eilish",
    name: "Billie Eilish",
    category: "celebridad",
    origin: "Los Ángeles · Intimidad Moderna",
    editorialNote:
      "Vainillas oscuras con cacao especiado, lluvia sobre madera de ébano y sándalo envolvente.",
  },
];

export const PERFUMES: Perfume[] = [
  // ======================== CHRISTIAN DIOR (DISEÑADOR) ========================
  {
    id: "ke-01",
    code: "KE · 01",
    name: "Sauvage Crepúsculo",
    inspirationRef: "Inspiración en Sauvage de Dior",
    brandId: "dior",
    brandName: "Christian Dior",
    category: "disenador",
    gender: "el",
    tagline: "Cielo abierto sobre roca volcánica y bergamota eléctrica.",
    description:
      "Un inicio vibrante de bergamota fresca cortada por pimienta de Sichuan que se posa sobre una estela mineral de ambroxan y cedro limpio. Versátil bajo el sol hondureño e imponente al caer la tarde.",
    christmasScene:
      "Escena del Horizonte Abierto: para quien entra al salón con seguridad serena, traje impecable y una frescura magnética que perdura hasta el brindis de medianoche.",
    pyramid: {
      top: ["Bergamota de Calabria", "Pimienta negra"],
      heart: ["Lavanda fina", "Pimienta de Sichuan", "Geranio"],
      base: ["Ambroxan mineral", "Cedro", "Ládano"],
    },
    accords: [
      { name: "Fresco Especiado", level: 94, color: "#B8922A" },
      { name: "Ámbar Mineral", level: 86, color: "#9E7B2F" },
      { name: "Cítrico Luminoso", level: 80, color: "#D2B573" },
      { name: "Aromático", level: 72, color: "#7D6224" },
    ],
    elixir: {
      primary: "#56697A",
      secondary: "#24313E",
      glow: "rgba(130, 162, 192, 0.35)",
    },
    bestSellerRank: 2,
    stickyFeatureOrder: 2,
    climates: ["calor", "templado", "todo"],
    occasions: ["dia", "noche", "oficina", "cita", "diario"],
    sensations: [
      "fresco",
      "limpio",
      "masculino",
      "elegante",
      "versatil",
      "citrico",
      "especiado",
      "calor",
    ],
    intensity: "intensa",
  },
  {
    id: "ke-02",
    code: "KE · 02",
    name: "Blooming Pétalo de Seda",
    inspirationRef: "Inspiración en Miss Dior Blooming Bouquet",
    brandId: "dior",
    brandName: "Christian Dior",
    category: "disenador",
    gender: "ella",
    tagline: "Un vestido bordado con mil peonías recién abiertas al alba.",
    description:
      "Delicadeza pura en papel de seda: mandarina siciliana que despierta un ramo aéreo de peonía rosada y rosa damascena, acariciado por almizcles blancos ultralimpios.",
    christmasScene:
      "Escena del Jardín Matinal: ideal para regalar ternura luminosa, mañanas de abrazo familiar y elegancia sutil que jamás abruma.",
    pyramid: {
      top: ["Mandarina siciliana", "Guisante de olor"],
      heart: ["Peonía rosada", "Rosa de Damasco", "Chabacano"],
      base: ["Almizcle blanco de seda"],
    },
    accords: [
      { name: "Floral Rosado", level: 95, color: "#D8A39D" },
      { name: "Fresco Delicado", level: 84, color: "#D2B573" },
      { name: "Almizclado Limpio", level: 76, color: "#C9B99A" },
    ],
    elixir: {
      primary: "#E8BFC0",
      secondary: "#C78E92",
      glow: "rgba(232, 191, 192, 0.42)",
    },
    climates: ["calor", "templado"],
    occasions: ["dia", "oficina", "diario"],
    sensations: [
      "floral",
      "fresco",
      "suave",
      "limpio",
      "femenino",
      "romantico",
      "tierno",
      "calor",
    ],
    intensity: "sutil",
  },
  {
    id: "ke-03",
    code: "KE · 03",
    name: "Lumière d’Or Solar",
    inspirationRef: "Inspiración en J’adore de Dior",
    brandId: "dior",
    brandName: "Christian Dior",
    category: "disenador",
    gender: "ella",
    tagline: "Oro líquido de flores blancas bañadas por el sol del mediodía.",
    description:
      "Pera jugosa y melón suave abren paso a una sinfonía opulenta de jazmín sambac, nardo e ylang-ylang, dejando una estela radiante, femenina y regia.",
    christmasScene:
      "Escena de la Dama Dorada: un tributo radiante para madres, reinas de casa y mujeres cuya presencia ilumina toda la velada.",
    pyramid: {
      top: ["Pera de agua", "Magnolia", "Bergamota"],
      heart: ["Jazmín Sambac", "Ylang-Ylang", "Nardo", "Orquídea"],
      base: ["Almizcle dorado", "Vainilla suave", "Cedro"],
    },
    accords: [
      { name: "Floral Blanco", level: 96, color: "#D2B573" },
      { name: "Frutal Dorado", level: 82, color: "#B8922A" },
      { name: "Dulce Luminoso", level: 70, color: "#C99E48" },
    ],
    elixir: {
      primary: "#E2C16B",
      secondary: "#B68A28",
      glow: "rgba(226, 193, 107, 0.45)",
    },
    climates: ["templado", "calor", "todo"],
    occasions: ["dia", "gala", "oficina", "cita"],
    sensations: [
      "floral",
      "elegante",
      "clasico",
      "luminoso",
      "femenino",
      "sofisticado",
    ],
    intensity: "moderada",
  },

  // ======================== CHANEL (DISEÑADOR) ========================
  {
    id: "ke-04",
    code: "KE · 04",
    name: "Bleu de Minuit",
    inspirationRef: "Inspiración en Bleu de Chanel Eau de Parfum",
    brandId: "chanel",
    brandName: "Chanel",
    category: "disenador",
    gender: "el",
    tagline:
      "Toronja helada, menta e incienso sobre sándalo de Nueva Caledonia.",
    description:
      "La definición de pulcritud aristocrática: salida cítrica y mentolada que evoluciona hacia un corazón de jengibre y nuez moscada, descansando en maderas ahumadas sumamente refinadas.",
    christmasScene:
      "Escena del Caballero de Terciopelo Azul: un regalo infalible de distinción serena, hecho para liderar con sobriedad.",
    pyramid: {
      top: ["Toronja rosada", "Limón", "Menta fresca"],
      heart: ["Jengibre", "Jazmín", "Nuez moscada"],
      base: ["Incienso suave", "Sándalo", "Ámbar", "Cedro"],
    },
    accords: [
      { name: "Cítrico Fresco", level: 90, color: "#7D96A8" },
      { name: "Amaderado Noble", level: 88, color: "#8F6F2A" },
      { name: "Incienso Limpio", level: 75, color: "#B8922A" },
    ],
    elixir: {
      primary: "#3A4F66",
      secondary: "#1B2838",
      glow: "rgba(92, 128, 168, 0.35)",
    },
    climates: ["calor", "templado", "todo"],
    occasions: ["oficina", "cita", "noche", "dia", "gala"],
    sensations: [
      "elegante",
      "fresco",
      "amaderado",
      "limpio",
      "oficina",
      "citrico",
      "caballero",
      "calor",
    ],
    intensity: "moderada",
  },
  {
    id: "ke-05",
    code: "KE · 05",
    name: "Mademoiselle Velours",
    inspirationRef: "Inspiración en Coco Mademoiselle de Chanel",
    brandId: "chanel",
    brandName: "Chanel",
    category: "disenador",
    gender: "ella",
    tagline:
      "Espíritu libre parisino entre naranja viva, rosa turca y pachulí sedoso.",
    description:
      "Chispeante y audaz desde el primer segundo con naranja sanguina y bergamota, seguida de rosa matutina sobre un fondo chipre moderno de pachulí cristalino, vetiver y vainilla.",
    christmasScene:
      "Escena de Gala en París: para una mujer decidida e inolvidable que convierte cualquier instante en alfombra roja.",
    pyramid: {
      top: ["Naranja siciliana", "Bergamota", "Flor de azahar"],
      heart: ["Rosa turca", "Jazmín", "Mimosa"],
      base: [
        "Pachulí depurado",
        "Vainilla Bourbon",
        "Almizcle blanco",
        "Vetiver",
      ],
    },
    accords: [
      { name: "Cítrico Chic", level: 92, color: "#D2B573" },
      { name: "Pachulí Sedoso", level: 87, color: "#9E7736" },
      { name: "Rosa Elegante", level: 83, color: "#D7A49E" },
    ],
    elixir: {
      primary: "#E5B999",
      secondary: "#B77F5B",
      glow: "rgba(229, 185, 153, 0.42)",
    },
    bestSellerRank: 5,
    climates: ["templado", "calor", "frio", "todo"],
    occasions: ["oficina", "gala", "cita", "dia", "noche"],
    sensations: [
      "elegante",
      "sofisticado",
      "floral",
      "citrico",
      "oficina",
      "clasico",
      "mujer",
    ],
    intensity: "intensa",
  },
  {
    id: "ke-06",
    code: "KE · 06",
    name: "Tendre Brise Rosée",
    inspirationRef: "Inspiración en Chance Eau Tendre de Chanel",
    brandId: "chanel",
    brandName: "Chanel",
    category: "disenador",
    gender: "ella",
    tagline: "Membrillo fresco y toronja envueltos en un susurro de jacinto.",
    description:
      "Ligera como una brisa que mueve las cortinas del teatro: frutas cristalinas y rocío floral que se funden con la piel como una segunda aura de limpieza impecable.",
    christmasScene:
      "Escena de la Brisa de Plata: frescura radiante para días soleados y espíritus alegres que aman la ligereza.",
    pyramid: {
      top: ["Membrillo", "Toronja rosada"],
      heart: ["Jacinto", "Jazmín blanco"],
      base: ["Almizcle empolvado", "Iris", "Cedro de Virginia"],
    },
    accords: [
      { name: "Frutal Fresco", level: 93, color: "#DFB6B2" },
      { name: "Floral Aéreo", level: 86, color: "#D2B573" },
      { name: "Almizcle Suave", level: 78, color: "#CBBFA9" },
    ],
    elixir: {
      primary: "#ECC7C6",
      secondary: "#C79697",
      glow: "rgba(236, 199, 198, 0.4)",
    },
    climates: ["calor", "templado"],
    occasions: ["dia", "diario", "oficina"],
    sensations: [
      "fresco",
      "limpio",
      "frutal",
      "suave",
      "calor",
      "diario",
      "juvenil",
    ],
    intensity: "sutil",
  },

  // ======================== LATTAFA (ÁRABE) ========================
  {
    id: "ke-07",
    code: "KE · 07",
    name: "Khamrah Dátil & Canela",
    inspirationRef: "Inspiración en Khamrah de Lattafa",
    brandId: "lattafa",
    brandName: "Lattafa",
    category: "arabe",
    gender: "unisex",
    tagline:
      "Licor de especias doradas, dátiles caramelizados y vainilla ardiente.",
    description:
      "Opulencia nocturna en estado puro: corteza de canela y nuez moscada que envuelven un corazón goloso de dátil medjool y praliné tostado sobre mirra, haba tonka y maderas ambaradas.",
    christmasScene:
      "Escena del Banquete de Medianoche: la fragancia insignia del invierno y las fiestas; huele a abrazo cálido, canela dorada y celebración inolvidable.",
    pyramid: {
      top: ["Canela de Ceilán", "Nuez moscada", "Bergamota"],
      heart: ["Dátiles dulces", "Praliné", "Nardo", "Mahonial"],
      base: [
        "Vainilla tostada",
        "Haba Tonka",
        "Mirra",
        "Benjuí",
        "Akigalawood",
      ],
    },
    accords: [
      { name: "Dulce Gourmand", level: 97, color: "#B8722A" },
      { name: "Cálido Especiado", level: 93, color: "#8F3929" },
      { name: "Ámbar Vainilla", level: 89, color: "#D2A14A" },
    ],
    elixir: {
      primary: "#C4772B",
      secondary: "#6E3314",
      glow: "rgba(208, 134, 52, 0.5)",
    },
    bestSellerRank: 1,
    stickyFeatureOrder: 1,
    climates: ["frio", "templado"],
    occasions: ["noche", "cita", "gala"],
    sensations: [
      "dulce",
      "especiado",
      "canela",
      "vainilla",
      "noche",
      "intenso",
      "seductor",
      "gourmand",
      "oriental",
    ],
    intensity: "intensa",
  },
  {
    id: "ke-08",
    code: "KE · 08",
    name: "Yara Nube Tropical",
    inspirationRef: "Inspiración en Yara de Lattafa",
    brandId: "lattafa",
    brandName: "Lattafa",
    category: "arabe",
    gender: "ella",
    tagline:
      "Batido cremoso de orquídea, frutas exóticas y vainilla aterciopelada.",
    description:
      "Una caricia adictiva y femenina donde el heliotropo empolvado y la mandarina dulce se funden en un acorde cremoso de frutos rojos tropicales, vainilla batida y sándalo suave.",
    christmasScene:
      "Escena del Terciopelo Rosa: dulzura encantadora que conquista al primer suspiro; el obsequio favorito de quienes aman los aromas tiernos y envolventes.",
    pyramid: {
      top: ["Orquídea imperial", "Heliotropo", "Mandarina dulce"],
      heart: ["Acorde gourmet cremoso", "Frutas tropicales"],
      base: ["Vainilla batida", "Almizcle rosado", "Sándalo blanco"],
    },
    accords: [
      { name: "Dulce Cremoso", level: 95, color: "#E2A6B4" },
      { name: "Vainilla Suave", level: 89, color: "#D2B573" },
      { name: "Atalcado Tropical", level: 81, color: "#C98FA0" },
    ],
    elixir: {
      primary: "#E7AFC0",
      secondary: "#B67289",
      glow: "rgba(231, 175, 192, 0.48)",
    },
    bestSellerRank: 4,
    climates: ["templado", "calor", "frio", "todo"],
    occasions: ["dia", "cita", "diario", "noche"],
    sensations: [
      "dulce",
      "vainilla",
      "cremoso",
      "femenino",
      "tropical",
      "atalcado",
      "tierno",
    ],
    intensity: "moderada",
  },
  {
    id: "ke-09",
    code: "KE · 09",
    name: "Asad Ámbar Real",
    inspirationRef: "Inspiración en Asad de Lattafa",
    brandId: "lattafa",
    brandName: "Lattafa",
    category: "arabe",
    gender: "el",
    tagline:
      "Pimienta negra ardiente, café tostado y tabaco sobre vainilla seca.",
    description:
      "Poderoso y carismático: abre con pimienta negra y un destello de piña dorada, adentrándose en un corazón oscuro de café árabe, pachulí e iris, sellado con ámbar y maderas secas.",
    christmasScene:
      "Escena del León Nocturno: carácter intenso, especias nobles y presencia imponente para noches frescas de diciembre.",
    pyramid: {
      top: ["Pimienta negra", "Tabaco rubio", "Piña dorada"],
      heart: ["Café arábica", "Pachulí", "Iris"],
      base: ["Ámbar cálido", "Vainilla seca", "Benjuí", "Madera seca"],
    },
    accords: [
      { name: "Especiado Oscuro", level: 94, color: "#9C6D27" },
      { name: "Ámbar & Vainilla", level: 88, color: "#B8922A" },
      { name: "Amaderado Cálido", level: 84, color: "#6E4C1E" },
    ],
    elixir: {
      primary: "#8A5B28",
      secondary: "#35210D",
      glow: "rgba(184, 130, 56, 0.42)",
    },
    climates: ["frio", "templado"],
    occasions: ["noche", "cita", "gala"],
    sensations: [
      "intenso",
      "especiado",
      "noche",
      "masculino",
      "amaderado",
      "vainilla",
      "oriental",
      "seductor",
    ],
    intensity: "intensa",
  },

  // ======================== AL HARAMAIN (ÁRABE) ========================
  {
    id: "ke-10",
    code: "KE · 10",
    name: "Amber Oud Néctar Imperial",
    inspirationRef: "Inspiración en Amber Oud Gold Edition de Al Haramain",
    brandId: "al-haramain",
    brandName: "Al Haramain",
    category: "arabe",
    gender: "unisex",
    tagline:
      "Melón jugoso y piña almibarada sobre un pedestal de ámbar luminoso.",
    description:
      "Una explosión frutal exuberante y soleada que llena toda la habitación: bergamota verde que da paso a melón dulce, piña madura y ámbar cristalino con fijación extraordinaria.",
    christmasScene:
      "Escena del Oasis de Oro: alegría radiante y estela majestuosa para quien desea ser recordado desde el primer saludo.",
    pyramid: {
      top: ["Bergamota", "Notas verdes frescas"],
      heart: ["Melón dulce", "Piña imperial", "Ámbar dorado", "Notas golosas"],
      base: ["Almizcle blanco", "Vainilla", "Maderas preciosas"],
    },
    accords: [
      { name: "Frutal Exuberante", level: 96, color: "#D9A738" },
      { name: "Dulce Ambarado", level: 90, color: "#B8922A" },
      { name: "Almizcle Radiante", level: 82, color: "#E2C679" },
    ],
    elixir: {
      primary: "#DFB144",
      secondary: "#9E6E17",
      glow: "rgba(223, 177, 68, 0.48)",
    },
    stickyFeatureOrder: 4,
    climates: ["calor", "templado", "todo"],
    occasions: ["dia", "noche", "gala", "cita"],
    sensations: [
      "frutal",
      "dulce",
      "intenso",
      "tropical",
      "luminoso",
      "calor",
      "unisex",
      "duradero",
    ],
    intensity: "intensa",
  },
  {
    id: "ke-11",
    code: "KE · 11",
    name: "L’Aventure Plata Real",
    inspirationRef: "Inspiración en L’Aventure de Al Haramain",
    brandId: "al-haramain",
    brandName: "Al Haramain",
    category: "arabe",
    gender: "el",
    tagline: "Limón efervescente y bergamota sobre pachulí y maderas ahumadas.",
    description:
      "Energía cítrica punzante con elemi resinoso que se asienta en una base viril de maderas nobles, almizcle y vetiver limpio. Proyección impecable en climas cálidos.",
    christmasScene:
      "Escena del Conquistador Sereno: frescura cítrica vestida de etiqueta, ideal para días luminosos y reuniones de alto vuelo.",
    pyramid: {
      top: ["Limón de Amalfi", "Bergamota", "Resina de elemí"],
      heart: ["Notas amaderadas", "Jazmín", "Lirio de los valles"],
      base: ["Almizcle", "Pachulí", "Ámbar gris"],
    },
    accords: [
      { name: "Cítrico Vibrante", level: 93, color: "#C8B06B" },
      { name: "Amaderado Seco", level: 86, color: "#8C7438" },
      { name: "Aromático Limpio", level: 78, color: "#A59A82" },
    ],
    elixir: {
      primary: "#B8B29E",
      secondary: "#686354",
      glow: "rgba(196, 188, 162, 0.38)",
    },
    climates: ["calor", "templado", "todo"],
    occasions: ["dia", "oficina", "diario", "cita"],
    sensations: [
      "fresco",
      "citrico",
      "amaderado",
      "oficina",
      "calor",
      "elegante",
      "masculino",
    ],
    intensity: "intensa",
  },
  {
    id: "ke-12",
    code: "KE · 12",
    name: "Junoon Polvo de Luna",
    inspirationRef: "Inspiración en Junoon Noir de Al Haramain",
    brandId: "al-haramain",
    brandName: "Al Haramain",
    category: "arabe",
    gender: "ella",
    tagline:
      "Violeta aterciopelada, iris empolvado y vainilla envuelta en misterio.",
    description:
      "Un poema íntimo de tocador antiguo: kumquat cítrico fugaz que revela un corazón hipnótico de iris florentino, violeta y jazmín sobre vainilla cremosa y sándalo.",
    christmasScene:
      "Escena del Tocador de Medianoche: nostalgia poética, suavidad de cachemira y feminidad envolvente.",
    pyramid: {
      top: ["Kumquat", "Lima suave"],
      heart: ["Raíz de lirio (Iris)", "Violeta", "Jazmín", "Lirio"],
      base: ["Vainilla cremosa", "Almizcle", "Sándalo", "Cedro"],
    },
    accords: [
      { name: "Atalcado Fino", level: 95, color: "#C8A5B8" },
      { name: "Vainilla Sedosa", level: 88, color: "#D2B573" },
      { name: "Floral Violeta", level: 80, color: "#9E7E96" },
    ],
    elixir: {
      primary: "#9D7B95",
      secondary: "#493145",
      glow: "rgba(168, 130, 160, 0.42)",
    },
    climates: ["frio", "templado"],
    occasions: ["noche", "cita", "gala"],
    sensations: [
      "atalcado",
      "elegante",
      "suave",
      "vainilla",
      "noche",
      "femenino",
      "misterioso",
    ],
    intensity: "moderada",
  },

  // ======================== MAISON FRANCIS KURKDJIAN (NICHO) ========================
  {
    id: "ke-13",
    code: "KE · 13",
    name: "Cristal Rouge 540",
    inspirationRef: "Inspiración en Baccarat Rouge 540 de MFK",
    brandId: "mfk",
    brandName: "Maison Francis Kurkdjian",
    category: "nicho",
    gender: "unisex",
    tagline:
      "Azafrán incandescente, azúcar soplado en cristal y cedro mineral.",
    description:
      "Una joya arquitectónica suspendida en el aire: hebras de azafrán rojo y jazmín egipcio se funden con ámbar gris cristalino y resina de abeto, creando un halo etéreo inconfundible.",
    christmasScene:
      "Escena del Cristal Rojo: el regalo cumbre del teatro; lujo contemporáneo que envuelve en un velo cálido, mineral y absolutamente hipnótico.",
    pyramid: {
      top: ["Azafrán rojo", "Jazmín Grandiflorum"],
      heart: ["Amberwood", "Ámbar gris mineral"],
      base: ["Resina de abeto", "Cedro blanco", "Acorde cristal dulce"],
    },
    accords: [
      { name: "Ámbar Mineral", level: 98, color: "#B53838" },
      { name: "Azafrán Cálido", level: 91, color: "#C8923B" },
      { name: "Amaderado Aéreo", level: 84, color: "#B8922A" },
    ],
    elixir: {
      primary: "#B63A3A",
      secondary: "#5E181B",
      glow: "rgba(196, 68, 68, 0.5)",
    },
    bestSellerRank: 3,
    stickyFeatureOrder: 3,
    climates: ["frio", "templado", "calor", "todo"],
    occasions: ["noche", "gala", "cita", "dia"],
    sensations: [
      "elegante",
      "dulce",
      "exclusivo",
      "nicho",
      "azafran",
      "ambar",
      "unisex",
      "noche",
      "lujo",
    ],
    intensity: "intensa",
  },
  {
    id: "ke-14",
    code: "KE · 14",
    name: "Grand Soir Ámbar de Ópera",
    inspirationRef: "Inspiración en Grand Soir de MFK",
    brandId: "mfk",
    brandName: "Maison Francis Kurkdjian",
    category: "nicho",
    gender: "unisex",
    tagline:
      "Luces doradas de París reflejadas en benjuí de Siam y vainilla oscura.",
    description:
      "Minimalismo suntuoso: ládano español resinoso y benjuí cálido fundidos con haba tonka tostada y vainilla profunda. Una capa de cachemira dorada para las noches más memorables.",
    christmasScene:
      "Escena de las Candilejas Doradas: calidez balsámica pura para noches de gala, brindis íntimos y elegancia sin tiempo.",
    pyramid: {
      top: ["Ládano de España", "Naranja amarga sutil"],
      heart: ["Lavandín", "Canela suave"],
      base: ["Benjuí de Siam", "Ámbar dorado", "Vainilla", "Haba Tonka"],
    },
    accords: [
      { name: "Ámbar Resinoso", level: 97, color: "#C88B2E" },
      { name: "Vainilla Balsámica", level: 92, color: "#9E6420" },
      { name: "Cálido Envolvente", level: 85, color: "#D2B573" },
    ],
    elixir: {
      primary: "#D18D32",
      secondary: "#784412",
      glow: "rgba(209, 141, 50, 0.48)",
    },
    climates: ["frio", "templado"],
    occasions: ["noche", "gala", "cita"],
    sensations: [
      "ambar",
      "vainilla",
      "elegante",
      "noche",
      "calido",
      "oriental",
      "exclusivo",
    ],
    intensity: "intensa",
  },
  {
    id: "ke-15",
    code: "KE · 15",
    name: "Fluidité d’Or Seda",
    inspirationRef: "Inspiración en Gentle Fluidity Gold de MFK",
    brandId: "mfk",
    brandName: "Maison Francis Kurkdjian",
    category: "nicho",
    gender: "unisex",
    tagline:
      "Bayas de enebro aromáticas abrazadas por una nube generosa de vainilla.",
    description:
      "Equilibrio magistral entre frescura especiada de semillas de cilantro y enebro, y un fondo luminoso, reconfortante y adictivo de vainilla gourmet y maderas ambaradas.",
    christmasScene:
      "Escena del Hilo de Oro: luminosa, acogedora y distinguida, perfecta para compartir o regalar sin margen de duda.",
    pyramid: {
      top: ["Bayas de enebro", "Nuez moscada"],
      heart: ["Semillas de cilantro"],
      base: ["Vainilla generosa", "Almizcles sedosos", "Maderas ambaradas"],
    },
    accords: [
      { name: "Vainilla Aérea", level: 94, color: "#D2B573" },
      { name: "Aromático Fino", level: 83, color: "#B8922A" },
      { name: "Almizcle Cálido", level: 80, color: "#C9B28B" },
    ],
    elixir: {
      primary: "#DEC383",
      secondary: "#A5833B",
      glow: "rgba(222, 195, 131, 0.44)",
    },
    climates: ["templado", "frio", "todo"],
    occasions: ["dia", "noche", "oficina", "cita"],
    sensations: ["vainilla", "suave", "elegante", "unisex", "limpio", "calido"],
    intensity: "moderada",
  },

  // ======================== CREED (NICHO) ========================
  {
    id: "ke-16",
    code: "KE · 16",
    name: "Corona Imperial Ahumada",
    inspirationRef: "Inspiración en Aventus de Creed",
    brandId: "creed",
    brandName: "Creed",
    category: "nicho",
    gender: "el",
    tagline: "Piña real asada, abedul ahumado y musgo de roble triunfal.",
    description:
      "Un ícono de liderazgo moderno: salida jugosa de piña, manzana verde y grosella negra que contrasta magistralmente con madera de abedul ahumada, pachulí y ámbar gris.",
    christmasScene:
      "Escena de la Corona Real: autoridad magnética y carisma luminoso para celebrar grandes logros de fin de año.",
    pyramid: {
      top: ["Piña imperial", "Bergamota", "Grosella negra", "Manzana"],
      heart: ["Abedul ahumado", "Pachulí", "Jazmín marroquí"],
      base: ["Musgo de roble", "Almizcle", "Ámbar gris", "Vainilla"],
    },
    accords: [
      { name: "Frutal Ahumado", level: 96, color: "#B8922A" },
      { name: "Amaderado Cuero", level: 88, color: "#6E5B3B" },
      { name: "Cítrico Fresco", level: 82, color: "#D2B573" },
    ],
    elixir: {
      primary: "#C5B37E",
      secondary: "#59503A",
      glow: "rgba(197, 179, 126, 0.42)",
    },
    bestSellerRank: 6,
    climates: ["calor", "templado", "todo"],
    occasions: ["oficina", "gala", "dia", "noche", "cita"],
    sensations: [
      "elegante",
      "frutal",
      "amaderado",
      "ahumado",
      "fresco",
      "masculino",
      "lider",
      "calor",
    ],
    intensity: "intensa",
  },
  {
    id: "ke-17",
    code: "KE · 17",
    name: "Bruma Alpina Argent",
    inspirationRef: "Inspiración en Silver Mountain Water de Creed",
    brandId: "creed",
    brandName: "Creed",
    category: "nicho",
    gender: "unisex",
    tagline: "Arroyos de deshielo alpino, té verde imperial y grosella negra.",
    description:
      "Cristalina y revitalizante como respirar aire puro en la cumbre: mandarina y bergamota crujientes sobre té verde japonés, grosella ácida y almizcle blanco mineral.",
    christmasScene:
      "Escena del Manantial de Plata: para amantes de la pureza absoluta, el minimalismo y la frescura imperturbable en cualquier clima.",
    pyramid: {
      top: ["Bergamota fresca", "Mandarina"],
      heart: ["Té verde", "Grosella negra"],
      base: ["Almizcle mineral", "Sándalo", "Petitgrain", "Gálbano"],
    },
    accords: [
      { name: "Fresco Acuático", level: 95, color: "#9CB4BE" },
      { name: "Té Verde Aromático", level: 89, color: "#8FA68E" },
      { name: "Cítrico Limpio", level: 84, color: "#D2C9A8" },
    ],
    elixir: {
      primary: "#BBD0D9",
      secondary: "#6F8B96",
      glow: "rgba(187, 208, 217, 0.44)",
    },
    climates: ["calor", "templado"],
    occasions: ["dia", "oficina", "diario"],
    sensations: [
      "fresco",
      "limpio",
      "calor",
      "acuatico",
      "citrico",
      "te",
      "unisex",
      "diario",
    ],
    intensity: "moderada",
  },
  {
    id: "ke-18",
    code: "KE · 18",
    name: "Carmina Rosa de Terciopelo",
    inspirationRef: "Inspiración en Carmina de Creed",
    brandId: "creed",
    brandName: "Creed",
    category: "nicho",
    gender: "ella",
    tagline: "Cereza negra, rosa de mayo y azafrán sobre madera de cachemira.",
    description:
      "Teatral, sensual y dramática como un telón carmesí: cereza oscura con pimienta rosa que envuelve una rosa opulenta sobre incienso sutil, mirra y almizcle ambarado.",
    christmasScene:
      "Escena del Telón Carmesí: pasión vestida de alta costura; cereza negra y rosas para deslumbrar bajo las luces de gala.",
    pyramid: {
      top: ["Cereza negra", "Azafrán", "Pimienta rosa"],
      heart: ["Rosa de Mayo", "Peonía", "Violeta", "Madera de cachemira"],
      base: ["Incienso", "Mirra", "Ámbar", "Almizcle"],
    },
    accords: [
      { name: "Cereza Oscura", level: 94, color: "#942C3B" },
      { name: "Rosa Terciopelo", level: 91, color: "#B85262" },
      { name: "Ámbar Incienso", level: 83, color: "#B8922A" },
    ],
    elixir: {
      primary: "#9E3042",
      secondary: "#4A121C",
      glow: "rgba(172, 54, 74, 0.48)",
    },
    climates: ["frio", "templado"],
    occasions: ["noche", "gala", "cita"],
    sensations: [
      "cereza",
      "floral",
      "rosa",
      "seductor",
      "noche",
      "elegante",
      "intenso",
      "femenino",
    ],
    intensity: "intensa",
  },

  // ======================== ARIANA GRANDE (CELEBRIDAD) ========================
  {
    id: "ke-19",
    code: "KE · 19",
    name: "Cloud Néctar Celeste",
    inspirationRef: "Inspiración en Cloud de Ariana Grande",
    brandId: "ariana-grande",
    brandName: "Ariana Grande",
    category: "celebridad",
    gender: "ella",
    tagline:
      "Crema batida de coco, praliné soñado y lavanda suspendida en el cielo.",
    description:
      " Optimista y magnética: flor de lavanda y pera jugosa que flotan sobre una nube esponjosa de crema de coco, praliné azucarado, orquídea de vainilla y almizcles de cachemira.",
    christmasScene:
      "Escena de la Nube Encantada: ternura moderna y dulzura aérea que arranca sonrisas instantáneas al abrir el lazo dorado.",
    pyramid: {
      top: ["Flor de lavanda", "Pera jugosa", "Bergamota"],
      heart: ["Crema batida de coco", "Praliné", "Orquídea de vainilla"],
      base: ["Almizcles sensuales", "Maderas cremosas"],
    },
    accords: [
      { name: "Dulce Aéreo", level: 95, color: "#9EC0D6" },
      { name: "Coco & Praliné", level: 89, color: "#D2B573" },
      { name: "Almizcle Suave", level: 82, color: "#D6C9B8" },
    ],
    elixir: {
      primary: "#A9CAE0",
      secondary: "#688FA8",
      glow: "rgba(169, 202, 224, 0.46)",
    },
    climates: ["templado", "calor", "frio", "todo"],
    occasions: ["dia", "diario", "cita", "noche"],
    sensations: [
      "dulce",
      "coco",
      "vainilla",
      "juvenil",
      "suave",
      "cremoso",
      "nube",
    ],
    intensity: "moderada",
  },
  {
    id: "ke-20",
    code: "KE · 20",
    name: "Mod Seda de Vainilla",
    inspirationRef: "Inspiración en Mod Vanilla de Ariana Grande",
    brandId: "ariana-grande",
    brandName: "Ariana Grande",
    category: "celebridad",
    gender: "ella",
    tagline: "Ciruela oscura, manteca de cacao blanca y vainilla almizclada.",
    description:
      "Una vainilla moderna y luminosa, lejos del exceso pesado: ciruela jugosa y fresia rosa que se deslizan hacia manteca de orris y praliné blanco ultrasedoso.",
    christmasScene:
      "Escena de la Seda Blanca: calidez minimalista y adictiva, ideal para quien ama la vainilla con un giro limpio y chic.",
    pyramid: {
      top: ["Ciruela rosada", "Almizcle cremoso", "Fresia"],
      heart: ["Raíz de lirio", "Praliné blanco"],
      base: ["Absoluto de vainilla", "Manteca de cacao"],
    },
    accords: [
      { name: "Vainilla Moderna", level: 96, color: "#E4D2B5" },
      { name: "Cacao Blanco", level: 86, color: "#C8A878" },
      { name: "Almizcle Piel", level: 82, color: "#D8CFC2" },
    ],
    elixir: {
      primary: "#E8DAC4",
      secondary: "#B69F7E",
      glow: "rgba(232, 218, 196, 0.44)",
    },
    climates: ["templado", "frio", "todo"],
    occasions: ["diario", "dia", "cita", "noche"],
    sensations: ["vainilla", "dulce", "suave", "cacao", "limpio", "cremoso"],
    intensity: "moderada",
  },
  {
    id: "ke-21",
    code: "KE · 21",
    name: "R.E.M. Sueño Astral",
    inspirationRef: "Inspiración en R.E.M. de Ariana Grande",
    brandId: "ariana-grande",
    brandName: "Ariana Grande",
    category: "celebridad",
    gender: "unisex",
    tagline:
      "Caramelo salado, lavanda cristalina e higo bajo estrellas de papel.",
    description:
      "Un equilibrio inesperado y relajante: lavanda aromática con un toque de sal marina y caramelo suave, reposando sobre haba tonka y sándalo tranquilo.",
    christmasScene:
      "Escena del Cielo Estrellado: original, soñadora y sin etiquetas, hecha para espíritus creativos.",
    pyramid: {
      top: ["Membrillo", "Higo", "Caramelo con sal", "Malvavisco"],
      heart: ["Flor de lavanda", "Flor de peral"],
      base: ["Haba Tonka", "Almizcle blanco", "Sándalo"],
    },
    accords: [
      { name: "Lavanda Dulce", level: 92, color: "#B7A7CE" },
      { name: "Caramelo Salado", level: 85, color: "#C89F62" },
      { name: "Sándalo Sereno", level: 79, color: "#B8922A" },
    ],
    elixir: {
      primary: "#BEAECF",
      secondary: "#77658D",
      glow: "rgba(190, 174, 207, 0.44)",
    },
    climates: ["templado", "frio", "calor", "todo"],
    occasions: ["diario", "dia", "noche"],
    sensations: [
      "lavanda",
      "dulce",
      "relajante",
      "unisex",
      "caramelo",
      "suave",
    ],
    intensity: "moderada",
  },

  // ======================== BILLIE EILISH (CELEBRIDAD) ========================
  {
    id: "ke-22",
    code: "KE · 22",
    name: "Dorado Nº 1 Cacao & Vainilla",
    inspirationRef: "Inspiración en Eilish de Billie Eilish",
    brandId: "billie-eilish",
    brandName: "Billie Eilish",
    category: "celebridad",
    gender: "ella",
    tagline:
      "Pétalos azucarados, cacao caliente especiado y vainilla de bronce.",
    description:
      "Íntima como una melodía en voz baja: bayas rojas escarchadas y mandarina que se derriten en un corazón de cacao puro, especias suaves y vainilla cremosa sobre maderas cálidas.",
    christmasScene:
      "Escena del Cacao de Bronce: puro abrigo emocional en botella; huele a hogar iluminado, vainilla especiada y cercanía.",
    pyramid: {
      top: ["Pétalos azucarados", "Mandarina", "Bayas rojas"],
      heart: ["Vainilla cremosa", "Cacao puro", "Notas especiadas"],
      base: ["Haba Tonka", "Ámbar cálido", "Maderas nobles", "Almizcle"],
    },
    accords: [
      { name: "Vainilla & Cacao", level: 97, color: "#C2944B" },
      { name: "Dulce Especiado", level: 89, color: "#9E6A2B" },
      { name: "Ámbar Piel", level: 84, color: "#D2B573" },
    ],
    elixir: {
      primary: "#C89B54",
      secondary: "#74501D",
      glow: "rgba(200, 155, 84, 0.48)",
    },
    climates: ["frio", "templado"],
    occasions: ["noche", "cita", "diario"],
    sensations: [
      "vainilla",
      "cacao",
      "chocolate",
      "dulce",
      "calido",
      "noche",
      "gourmand",
      "intimo",
    ],
    intensity: "moderada",
  },
  {
    id: "ke-23",
    code: "KE · 23",
    name: "Ébano Nº 2 Lluvia & Papiro",
    inspirationRef: "Inspiración en Eilish No. 2 de Billie Eilish",
    brandId: "billie-eilish",
    brandName: "Billie Eilish",
    category: "celebridad",
    gender: "unisex",
    tagline: "Lluvia sobre asfalto oscuro, palo santo místico, papiro y ébano.",
    description:
      "Artística, enigmática y magnética: bergamota italiana y flor de manzano húmeda que dan paso a pimienta negra, papiro antiguo, palo santo ahumado y madera de ébano.",
    christmasScene:
      "Escena de la Lluvia en el Bosque: para almas bohemias y amantes de las maderas místicas que huyen de lo convencional.",
    pyramid: {
      top: ["Bergamota italiana", "Flor de manzano húmeda"],
      heart: ["Papiro", "Pimienta negra", "Amapola silvestre"],
      base: ["Palo Santo", "Madera de ébano", "Almizcle de piel"],
    },
    accords: [
      { name: "Amaderado Místico", level: 95, color: "#786D5E" },
      { name: "Fresco Especiado", level: 86, color: "#9E8D70" },
      { name: "Ahumado Limpio", level: 80, color: "#595248" },
    ],
    elixir: {
      primary: "#6E685F",
      secondary: "#2A2723",
      glow: "rgba(140, 132, 118, 0.38)",
    },
    climates: ["frio", "templado"],
    occasions: ["noche", "cita", "diario"],
    sensations: [
      "amaderado",
      "mistico",
      "unisex",
      "lluvia",
      "ahumado",
      "especiado",
      "noche",
      "diferente",
    ],
    intensity: "moderada",
  },
  {
    id: "ke-24",
    code: "KE · 24",
    name: "Dado de Sándalo & Cardamomo",
    inspirationRef: "Inspiración en Your Turn de Billie Eilish",
    brandId: "billie-eilish",
    brandName: "Billie Eilish",
    category: "celebridad",
    gender: "el",
    tagline:
      "Cardamomo fresco, agua de coco serena y sándalo australiano aterciopelado.",
    description:
      "Calidez contemporánea sin esfuerzo: cáscara de bergamomo y vaina de cardamomo con jengibre vivo que se posan sobre piel de durazno sutil y un sándalo cremoso inolvidable.",
    christmasScene:
      "Escena del Sándalo Sereno: modernidad cálida y magnética para regalar estilo contemporáneo con sello propio.",
    pyramid: {
      top: ["Vaina de cardamomo", "Jengibre fresco", "Bergamota"],
      heart: ["Agua de coco", "Jazmín nocturno", "Piel de durazno"],
      base: ["Sándalo australiano", "Almizcles cálidos", "Iso E Super"],
    },
    accords: [
      { name: "Sándalo Cremoso", level: 94, color: "#B8922A" },
      { name: "Cardamomo Fresco", level: 87, color: "#C9AE74" },
      { name: "Almizcle Moderno", level: 81, color: "#9E8455" },
    ],
    elixir: {
      primary: "#C4A66B",
      secondary: "#735A32",
      glow: "rgba(196, 166, 107, 0.44)",
    },
    climates: ["templado", "calor", "todo"],
    occasions: ["dia", "noche", "cita", "oficina"],
    sensations: [
      "amaderado",
      "sandalo",
      "cardamomo",
      "moderno",
      "fresco",
      "calido",
      "masculino",
      "versatil",
    ],
    intensity: "moderada",
  },
];

// ---------------------------------------------------------------------------
// EXPANSIÓN DEL REPERTORIO HASTA 500 FRAGANCIAS
// Las 24 firmadas se conservan tal cual; el resto se deriva de familias de
// referencia reales con perfiles de acento definidos en catalogExpansion.ts.
// ---------------------------------------------------------------------------
import { buildExpandedCatalog } from "./catalogExpansion";

PERFUMES.push(...buildExpandedCatalog(PERFUMES, 500));

/** Índice rápido por id para búsquedas y expedientes. */
export const PERFUME_BY_ID: Record<string, Perfume> = Object.fromEntries(
  PERFUMES.map((p) => [p.id, p]),
);
