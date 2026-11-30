// ============================================================================
// KREM · ESSENTÍA — EXPANSIÓN DEL CATÁLOGO A 500 FRAGANCIAS
// Generador determinista de expedientes variados a partir de familias de
// referencia reales. Mantiene intactas las 24 fragancias firmadas del atelier.
// ============================================================================

import type {
  Accord,
  CategoryId,
  GenderId,
  Perfume,
} from "./catalog";

// ---------------------------------------------------------------------------
// 1. Perfiles de acento: definen pirámide, acordes, elixir y carácter
// ---------------------------------------------------------------------------

interface AccentProfile {
  key: string;
  top: string[];
  heart: string[];
  base: string[];
  accordColors: [string, string, string];
  accordNames: [string, string, string];
  elixir: { primary: string; secondary: string; glow: string };
  climates: Perfume["climates"];
  occasions: Perfume["occasions"];
  sensations: string[];
  intensity: Perfume["intensity"];
  mood: string;
  tagline: (note: string) => string;
  description: (top: string, heart: string, base: string) => string;
  christmas: (name: string) => string;
}

const ACCENTS: AccentProfile[] = [
  {
    key: "citrico-aromatico",
    top: ["Bergamota de Calabria", "Limón de Amalfi", "Mandarina siciliana"],
    heart: ["Lavanda fina", "Geranio", "Menta fresca"],
    base: ["Cedro de Virginia", "Vetiver", "Almizcle blanco"],
    accordColors: ["#D2B573", "#B8922A", "#7D6224"],
    accordNames: ["Cítrico Luminoso", "Aromático Fino", "Madera Seca"],
    elixir: { primary: "#E4D7A8", secondary: "#A98B33", glow: "rgba(210,181,115,0.42)" },
    climates: ["calor", "templado", "todo"],
    occasions: ["dia", "oficina", "diario"],
    sensations: ["fresco", "citrico", "limpio", "aromatico", "elegante", "calor"],
    intensity: "moderada",
    mood: "Luminoso y despejado",
    tagline: (n) => `${n} iluminado con cítricos de primera hora.`,
    description: (t, h, b) =>
      `La salida de ${t.toLowerCase()} abre un aire limpio y luminoso que se ordena en ${h.toLowerCase()}. El fondo de ${b.toLowerCase()} sostiene una estela fresca, nítida y perfectamente vestida.`,
    christmas: (n) =>
      `Escena de la Mañana Dorada: ${n} para quien despierta la casa con luz, orden y una sonrisa tranquila.`,
  },
  {
    key: "floral-rosado",
    top: ["Pera de agua", "Mandarina dulce", "Guisante de olor"],
    heart: ["Peonía rosada", "Rosa de Damasco", "Jazmín Sambac"],
    base: ["Almizcle rosa", "Vainilla suave", "Sándalo blanco"],
    accordColors: ["#D8A39D", "#C98FA0", "#D2B573"],
    accordNames: ["Floral Rosado", "Pétalo de Seda", "Almizcle Cálido"],
    elixir: { primary: "#EDC9C8", secondary: "#B87F86", glow: "rgba(232,191,192,0.44)" },
    climates: ["templado", "calor", "todo"],
    occasions: ["dia", "cita", "diario"],
    sensations: ["floral", "rosa", "femenino", "romantico", "tierno", "suave"],
    intensity: "moderada",
    mood: "Romántico y sutil",
    tagline: (n) => `${n} con la textura de un pétalo recién abierto.`,
    description: (t, h, b) =>
      `${t} despide una luz frutal que entrega paso a ${h.toLowerCase()}. ${b} deja la piel envuelta en una suavidad rosa, casi textil.`,
    christmas: (n) =>
      `Escena del Jardín Invernal: ${n} para regalar ternura, elegancia y una memoria de flores que no se marchita.`,
  },
  {
    key: "floral-blanco",
    top: ["Bergamota", "Flor de azahar", "Naranja siciliana"],
    heart: ["Jazmín Grandiflorum", "Nardo", "Ylang-Ylang"],
    base: ["Almizcle dorado", "Vainilla", "Cedro"],
    accordColors: ["#D2B573", "#E8D8A8", "#B8922A"],
    accordNames: ["Floral Blanco", "Solar Dorado", "Ámbar Suave"],
    elixir: { primary: "#F2E3B4", secondary: "#B6912F", glow: "rgba(226,193,107,0.46)" },
    climates: ["templado", "calor", "todo"],
    occasions: ["dia", "gala", "oficina", "cita"],
    sensations: ["floral", "elegante", "clasico", "luminoso", "femenino", "sofisticado"],
    intensity: "intensa",
    mood: "Radiante y solemne",
    tagline: (n) => `${n} bañado por la luz del mediodía.`,
    description: (t, h, b) =>
      `${t} abre con una claridad cálida que se transforma en ${h.toLowerCase()}. ${b} confiere una estela dorada, de gesto noble y celebración.`,
    christmas: (n) =>
      `Escena de la Dama Dorada: ${n} como tributo a quien ilumina cada salón de diciembre.`,
  },
  {
    key: "amaderado-especiado",
    top: ["Pimienta negra", "Nuez moscada", "Bergamota"],
    heart: ["Jengibre", "Café arábica", "Cardamomo"],
    base: ["Cedro", "Ámbar cálido", "Pachulí", "Vainilla seca"],
    accordColors: ["#9E7B2F", "#8F6F2A", "#B8922A"],
    accordNames: ["Especiado Oscuro", "Madera Noble", "Ámbar Cálido"],
    elixir: { primary: "#B68C4B", secondary: "#5F4518", glow: "rgba(184,146,42,0.44)" },
    climates: ["frio", "templado"],
    occasions: ["noche", "cita", "gala"],
    sensations: ["especiado", "amaderado", "intenso", "noche", "masculino", "calido"],
    intensity: "intensa",
    mood: "Contundente y sereno",
    tagline: (n) => `${n} forjado en madera y especias oscuras.`,
    description: (t, h, b) =>
      `${t} muerde con carácter antes de abrirse a ${h.toLowerCase()}. El fondo de ${b.toLowerCase()} construye una presencia cálida, imponente y duradera.`,
    christmas: (n) =>
      `Escena del Salón Encendido: ${n} para sobremesas largas, conversación baja y luz de fuego.`,
  },
  {
    key: "gourmand",
    top: ["Mandarina", "Cereza negra", "Pétalos azucarados"],
    heart: ["Praliné", "Cacao puro", "Canela de Ceilán"],
    base: ["Vainilla Bourbon", "Haba Tonka", "Benjuí de Siam"],
    accordColors: ["#D2A14A", "#C4772B", "#B8922A"],
    accordNames: ["Dulce Gourmand", "Cacao Caliente", "Vainilla Balsámica"],
    elixir: { primary: "#D9A765", secondary: "#7A4A18", glow: "rgba(208,134,52,0.5)" },
    climates: ["frio", "templado"],
    occasions: ["noche", "cita", "diario"],
    sensations: ["dulce", "vainilla", "gourmand", "chocolate", "calido", "envolvente"],
    intensity: "intensa",
    mood: "Goloso y reconfortante",
    tagline: (n) => `${n} dulce como la sobremesa de diciembre.`,
    description: (t, h, b) =>
      `${t} entrega una apertura jugosa que se espesa en ${h.toLowerCase()}. ${b} sella la composición con una calidez de repostería fina, sin saturar.`,
    christmas: (n) =>
      `Escena del Postre de Fiesta: ${n} para envolver en dulzura, calidez y celebración familiar.`,
  },
  {
    key: "acuatico-verde",
    top: ["Bergamota fresca", "Menta fresca", "Notas verdes"],
    heart: ["Té verde", "Lirio de los valles", "Jacinto"],
    base: ["Almizcle mineral", "Sándalo", "Petitgrain"],
    accordColors: ["#9CB4BE", "#8FA68E", "#C9B99A"],
    accordNames: ["Acuático Fresco", "Té Verde", "Almizcle Mineral"],
    elixir: { primary: "#C6D6DC", secondary: "#6E8792", glow: "rgba(154,190,206,0.42)" },
    climates: ["calor", "templado", "todo"],
    occasions: ["dia", "oficina", "diario"],
    sensations: ["fresco", "acuatico", "limpio", "verde", "calor", "diario"],
    intensity: "sutil",
    mood: "Refrescante y ligero",
    tagline: (n) => `${n} fresco como una ventana abierta en verano.`,
    description: (t, h, b) =>
      `${t} ofrece una claridad acuática inmediata que se asienta en ${h.toLowerCase()}. ${b} acompaña la piel sin imponerse, con una limpieza casi textil.`,
    christmas: (n) =>
      `Escena del Aire de la Mañana: ${n} para quien prefiere la frescura silenciosa y el orden interior.`,
  },
  {
    key: "oriental-ambar",
    top: ["Azafrán rojo", "Bergamota", "Pimienta rosa"],
    heart: ["Ámbar dorado", "Melón dulce", "Notas golosas"],
    base: ["Ámbar gris", "Maderas preciosas", "Almizcle blanco"],
    accordColors: ["#C8923B", "#B53838", "#B8922A"],
    accordNames: ["Azafrán Cálido", "Ámbar Mineral", "Madera Preciosa"],
    elixir: { primary: "#D4A154", secondary: "#7C4B1E", glow: "rgba(200,146,59,0.5)" },
    climates: ["frio", "templado", "calor", "todo"],
    occasions: ["noche", "gala", "cita", "dia"],
    sensations: ["exclusivo", "ambar", "azafran", "nicho", "lujo", "unisex", "noche"],
    intensity: "intensa",
    mood: "Hipnótico y mineral",
    tagline: (n) => `${n} como un cristal caliente sobre piedra fría.`,
    description: (t, h, b) =>
      `${t} abre con un contraste especiado que se vuelve ${h.toLowerCase()}. ${b} deja un halo mineral, precioso y difícil de olvidar.`,
    christmas: (n) =>
      `Escena del Cristal Rojo: ${n} como regalo cumbre para quienes buscan algo verdaderamente singular.`,
  },
  {
    key: "cuero-ahumado",
    top: ["Pimienta negra", "Limón", "Bergamota"],
    heart: ["Abedul ahumado", "Tabaco rubio", "Iris"],
    base: ["Musgo de roble", "Cuero fino", "Ámbar gris"],
    accordColors: ["#6E5B3B", "#8C7438", "#B8922A"],
    accordNames: ["Ahumado Cuero", "Madera Húmeda", "Musgo Noble"],
    elixir: { primary: "#9C8963", secondary: "#453A24", glow: "rgba(146,126,86,0.42)" },
    climates: ["frio", "templado"],
    occasions: ["noche", "gala", "cita"],
    sensations: ["ahumado", "cuero", "amaderado", "masculino", "noche", "diferente"],
    intensity: "intensa",
    mood: "Misterioso y profundo",
    tagline: (n) => `${n} ahumado bajo una luz baja.`,
    description: (t, h, b) =>
      `${t} entra con una tensión seca que se profundiza en ${h.toLowerCase()}. ${b} dibuja una estela de cuero noble, húmeda y magnética.`,
    christmas: (n) =>
      `Escena de la Biblioteca Antigua: ${n} para almas introspectivas, curiosas y amantes del silencio.`,
  },
  {
    key: "almizclado-piel",
    top: ["Ciruela rosada", "Fresia", "Almizcle cremoso"],
    heart: ["Raíz de lirio", "Praliné blanco", "Flor de peral"],
    base: ["Almizcle de piel", "Absoluto de vainilla", "Madera de cachemira"],
    accordColors: ["#D8CFC2", "#C8A878", "#B69F7E"],
    accordNames: ["Almizcle Piel", "Vainilla Moderna", "Cachemira Suave"],
    elixir: { primary: "#E8DAC4", secondary: "#B09471", glow: "rgba(232,218,196,0.42)" },
    climates: ["templado", "frio", "todo"],
    occasions: ["diario", "dia", "cita", "noche"],
    sensations: ["limpio", "suave", "vainilla", "cremoso", "intimo", "versatil"],
    intensity: "moderada",
    mood: "Íntimo y sedoso",
    tagline: (n) => `${n} que se funde con tu propia piel.`,
    description: (t, h, b) =>
      `${t} tiene una suavidad casi táctil que florece en ${h.toLowerCase()}. ${b} se integra a la piel dejando una sensación de limpieza cálida.`,
    christmas: (n) =>
      `Escena de la Piel de Seda: ${n} para regalar cercanía, calma y una elegancia discreta.`,
  },
  {
    key: "frutal-tropical",
    top: ["Piña imperial", "Pera jugosa", "Melón dulce"],
    heart: ["Frutas tropicales", "Orquídea imperial", "Heliotropo"],
    base: ["Vainilla batida", "Almizcle rosado", "Sándalo blanco"],
    accordColors: ["#D9A738", "#E2A6B4", "#D2B573"],
    accordNames: ["Frutal Tropical", "Floral Dulce", "Vainilla Cremosa"],
    elixir: { primary: "#E7B96B", secondary: "#B76F3B", glow: "rgba(223,177,68,0.48)" },
    climates: ["calor", "templado", "todo"],
    occasions: ["dia", "cita", "diario", "noche"],
    sensations: ["frutal", "dulce", "tropical", "alegre", "juvenil", "calor"],
    intensity: "moderada",
    mood: "Exuberante y alegre",
    tagline: (n) => `${n} jugoso bajo un sol tropical.`,
    description: (t, h, b) =>
      `${t} estalla con una energía frutal que se vuelve ${h.toLowerCase()}. ${b} deja una estela dulce, radiante y llena de color.`,
    christmas: (n) =>
      `Escena del Verano Eterno: ${n} para quienes llevan el calor de Honduras en la piel, incluso en diciembre.`,
  },
  {
    key: "vetiver-terroso",
    top: ["Toronja rosada", "Bergamota", "Resina de elemí"],
    heart: ["Vetiver", "Notas amaderadas", "Jazmín"],
    base: ["Almizcle", "Pachulí", "Ámbar gris"],
    accordColors: ["#8C7438", "#7A6345", "#9E8455"],
    accordNames: ["Vetiver Seco", "Madera Terrosa", "Almizcle Terroso"],
    elixir: { primary: "#B2A47E", secondary: "#5E5236", glow: "rgba(150,138,102,0.4)" },
    climates: ["calor", "templado", "todo"],
    occasions: ["dia", "oficina", "diario", "cita"],
    sensations: ["amaderado", "terroso", "elegante", "limpio", "oficina", "calor"],
    intensity: "moderada",
    mood: "Terroso y refinado",
    tagline: (n) => `${n} con raíces profundas y luz alta.`,
    description: (t, h, b) =>
      `${t} abre con una tensión cítrica que se seca en ${h.toLowerCase()}. ${b} garantiza una estela elegante, terrosa y perfectamente equilibrada.`,
    christmas: (n) =>
      `Escena de la Tierra Después de la Lluvia: ${n} para quienes aprecian la sobriedad con carácter.`,
  },
  {
    key: "floral-violeta",
    top: ["Kumquat", "Lima suave", "Membrillo"],
    heart: ["Raíz de lirio (Iris)", "Violeta", "Jazmín"],
    base: ["Vainilla cremosa", "Almizcle", "Sándalo"],
    accordColors: ["#9E7E96", "#C8A5B8", "#D2B573"],
    accordNames: ["Violeta Empolvada", "Iris Fino", "Vainilla Sedosa"],
    elixir: { primary: "#C3A7BE", secondary: "#6C4E66", glow: "rgba(168,130,160,0.42)" },
    climates: ["frio", "templado"],
    occasions: ["noche", "cita", "diario"],
    sensations: ["atalcado", "elegante", "suave", "nostalgico", "femenino", "misterioso"],
    intensity: "moderada",
    mood: "Nostálgico y poético",
    tagline: (n) => `${n} empolvado como un tocador antiguo.`,
    description: (t, h, b) =>
      `${t} ofrece una apertura cítrica breve que se transforma en ${h.toLowerCase()}. ${b} conserva la nostalgia en una piel cálida y cremosa.`,
    christmas: (n) =>
      `Escena del Tocador de Medianoche: ${n} para regalar poesía, delicadeza y un toque de eternidad.`,
  },
  {
    key: "resina-balsamica",
    top: ["Ládano de España", "Naranja amarga sutil"],
    heart: ["Lavandín", "Canela suave", "Incienso suave"],
    base: ["Benjuí de Siam", "Ámbar dorado", "Vainilla", "Haba Tonka"],
    accordColors: ["#C88B2E", "#9E6420", "#D2B573"],
    accordNames: ["Ámbar Resinoso", "Vainilla Balsámica", "Incienso Cálido"],
    elixir: { primary: "#D18D32", secondary: "#6E3E12", glow: "rgba(209,141,50,0.48)" },
    climates: ["frio", "templado"],
    occasions: ["noche", "gala", "cita"],
    sensations: ["ambar", "vainilla", "envolvente", "noche", "calido", "resinoso"],
    intensity: "intensa",
    mood: "Profundo y ceremonial",
    tagline: (n) => `${n} con la calidez de una resina milenaria.`,
    description: (t, h, b) =>
      `${t} despide una densidad resinosa que se ordena en ${h.toLowerCase()}. ${b} permanece como un abrigo balsámico de larguísima duración.`,
    christmas: (n) =>
      `Escena de la Ópera de Invierno: ${n} para noches de gala, brindis y celebraciones inolvidables.`,
  },
  {
    key: "verde-aromatico",
    top: ["Notas verdes frescas", "Menta fresca", "Petitgrain"],
    heart: ["Gálbano", "Té verde", "Geranio"],
    base: ["Vetiver", "Cedro", "Almizcle mineral"],
    accordColors: ["#8FA68E", "#587250", "#C9B99A"],
    accordNames: ["Verde Aromático", "Hierba Fina", "Madera Húmeda"],
    elixir: { primary: "#B9CBA6", secondary: "#5B7350", glow: "rgba(142,178,120,0.4)" },
    climates: ["calor", "templado", "todo"],
    occasions: ["dia", "oficina", "diario"],
    sensations: ["verde", "aromatico", "fresco", "limpio", "natural", "calor"],
    intensity: "sutil",
    mood: "Natural y fresco",
    tagline: (n) => `${n} verde como un jardín después de la lluvia.`,
    description: (t, h, b) =>
      `${t} abre con una verdor crujiente que se apoya en ${h.toLowerCase()}. ${b} conserva la sensación de naturaleza fresca durante toda la jornada.`,
    christmas: (n) =>
      `Escena del Jardín Secreto: ${n} para quienes encuentran belleza en lo sencillo y lo verdadero.`,
  },
];

