// ==========================================================================
// KREM · ESSENTÍA — ILUSTRADOR ARTESANAL DE FRASCOS EN SVG POR CATEGORÍA
// 4 arquitecturas de cristal y tapas únicas · Sin imágenes externas
// ==========================================================================

import React, { useId } from 'react';
import type { Perfume } from '../data/catalog';

interface PerfumeBottleSVGProps {
  perfume: Perfume;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showVapor?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 88, height: 128 },
  md: { width: 146, height: 210 },
  lg: { width: 210, height: 298 },
  xl: { width: 256, height: 360 },
};

export const PerfumeBottleSVG: React.FC<PerfumeBottleSVGProps> = ({
  perfume,
  size = 'md',
  showVapor = false,
  className = '',
}) => {
  const rawId = useId().replace(/:/g, '');
  const uid = `bottle-${perfume.id}-${rawId}`;
  const dims = SIZE_MAP[size];

  const { primary, secondary } = perfume.elixir;

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      {/* Halo cromático detrás del cristal */}
      <div
        aria-hidden="true"
        className="absolute rounded-full pointer-events-none blur-2xl opacity-70 transition-all duration-700"
        style={{
          width: dims.width * 0.85,
          height: dims.height * 0.62,
          background: `radial-gradient(circle, ${perfume.elixir.glow} 0%, transparent 72%)`,
        }}
      />

      <svg
        width={dims.width}
        height={dims.height}
        viewBox="0 0 200 280"
        fill="none"
        role="img"
        aria-label={`Ilustración de referencia del frasco ${perfume.name}, categoría ${perfume.category}`}
        className="relative z-10 overflow-visible"
      >
        <defs>
          {/* Degradado del elixir interior */}
          <linearGradient id={`${uid}-elixir`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={primary} stopOpacity="0.88" />
            <stop offset="55%" stopColor={primary} stopOpacity="0.95" />
            <stop offset="100%" stopColor={secondary} stopOpacity="0.98" />
          </linearGradient>

          {/* Oro bruñido para cuello, tapa y placa */}
          <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7D6224" />
            <stop offset="32%" stopColor="#E6CE88" />
            <stop offset="56%" stopColor="#B8922A" />
            <stop offset="82%" stopColor="#F2DF9E" />
            <stop offset="100%" stopColor="#7A5D1E" />
          </linearGradient>

          {/* Cristal exterior con refracción */}
          <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
            <stop offset="18%" stopColor="#FFFFFF" stopOpacity="0.14" />
            <stop offset="82%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.42" />
          </linearGradient>

          {/* Brillo especular vertical */}
          <linearGradient id={`${uid}-shine`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Etiqueta de papel marfil */}
          <linearGradient id={`${uid}-label`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAF6EE" />
            <stop offset="100%" stopColor="#EAE0CC" />
          </linearGradient>
        </defs>

        {/* Sombra proyectada y halo dorado de candileja en la tarima */}
        <ellipse cx="100" cy="264" rx="60" ry="8.5" fill="rgba(20, 17, 12, 0.28)" />
        <ellipse
          cx="100"
          cy="264"
          rx="46"
          ry="5.5"
          fill="none"
          stroke={`url(#${uid}-gold)`}
          strokeWidth="0.9"
          strokeOpacity="0.48"
        />
        <ellipse cx="100" cy="264" rx="34" ry="4" fill="rgba(20, 17, 12, 0.24)" />

        {/* Bruma de vapor de perfume opcional */}
        {showVapor && (
          <g className="animate-vapor" opacity="0.65">
            <path
              d="M72 42 C58 26, 76 12, 66 -2"
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeDasharray="3 4"
            />
            <path
              d="M128 38 C142 22, 124 8, 136 -6"
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeDasharray="3 4"
            />
            <circle cx="64" cy="14" r="2" fill="#D2B573" />
            <circle cx="136" cy="10" r="1.8" fill="#D2B573" />
          </g>
        )}

        {/* ================================================================
            1. CATEGORÍA DISEÑADOR: Prisma parisino biselado + tapa esmeralda
           ================================================================ */}
        {perfume.category === 'disenador' && (
          <g>
            {/* Tapa octogonal tallada como cristal esmeralda */}
            <polygon
              points="76,22 124,22 134,34 134,54 124,64 76,64 66,54 66,34"
              fill={`url(#${uid}-glass)`}
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.8"
            />
            <polygon
              points="82,28 118,28 126,37 126,51 118,58 82,58 74,51 74,37"
              fill="rgba(255,255,255,0.22)"
              stroke={`url(#${uid}-gold)`}
              strokeWidth="0.9"
            />
            {/* Cuello estriado en oro */}
            <rect x="85" y="64" width="30" height="20" rx="2" fill={`url(#${uid}-gold)`} />
            <line x1="85" y1="71" x2="115" y2="71" stroke="#5A4312" strokeWidth="1" />
            <line x1="85" y1="77" x2="115" y2="77" stroke="#5A4312" strokeWidth="1" />

            {/* Cuerpo exterior de cristal biselado */}
            <polygon
              points="52,84 148,84 160,100 160,244 148,258 52,258 40,244 40,100"
              fill={`url(#${uid}-glass)`}
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.8"
            />
            {/* Cámara interior de elixir */}
            <polygon
              points="57,104 143,104 150,114 150,238 142,247 58,247 50,238 50,114"
              fill={`url(#${uid}-elixir)`}
            />
            {/* Menisco luminoso superior del líquido */}
            <ellipse cx="100" cy="105" rx="44" ry="3.5" fill="rgba(255,255,255,0.38)" />
            {/* Tubo capilar del atomizador */}
            <path d="M100 84 Q101 168 106 244" stroke="rgba(255,255,255,0.52)" strokeWidth="1.4" />
            {/* Reflejo lateral de vidrio grueso */}
            <polygon points="46,102 55,102 55,242 46,236" fill={`url(#${uid}-shine)`} />

            {/* Placa Art Déco de papel y oro */}
            <rect
              x="65"
              y="140"
              width="70"
              height="68"
              fill={`url(#${uid}-label)`}
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.5"
            />
            <rect
              x="69"
              y="144"
              width="62"
              height="60"
              fill="none"
              stroke="#B8922A"
              strokeWidth="0.7"
              strokeOpacity="0.65"
            />
          </g>
        )}

        {/* ================================================================
            2. CATEGORÍA ÁRABE: Ánfora real con cúpula coronada y filigrana
           ================================================================ */}
        {perfume.category === 'arabe' && (
          <g>
            {/* Pináculo y cúpula califal en oro bruñido */}
            <polygon points="100,8 105,20 95,20" fill={`url(#${uid}-gold)`} />
            <path
              d="M78 56 C72 38, 84 22, 100 20 C116 22, 128 38, 122 56 Z"
              fill={`url(#${uid}-gold)`}
              stroke="#6E5219"
              strokeWidth="1.2"
            />
            <ellipse cx="100" cy="57" rx="25" ry="4" fill={`url(#${uid}-gold)`} />
            {/* Collarín labrado */}
            <rect x="84" y="59" width="32" height="22" rx="3" fill={`url(#${uid}-gold)`} />
            <polygon points="100,63 106,70 100,77 94,70" fill="#5A4214" fillOpacity="0.45" />

            {/* Silueta lobulada palaciega */}
            <path
              d="M72 81 H128 C148 92, 162 114, 158 144 C154 176, 150 214, 156 244 L144 258 H56 L44 244 C50 214, 46 176, 42 144 C38 114, 52 92, 72 81 Z"
              fill={`url(#${uid}-glass)`}
              stroke={`url(#${uid}-gold)`}
              strokeWidth="2"
            />
            {/* Elixir interior */}
            <path
              d="M70 102 H130 C145 112, 150 130, 148 152 C145 180, 143 212, 146 239 L137 248 H63 L54 239 C57 212, 55 180, 52 152 C50 130, 55 112, 70 102 Z"
              fill={`url(#${uid}-elixir)`}
            />
            {/* Filigrana geométrica dorada en los hombros */}
            <path
              d="M58 116 Q100 96 142 116"
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.2"
              fill="none"
            />
            <path
              d="M54 234 Q100 220 146 234"
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.2"
              fill="none"
            />
            {/* Tubo capilar */}
            <line x1="100" y1="81" x2="100" y2="244" stroke="rgba(255,255,255,0.42)" strokeWidth="1.3" />
            {/* Reflejo curvo */}
            <path
              d="M54 114 C49 146, 54 196, 58 234"
              stroke={`url(#${uid}-shine)`}
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* Cartela en arco árabe */}
            <path
              d="M68 154 C68 136, 100 128, 100 128 C100 128, 132 136, 132 154 V208 H68 Z"
              fill={`url(#${uid}-label)`}
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.7"
            />
          </g>
        )}

        {/* ================================================================
            3. CATEGORÍA NICHO: Cilindro apotecario francés + esfera de latón
           ================================================================ */}
        {perfume.category === 'nicho' && (
          <g>
            {/* Tapa esférica monolítica de latón */}
            <circle
              cx="100"
              cy="40"
              r="23"
              fill={`url(#${uid}-gold)`}
              stroke="#6B5018"
              strokeWidth="1.3"
            />
            <ellipse cx="92" cy="32" rx="7" ry="4.5" fill="rgba(255,255,255,0.45)" transform="rotate(-24 92 32)" />
            {/* Anillo de cuello apotecario */}
            <rect x="84" y="61" width="32" height="22" rx="2" fill={`url(#${uid}-gold)`} />
            <rect x="78" y="79" width="44" height="6" rx="2" fill={`url(#${uid}-gold)`} />

            {/* Cilindro arquitectónico de fondo grueso */}
            <rect
              x="46"
              y="85"
              width="108"
              height="173"
              rx="14"
              fill={`url(#${uid}-glass)`}
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.7"
            />
            {/* Elixir interior */}
            <rect
              x="54"
              y="106"
              width="92"
              height="136"
              rx="8"
              fill={`url(#${uid}-elixir)`}
            />
            {/* Base gruesa de cristal (punt) */}
            <path
              d="M54 244 Q100 232 146 244 L148 254 H52 Z"
              fill="rgba(255,255,255,0.32)"
            />
            <line x1="100" y1="85" x2="104" y2="240" stroke="rgba(255,255,255,0.5)" strokeWidth="1.3" />
            {/* Reflejo cilíndrico limpio */}
            <rect x="54" y="94" width="10" height="148" rx="5" fill={`url(#${uid}-shine)`} />

            {/* Etiqueta ancha de archivo de perfumería nicho */}
            <rect
              x="56"
              y="136"
              width="88"
              height="74"
              rx="2"
              fill={`url(#${uid}-label)`}
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.4"
            />
            <line x1="62" y1="143" x2="138" y2="143" stroke="#B8922A" strokeWidth="0.8" />
            <line x1="62" y1="203" x2="138" y2="203" stroke="#B8922A" strokeWidth="0.8" />
          </g>
        )}

        {/* ================================================================
            4. CATEGORÍA CELEBRIDAD: Escultura facetada + doble anillo orbital
           ================================================================ */}
        {perfume.category === 'celebridad' && (
          <g>
            {/* Tapa escultural de doble anillo orbital Art Déco */}
            <ellipse
              cx="100"
              cy="40"
              rx="28"
              ry="16"
              transform="rotate(-18 100 40)"
              stroke={`url(#${uid}-gold)`}
              strokeWidth="3"
              fill="none"
            />
            <ellipse
              cx="100"
              cy="40"
              rx="24"
              ry="13"
              transform="rotate(22 100 40)"
              stroke={`url(#${uid}-gold)`}
              strokeWidth="2.2"
              fill="none"
            />
            <polygon points="100,27 111,40 100,53 89,40" fill={`url(#${uid}-gold)`} />

            {/* Cuello cónico moderno */}
            <polygon points="88,60 112,60 118,84 82,84" fill={`url(#${uid}-gold)`} />

            {/* Cuerpo escultural facetado como diamante moderno */}
            <polygon
              points="74,84 126,84 162,134 144,258 56,258 38,134"
              fill={`url(#${uid}-glass)`}
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.8"
            />
            {/* Elixir interior facetado */}
            <polygon
              points="76,102 124,102 152,138 137,246 63,246 48,138"
              fill={`url(#${uid}-elixir)`}
            />
            {/* Líneas de faceta de cristal */}
            <line x1="74" y1="84" x2="62" y2="258" stroke="rgba(255,255,255,0.34)" strokeWidth="1.1" />
            <line x1="126" y1="84" x2="138" y2="258" stroke="rgba(255,255,255,0.24)" strokeWidth="1.1" />
            <polygon points="44,135 74,92 66,246 56,246" fill={`url(#${uid}-shine)`} opacity="0.65" />

            {/* Cartela en rombo truncado */}
            <polygon
              points="100,130 138,168 100,214 62,168"
              fill={`url(#${uid}-label)`}
              stroke={`url(#${uid}-gold)`}
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* ================================================================
            INSCRIPCIÓN EDITORIAL COMÚN EN LA ETIQUETA DEL FRASCO
           ================================================================ */}
        <g textAnchor="middle">
          <text
            x="100"
            y="162"
            fill="#7D6224"
            fontSize="7.5"
            fontFamily="Tenor Sans, sans-serif"
            letterSpacing="2.2"
          >
            K · E
          </text>
          <line x1="82" y1="168" x2="118" y2="168" stroke="#B8922A" strokeWidth="0.7" />
          <text
            x="100"
            y="181"
            fill="#2B2822"
            fontSize="9.5"
            fontWeight="600"
            fontFamily="Cormorant Garamond, Georgia, serif"
          >
            {perfume.code}
          </text>
          <text
            x="100"
            y="194"
            fill="#575146"
            fontSize="6.4"
            fontFamily="Tenor Sans, sans-serif"
            letterSpacing="1.3"
          >
            ESSENTÍA
          </text>
        </g>
      </svg>
    </div>
  );
};
