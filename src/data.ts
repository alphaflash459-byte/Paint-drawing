export interface SubTemplate {
  id: string;
  name: string;
  icon: string;
  svg: string;
}

export interface PaletteColor {
  hex: string;
  name: string;
}

export const paletteColors: PaletteColor[] = [
  // Pastel & Skin tones
  { hex: "#ff8787", name: "ផ្កាឈូកខ្ចី" },   // Soft pink
  { hex: "#ffd8a8", name: "ពណ៌សាច់" },     // Peach/skin
  { hex: "#fff3bf", name: "លឿងខ្ចី" },     // Pale yellow
  { hex: "#b2f2bb", name: "បៃតងស្រាល" },    // Mint green
  { hex: "#a5d8ff", name: "ខៀវខ្ចី" },      // Light blue
  // Vivid & Strong
  { hex: "#ff6b6b", name: "ក្រហមស្រស់" },    // Red
  { hex: "#ff922b", name: "លឿងក្រូច" },    // Orange
  { hex: "#fcc419", name: "លឿងទុំ" },      // Golden yellow
  { hex: "#51cf66", name: "បៃតងស្រស់" },    // Bright green
  { hex: "#339af0", name: "ខៀវស្រស់" },     // Cosmic blue
  // Dark & Classic
  { hex: "#cc5de8", name: "ពណ៌ស្វាយ" },     // Violet
  { hex: "#eebefa", name: "ស្វាយខ្ចី" },    // Light violet
  { hex: "#868e96", name: "ពណ៌ប្រផេះ" },    // Gray
  { hex: "#ffffff", name: "ពណ៌ស" },        // White
  { hex: "#000000", name: "ពណ៌ខ្មៅ" }        // Black
];