// ---------------------------------------------------------------------------
// 2. Familias de referencia reales, agrupadas por las 8 casas del catálogo
// ---------------------------------------------------------------------------

interface FamilySeed {
  brandId: string;
  brandName: string;
  category: CategoryId;
  line: string;
  accent: string;
  gender: GenderId;
}

const FAMILIES: FamilySeed[] = [
  // Christian Dior · Diseñador
  { brandId: "dior", brandName: "Christian Dior", category: "disenador", line: "Sauvage", accent: "citrico-aromatico", gender: "el" },
  { brandId: "dior", brandName: "Christian Dior", category: "disenador", line: "Miss Dior", accent: "floral-rosado", gender: "ella" },
  { brandId: "dior", brandName: "Christian Dior", category: "disenador", line: "J'adore", accent: "floral-blanco", gender: "ella" },
  { brandId: "dior", brandName: "Christian Dior", category: "disenador", line: "Dior Homme", accent: "almizclado-piel", gender: "el" },
  { brandId: "dior", brandName: "Christian Dior", category: "disenador", line: "Fahrenheit", accent: "vetiver-terroso", gender: "el" },
  { brandId: "dior", brandName: "Christian Dior", category: "disenador", line: "Poison", accent: "floral-violeta", gender: "ella" },
  // Chanel · Diseñador
  { brandId: "chanel", brandName: "Chanel", category: "disenador", line: "N°5", accent: "floral-blanco", gender: "ella" },
  { brandId: "chanel", brandName: "Chanel", category: "disenador", line: "Bleu de Chanel", accent: "citrico-aromatico", gender: "el" },
  { brandId: "chanel", brandName: "Chanel", category: "disenador", line: "Chance", accent: "floral-rosado", gender: "ella" },
  { brandId: "chanel", brandName: "Chanel", category: "disenador", line: "Coco Mademoiselle", accent: "floral-rosado", gender: "ella" },
  { brandId: "chanel", brandName: "Chanel", category: "disenador", line: "Allure", accent: "amaderado-especiado", gender: "el" },
  { brandId: "chanel", brandName: "Chanel", category: "disenador", line: "Nº19", accent: "verde-aromatico", gender: "unisex" },
  // Lattafa · Árabe
  { brandId: "lattafa", brandName: "Lattafa", category: "arabe", line: "Khamrah", accent: "gourmand", gender: "unisex" },
  { brandId: "lattafa", brandName: "Lattafa", category: "arabe", line: "Yara", accent: "frutal-tropical", gender: "ella" },
  { brandId: "lattafa", brandName: "Lattafa", category: "arabe", line: "Asad", accent: "amaderado-especiado", gender: "el" },
  { brandId: "lattafa", brandName: "Lattafa", category: "arabe", line: "Ana Abiyedh", accent: "almizclado-piel", gender: "unisex" },
  { brandId: "lattafa", brandName: "Lattafa", category: "arabe", line: "Qaed", accent: "oriental-ambar", gender: "unisex" },
  { brandId: "lattafa", brandName: "Lattafa", category: "arabe", line: "Bade'e Al Oud", accent: "resina-balsamica", gender: "unisex" },
  // Al Haramain · Árabe
  { brandId: "al-haramain", brandName: "Al Haramain", category: "arabe", line: "Amber Oud", accent: "oriental-ambar", gender: "unisex" },
  { brandId: "al-haramain", brandName: "Al Haramain", category: "arabe", line: "L'Aventure", accent: "vetiver-terroso", gender: "el" },
  { brandId: "al-haramain", brandName: "Al Haramain", category: "arabe", line: "Junoon", accent: "floral-violeta", gender: "ella" },
  { brandId: "al-haramain", brandName: "Al Haramain", category: "arabe", line: "Signature", accent: "amaderado-especiado", gender: "unisex" },
  { brandId: "al-haramain", brandName: "Al Haramain", category: "arabe", line: "Connoisseur", accent: "cuero-ahumado", gender: "el" },
  { brandId: "al-haramain", brandName: "Al Haramain", category: "arabe", line: "Attar", accent: "resina-balsamica", gender: "unisex" },
  // Maison Francis Kurkdjian · Nicho
  { brandId: "mfk", brandName: "Maison Francis Kurkdjian", category: "nicho", line: "Baccarat Rouge", accent: "oriental-ambar", gender: "unisex" },
  { brandId: "mfk", brandName: "Maison Francis Kurkdjian", category: "nicho", line: "Grand Soir", accent: "resina-balsamica", gender: "unisex" },
  { brandId: "mfk", brandName: "Maison Francis Kurkdjian", category: "nicho", line: "Gentle Fluidity", accent: "almizclado-piel", gender: "unisex" },
  { brandId: "mfk", brandName: "Maison Francis Kurkdjian", category: "nicho", line: "Oud Satin", accent: "cuero-ahumado", gender: "unisex" },
  { brandId: "mfk", brandName: "Maison Francis Kurkdjian", category: "nicho", line: "À la Rose", accent: "floral-rosado", gender: "ella" },
  { brandId: "mfk", brandName: "Maison Francis Kurkdjian", category: "nicho", line: "L'Homme", accent: "citrico-aromatico", gender: "el" },
  // Creed · Nicho
  { brandId: "creed", brandName: "Creed", category: "nicho", line: "Aventus", accent: "frutal-tropical", gender: "el" },
  { brandId: "creed", brandName: "Creed", category: "nicho", line: "Green Irish Tweed", accent: "verde-aromatico", gender: "el" },
  { brandId: "creed", brandName: "Creed", category: "nicho", line: "Silver Mountain", accent: "acuatico-verde", gender: "unisex" },
  { brandId: "creed", brandName: "Creed", category: "nicho", line: "Millesime", accent: "oriental-ambar", gender: "unisex" },
  { brandId: "creed", brandName: "Creed", category: "nicho", line: "Carmina", accent: "floral-rosado", gender: "ella" },
  { brandId: "creed", brandName: "Creed", category: "nicho", line: "Royal Oud", accent: "cuero-ahumado", gender: "el" },
  // Ariana Grande · Celebridad
  { brandId: "ariana-grande", brandName: "Ariana Grande", category: "celebridad", line: "Cloud", accent: "gourmand", gender: "ella" },
  { brandId: "ariana-grande", brandName: "Ariana Grande", category: "celebridad", line: "Mod", accent: "almizclado-piel", gender: "ella" },
  { brandId: "ariana-grande", brandName: "Ariana Grande", category: "celebridad", line: "R.E.M.", accent: "floral-violeta", gender: "unisex" },
  { brandId: "ariana-grande", brandName: "Ariana Grande", category: "celebridad", line: "Thank U", accent: "floral-rosado", gender: "ella" },
  { brandId: "ariana-grande", brandName: "Ariana Grande", category: "celebridad", line: "God is a Woman", accent: "frutal-tropical", gender: "ella" },
  { brandId: "ariana-grande", brandName: "Ariana Grande", category: "celebridad", line: "Sweet Like Candy", accent: "gourmand", gender: "ella" },
  // Billie Eilish · Celebridad
  { brandId: "billie-eilish", brandName: "Billie Eilish", category: "celebridad", line: "Eilish", accent: "gourmand", gender: "ella" },
  { brandId: "billie-eilish", brandName: "Billie Eilish", category: "celebridad", line: "Eilish No.2", accent: "cuero-ahumado", gender: "unisex" },
  { brandId: "billie-eilish", brandName: "Billie Eilish", category: "celebridad", line: "Eilish No.3", accent: "floral-violeta", gender: "ella" },
  { brandId: "billie-eilish", brandName: "Billie Eilish", category: "celebridad", line: "Your Turn", accent: "amaderado-especiado", gender: "el" },
  { brandId: "billie-eilish", brandName: "Billie Eilish", category: "celebridad", line: "Ocean Eyes", accent: "acuatico-verde", gender: "unisex" },
  { brandId: "billie-eilish", brandName: "Billie Eilish", category: "celebridad", line: "Amber", accent: "resina-balsamica", gender: "unisex" },
];

// ---------------------------------------------------------------------------
// 3. Descriptores evocativos que combinan con el nombre de cada familia
// ---------------------------------------------------------------------------

const DESCRIPTORS = [
  "Bruma Alpina", "Cedro Nocturno", "Ámbar Solar", "Pétalo de Seda",
  "Bosque Dorado", "Niebla Azul", "Rosa de Medianoche", "Luz de Atardecer",
  "Cristal Marino", "Aurora Violeta", "Terciopelo", "Humo de Madera",
  "Jardín Secreto", "Marea de Oro", "Piel de Luna", "Especias del Desierto",
  "Lluvia de Oro", "Bruma Silvestre", "Néctar Solar", "Nieve de Ámbar",
  "Brisa Marina", "Raíz de Iris", "Dátil Real", "Resina Fina",
  "Cacao Suave", "Pimienta Fría", "Flor de Humo", "Cielo Estrellado",
  "Cedro Blanco", "Arena Dorada", "Vetiver de Montaña", "Oro Líquido",
  "Pétalo Eléctrico", "Musgo Lunar", "Cardamomo Real", "Vainilla Antigua",
  "Tierra Mojada", "Almizcle Cristal", "Bosque de Plata", "Sol de Invierno",
];

// ---------------------------------------------------------------------------
// 4. Generador determinista (mulberry32) para resultados estables
// ---------------------------------------------------------------------------

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildAccords(accent: AccentProfile, rnd: () => number): Accord[] {
  return accent.accordNames.flatMap((name, i) => {
    // El PRNG se consume una vez por acorde y en el mismo orden que antes de
    // esta guarda, para no alterar la secuencia determinista del generador.
    const level = Math.round(72 + rnd() * 26 - i * 4);
    const color = accent.accordColors[i];
    // `accordNames` y `accordColors` son tuplas de tres, así que el color
    // siempre existe; la rama vacía es inalcanzable.
    if (color === undefined) return [];
    return [{ name, level, color }];
  });
}