export const templates: SubTemplate[] = [
  {
    id: "svg-bunny",
    name: "កូនទន្សាយខ្ជូត (Cute Bunny)",
    icon: "🐰",
    svg: `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="500" height="500" fill="#ffffff"/>
            <g stroke="#1a1a1a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M 305,325 C 290,320 290,295 305,290 C 295,275 320,265 328,278 C 342,270 350,295 338,305 C 348,320 325,335 305,325 Z"/>
                <path d="M 285,320 C 255,300 245,340 230,355 C 215,370 230,390 250,380 C 270,370 295,355 285,320 Z"/>
                <path d="M 165,295 C 150,320 160,350 200,355 C 255,360 290,335 280,295 C 275,275 250,265 220,270 C 190,275 175,285 165,295 Z"/>
                <path d="M 175,310 C 168,325 175,342 200,345 C 220,347 235,335 238,320"/>
                <path d="M 155,330 C 140,320 120,335 125,355 C 128,365 142,365 152,360 C 162,355 162,338 155,330 Z"/>
                <path d="M 235,130 C 170,120 135,180 135,215 C 135,260 170,285 225,285 C 280,285 315,260 315,215 C 315,180 285,125 235,130 Z"/>
                <path d="M 195,140 C 170,75 110,65 150,45 C 210,15 240,120 230,140 Z"/>
                <path d="M 190,125 C 175,85 140,78 165,65 C 200,45 222,110 215,125 Z"/>
                <path d="M 255,135 C 290,110 400,140 430,195 C 450,230 410,240 375,205 C 340,170 295,170 255,135 Z"/>
                <path d="M 275,142 C 305,125 385,150 410,195 C 420,215 395,215 370,190"/>
                <ellipse cx="190" cy="195" rx="14" ry="20" fill="#1a1a1a"/>
                <circle cx="185" cy="188" r="5" fill="#ffffff"/>
                <ellipse cx="250" cy="195" rx="14" ry="20" fill="#1a1a1a"/>
                <circle cx="245" cy="188" r="5" fill="#ffffff"/>
                <ellipse cx="160" cy="230" rx="10" ry="6"/>
                <ellipse cx="280" cy="230" rx="10" ry="6"/>
                <polygon points="216,210 224,210 220,215" fill="#1a1a1a"/>
                <path d="M 212,222 C 212,226 220,228 220,224 C 220,228 228,226 228,222"/>
                <path d="M 125,280 C 110,270 95,290 110,305 C 120,312 135,300 125,280 Z"/>
                <path d="M -10,430 Q 80,410 160,440 T 320,430 T 510,440" stroke-width="5"/>
                <circle cx="60" cy="450" r="15"/>
                <circle cx="60" cy="450" r="5" fill="#1a1a1a"/>
                <circle cx="430" cy="455" r="12"/>
                <path d="M 60,90 C 60,82 68,82 68,90 C 68,98 60,105 60,107 C 60,105 52,98 52,90 C 52,82 60,82 60,90 Z"/>
                <path d="M 420,110 C 420,102 428,102 428,110 C 428,118 420,125 420,127 C 420,125 412,118 412,110 C 412,102 420,102 420,110 Z"/>
            </g>
        </svg>`
  },
  {
    id: "svg-kitty",
    name: "កូនឆ្មាខ្ជូត (Playful Kitten)",
    icon: "🐱",
    svg: `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="500" height="500" fill="#ffffff"/>
            <g stroke="#1a1a1a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M 250,120 C 170,120 140,160 140,210 C 140,270 180,310 250,310 C 320,310 360,270 360,210 C 360,160 330,120 250,120 Z"/>
                <path d="M 155,135 L 110,60 C 105,50 120,45 130,55 L 185,115 Z"/>
                <path d="M 148,110 L 122,70 C 122,70 130,68 135,72 L 168,100"/>
                <path d="M 345,135 L 390,60 C 395,50 380,45 370,55 L 315,115 Z"/>
                <path d="M 352,110 L 378,70 C 378,70 370,68 365,72 L 332,100"/>
                <path d="M 190,305 C 160,330 170,440 170,440 L 330,440 C 330,440 340,330 310,305"/>
                <path d="M 215,350 C 200,350 200,440 215,440 C 230,440 230,350 215,350 Z"/>
                <path d="M 285,350 C 270,350 270,440 285,440 C 300,440 300,350 285,350 Z"/>
                <path d="M 320,410 C 360,400 410,350 400,280 C 390,230 365,220 370,240 C 375,260 380,300 350,350 C 335,375 325,395 320,410 Z"/>
                <circle cx="200" cy="200" r="18" fill="#1a1a1a"/>
                <circle cx="195" cy="195" r="6" fill="#ffffff"/>
                <circle cx="300" cy="200" r="18" fill="#1a1a1a"/>
                <circle cx="295" cy="195" r="6" fill="#ffffff"/>
                <polygon points="245,225 255,225 250,231" fill="#1a1a1a"/>
                <path d="M 242,240 C 242,246 250,248 250,243 C 250,248 258,246 258,240"/>
                <line x1="150" y1="230" x2="90" y2="225"/>
                <line x1="150" y1="242" x2="85" y2="245"/>
                <line x1="350" y1="230" x2="410" y2="225"/>
                <line x1="350" y1="242" x2="415" y2="245"/>
                <circle cx="250" cy="325" r="12" fill="#ffffff"/>
                <circle cx="250" cy="328" r="3" fill="#1a1a1a"/>
            </g>
        </svg>`
  },
  {
    id: "svg-castle",
    name: "ប្រាសាទព្រះនាង (Magic Castle)",
    icon: "🏰",
    svg: `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="500" height="500" fill="#ffffff"/>
            <g stroke="#1a1a1a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M 20,450 L 480,450" stroke-width="6"/>
                <rect x="150" y="250" width="200" height="200"/>
                <path d="M 210,450 L 210,370 C 210,340 290,340 290,370 L 290,450"/>
                <path d="M 150,250 L 150,225 L 180,225 L 180,250 L 210,250 L 210,225 L 240,225 L 240,250 L 260,250 L 260,225 L 290,225 L 290,250 L 320,250 L 320,225 L 350,225 L 350,250"/>
                <rect x="80" y="200" width="70" height="250"/>
                <polygon points="115,80 70,200 160,200"/>
                <rect x="350" y="200" width="70" height="250"/>
                <polygon points="385,80 340,200 430,200"/>
                <rect x="220" y="140" width="60" height="110"/>
                <polygon points="250,30 210,140 290,140"/>
                <rect x="100" y="260" width="30" height="55" rx="10"/>
                <rect x="370" y="260" width="30" height="55" rx="10"/>
                <circle cx="250" cy="180" r="15"/>
                <path d="M 250,30 L 285,45 L 250,60" fill="#ffffff"/>
                <path d="M 115,80 L 140,92 L 115,105" fill="#ffffff"/>
                <path d="M 385,80 L 410,92 L 385,105" fill="#ffffff"/>
                <circle cx="70" cy="70" r="25"/>
                <path d="M 400,60 C 390,60 380,70 380,80 C 370,80 360,90 360,105 C 360,120 375,130 395,130 L 440,130 C 455,130 470,120 470,105 C 470,90 455,80 440,80 C 440,70 420,60 400,60 Z"/>
            </g>
        </svg>`
  },
  {
    id: "svg-dragon",
    name: "នាគរាជហោះហើរ (Happy Dragon)",
    icon: "🐉",
    svg: `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="500" height="500" fill="#ffffff"/>
            <g stroke="#1a1a1a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M 330,340 C 410,360 460,300 450,240 C 440,210 410,210 415,245 C 420,280 390,320 330,340 Z"/>
                <path d="M 445,230 L 460,225 L 448,245" fill="#ffffff"/>
                <path d="M 180,410 C 180,440 210,440 210,410 L 210,360"/>
                <path d="M 290,410 C 290,440 320,440 320,410 L 320,360"/>
                <path d="M 170,280 C 130,360 190,410 250,410 C 310,410 340,350 330,290 C 320,220 230,220 170,280 Z"/>
                <path d="M 190,300 C 160,340 190,390 240,395 C 280,400 310,350 295,310"/>
                <path d="M 180,160 C 110,130 110,230 180,230 C 210,230 240,210 240,180 C 240,130 210,120 180,160 Z"/>
                <path d="M 215,135 Q 240,90 255,100 Q 235,130 220,135 Z" fill="#ffffff"/>
                <path d="M 195,130 Q 210,80 225,90 Q 210,120 198,128 Z" fill="#ffffff"/>
                <path d="M 310,260 C 350,220 390,230 380,200 C 370,170 320,200 290,245" fill="#ffffff"/>
                <path d="M 315,280 C 365,250 400,270 395,245 C 390,220 340,240 305,275" fill="#ffffff"/>
                <polygon points="318,250 335,235 326,265" fill="#ffffff"/>
                <polygon points="334,295 354,285 338,310" fill="#ffffff"/>
                <circle cx="160" cy="175" r="10" fill="#1a1a1a"/>
                <circle cx="157" cy="172" r="3" fill="#ffffff"/>
                <path d="M 130,195 Q 145,210 160,195"/>
                <circle cx="180" cy="200" r="5"/>
                <path d="M 90,190 C 70,170 40,180 30,200 C 20,220 30,240 50,245 C 70,250 90,230 90,190 Z"/>
            </g>
        </svg>`
  },
  {
    id: "svg-rocket",
    name: "យានអវកាស (Space Rocket)",
    icon: "🚀",
    svg: `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="500" height="500" fill="#ffffff"/>
            <g stroke="#1a1a1a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M 250,80 C 180,180 180,320 180,320 L 320,320 C 320,320 320,180 250,80 Z"/>
                <path d="M 210,138 C 230,110 270,110 290,138" fill="#ffffff"/>
                <circle cx="250" cy="210" r="28" fill="#ffffff" stroke-width="4"/>
                <circle cx="250" cy="210" r="20" fill="#ffffff"/>
                <path d="M 180,280 L 120,340 C 110,350 120,360 140,355 L 180,320 Z"/>
                <path d="M 320,280 L 380,340 C 390,350 380,360 360,355 L 320,320 Z"/>
                <path d="M 250,320 L 250,360" stroke-width="5"/>
                <path d="M 200,330 C 190,380 220,440 250,440 C 280,440 310,380 300,330 C 280,350 220,350 200,330 Z" fill="#ffffff"/>
                <path d="M 220,340 Q 250,400 280,340" fill="#ffffff"/>
                <circle cx="410" cy="120" r="20"/>
                <ellipse cx="410" cy="120" rx="35" ry="8" transform="rotate(-15, 410, 120)"/>
                <path d="M 80,100 L 85,115 L 100,115 L 88,125 L 92,140 L 80,130 L 68,140 L 72,125 L 60,115 L 75,115 Z"/>
                <path d="M 400,260 L 403,270 L 413,270 L 405,277 L 408,287 L 400,280 L 392,287 L 395,277 L 387,270 L 397,270 Z"/>
            </g>
        </svg>`
  },
  {
    id: "svg-butterfly",
    name: "មេអំបៅ&ផ្កា (Butterfly & Flower)",
    icon: "🦋",
    svg: `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="500" height="500" fill="#ffffff"/>
            <g stroke="#1a1a1a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M 180,250 Q 180,360 160,460" stroke-width="8"/>
                <path d="M 180,340 Q 250,330 270,300 Q 210,370 178,360" fill="#ffffff"/>
                <path d="M 170,390 Q 90,400 70,430 Q 130,360 164,410" fill="#ffffff"/>
                <circle cx="180" cy="220" r="50" fill="#ffffff" stroke-width="5"/>
                <path d="M 180,170 C 170,130 190,130 180,170" fill="#ffffff"/>
                <path d="M 180,270 C 170,310 190,310 180,270" fill="#ffffff"/>
                <path d="M 130,220 C 90,210 90,230 130,220" fill="#ffffff"/>
                <path d="M 230,220 C 270,210 270,230 230,220" fill="#ffffff"/>
                <path d="M 145,185 Q 115,150 145,185" fill="#ffffff"/>
                <path d="M 215,255 Q 245,290 215,255" fill="#ffffff"/>
                <path d="M 145,255 Q 115,290 145,255" fill="#ffffff"/>
                <path d="M 215,185 Q 245,150 215,185" fill="#ffffff"/>
                <circle cx="165" cy="210" r="6" fill="#1a1a1a"/>
                <circle cx="195" cy="210" r="6" fill="#1a1a1a"/>
                <path d="M 173,225 Q 180,232 187,225"/>
                <ellipse cx="360" cy="180" rx="6" ry="25" fill="#ffffff"/>
                <circle cx="360" cy="150" r="8" fill="#ffffff"/>
                <path d="M 355,142 Q 345,120 335,125"/>
                <path d="M 365,142 Q 375,120 385,125"/>
                <path d="M 355,165 C 310,120 280,160 310,185 C 330,200 355,185 355,165 Z" fill="#ffffff"/>
                <path d="M 355,185 C 320,195 300,220 320,235 C 340,245 355,210 355,185 Z" fill="#ffffff"/>
                <path d="M 365,165 C 410,120 440,160 410,185 C 390,200 365,185 365,165 Z" fill="#ffffff"/>
                <path d="M 365,185 C 400,195 420,220 400,235 C 380,245 365,210 365,185 Z" fill="#ffffff"/>
            </g>
        </svg>`
  },
  {
    id: "svg-whale",
    name: "កូនត្រីបាឡែន (Baby Whale)",
    icon: "🐳",
    svg: `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="500" height="500" fill="#ffffff"/>
            <g stroke="#1a1a1a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M 230,190 Q 230,120 180,110"/>
                <path d="M 230,190 Q 250,115 300,120"/>
                <path d="M 120,280 C 100,220 180,180 280,190 C 370,200 420,250 430,290 C 440,320 400,360 280,360 C 180,360 130,330 120,280 Z"/>
                <path d="M 425,280 Q 470,240 480,265 L 430,295 Z" fill="#ffffff"/>
                <path d="M 425,290 Q 470,330 480,305 L 430,285 Z" fill="#ffffff"/>
                <path d="M 220,340 C 210,380 180,380 180,350 Z" fill="#ffffff"/>
                <path d="M 260,340 C 275,375 295,370 295,350 Z" fill="#ffffff"/>
                <path d="M 140,320 Q 220,335 280,310"/>
                <circle cx="170" cy="245" r="12" fill="#1a1a1a"/>
                <circle cx="166" cy="241" r="4" fill="#ffffff"/>
                <path d="M 150,280 Q 175,300 200,270"/>
                <ellipse cx="140" cy="260" rx="8" ry="4"/>
                <path d="M 10,400 Q 80,370 150,400 T 290,400 T 430,400 T 500,400" stroke-width="6"/>
                <path d="M 30,440 Q 100,410 170,440 T 310,440 T 450,440" stroke-width="5"/>
            </g>
        </svg>`
  },
  {
    id: "svg-racecar",
    name: "ឡានប្រណាំង (Cute Race Car)",
    icon: "🏎️",
    svg: `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="500" height="500" fill="#ffffff"/>
            <g stroke="#1a1a1a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <ellipse cx="250" cy="410" rx="200" ry="15" fill="#f1f5f9" stroke="none"/>
                <circle cx="150" cy="380" r="38" fill="#ffffff" stroke-width="6"/>
                <circle cx="150" cy="380" r="20" fill="#ffffff"/>
                <circle cx="350" cy="380" r="38" fill="#ffffff" stroke-width="6"/>
                <circle cx="350" cy="380" r="20" fill="#ffffff"/>
                <path d="M 80,380 L 100,320 C 110,290 140,290 160,290 L 340,290 C 360,290 390,290 400,320 L 420,380 C 430,400 400,400 388,400 L 388,380 C 388,340 312,340 312,380 L 188,380 C 188,340 112,340 112,380 L 80,380 Z"/>
                <path d="M 170,290 L 200,200 C 210,180 290,180 300,200 L 330,290 Z" stroke-width="5"/>
                <path d="M 190,280 L 210,215 Q 250,200 290,215 L 310,280 Z" fill="#ffffff"/>
                <circle cx="230" cy="245" r="10" fill="#1a1a1a"/>
                <circle cx="227" cy="241" r="3" fill="#ffffff"/>
                <circle cx="270" cy="245" r="10" fill="#1a1a1a"/>
                <circle cx="267" cy="241" r="3" fill="#ffffff"/>
                <path d="M 220,345 Q 250,370 280,345" stroke-width="4"/>
                <circle cx="105" cy="335" r="14" fill="#ffffff"/>
                <circle cx="395" cy="335" r="14" fill="#ffffff"/>
                <path d="M 390,290 L 420,240 L 440,245 L 400,310 Z" fill="#ffffff"/>
                <rect x="410" y="235" width="60" height="15" rx="5" transform="rotate(-10, 410, 235)" fill="#ffffff"/>
            </g>
        </svg>`
  }
];