/** Numerales romanos para el sufijo de nombres repetidos (Fase 5). */
const NUMERALES_ROMANOS = [
  "",
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
] as const;

/**
 * Expande el catálogo semilla hasta el número indicado de fragancias.
 * Las 24 firmadas se mantienen al inicio y las nuevas se generan por familias.
 */
export function buildExpandedCatalog(
  seed: Perfume[],
  target = 500,
): Perfume[] {
  const out: Perfume[] = [];
  const needed = Math.max(0, target - seed.length);
  let n = seed.length + 1;
  // Contabilidad de nombres únicos (Fase 5): se arranca con los nombres de las
  // firmadas para que ninguna generada los repita tampoco.
  const nombresVistos = new Set(seed.map((p) => p.name));
  const repeticiones = new Map<string, number>();

  for (let i = 0; i < needed; i++) {
    const rnd = mulberry32(i * 7919 + 13);
    const family = FAMILIES[i % FAMILIES.length];
    // FAMILIES, ACCENTS y DESCRIPTORS son constantes no vacías del módulo, así
    // que todas las guardas de este bucle son inalcanzables. Están colocadas de
    // modo que el orden de consumo del PRNG (descriptor → top → heart → base →
    // acordes) no cambie, y por tanto el catálogo generado siga siendo idéntico.
    if (!family) continue;
    const accent = ACCENTS.find((a) => a.key === family.accent) ?? ACCENTS[0];
    if (!accent) continue;
    const descriptor =
      DESCRIPTORS[(i * 3 + Math.floor(rnd() * DESCRIPTORS.length)) % DESCRIPTORS.length];
    if (!descriptor) continue;

    const name = `${family.line} ${descriptor}`;
    // Nombres únicos en el catálogo expandido (Fase 5): el generador combina
    // líneas fijas con descriptores finitos y el par puede repetirse (48 de
    // 500 medidos). Desde la segunda ocurrencia se añade un sufijo editorial
    // con la tipografía de la maison («· II», «· III»). Es contabilidad pura:
    // no consume PRNG ni altera orden, ids ni ningún otro campo, y el sufijo
    // fluye también a la prosa que cita el nombre para que nada quede a medias.
    const veces = repeticiones.get(name) ?? 0;
    repeticiones.set(name, veces + 1);
    const nombreUnico = nombresVistos.has(name)
      ? `${name} · ${NUMERALES_ROMANOS[veces + 1] ?? String(veces + 1)}`
      : name;
    nombresVistos.add(nombreUnico);
    const top = accent.top[Math.floor(rnd() * accent.top.length)];
    const heart = accent.heart[Math.floor(rnd() * accent.heart.length)];
    const base = accent.base[Math.floor(rnd() * accent.base.length)];
    if (!top || !heart || !base) continue;

    // Segunda nota de cada estrato: la siguiente en el ciclo del perfil.
    const topSecond =
      accent.top[(accent.top.indexOf(top) + 1) % accent.top.length];
    const heartSecond =
      accent.heart[(accent.heart.indexOf(heart) + 1) % accent.heart.length];
    const baseSecond =
      accent.base[(accent.base.indexOf(base) + 1) % accent.base.length];
    if (!topSecond || !heartSecond || !baseSecond) continue;

    out.push({
      id: `ke-${String(n).padStart(3, "0")}`,
      code: `KE · ${String(n).padStart(2, "0")}`,
      name: nombreUnico,
      inspirationRef: `Inspiración en la familia ${family.line} de ${family.brandName}`,
      brandId: family.brandId,
      brandName: family.brandName,
      category: family.category,
      gender: family.gender,
      tagline: accent.tagline(nombreUnico),
      description: accent.description(top, heart, base),
      christmasScene: accent.christmas(nombreUnico),
      pyramid: {
        top: [top, topSecond],
        heart: [heart, heartSecond],
        base: [base, baseSecond],
      },
      accords: buildAccords(accent, rnd),
      elixir: accent.elixir,
      climates: accent.climates,
      occasions: accent.occasions,
      sensations: accent.sensations,
      intensity: accent.intensity,
    });
    n++;
  }

  return out;
}

/** Cuatro familias de vitrina para la galería del Gabinete. */
export const CABINET_FAMILIES = [
  { key: "disenador", label: "Alta Costura", roman: "I" },
  { key: "arabe", label: "Oriente", roman: "II" },
  { key: "nicho", label: "Autor", roman: "III" },
  { key: "celebridad", label: "Íconos", roman: "IV" },
] as const;
