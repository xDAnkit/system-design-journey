/**
 * Vector product illustrations. Each product image is a small studio-style SVG
 * built from a shared frame and one product silhouette, so every card looks
 * consistent and stays sharp at any size. Colours live here in mock data, never
 * in a styles file.
 */

export interface ProductPalette {
  bg: string;
  bgEnd: string;
  light: string;
  main: string;
  dark: string;
  accent: string;
  shadow: string;
}

export type ProductArtShape =
  | "headphones"
  | "shirt"
  | "lamp"
  | "serum"
  | "smartwatch"
  | "blanket"
  | "sneaker"
  | "mug"
  | "speaker"
  | "keyboard"
  | "sunglasses"
  | "backpack"
  | "tote"
  | "cap"
  | "candle"
  | "plant"
  | "bottle"
  | "perfume"
  | "lipstick"
  | "cream"
  | "earbuds"
  | "powerbank"
  | "watch"
  | "cushion"
  | "notebook"
  | "milk"
  | "bread"
  | "fruit"
  | "pack";

function frame(p: ProductPalette, art: string) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" width="480" height="480">' +
    "<defs>" +
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
    `<stop offset="0" stop-color="${p.bg}"/>` +
    `<stop offset="1" stop-color="${p.bgEnd}"/>` +
    "</linearGradient>" +
    '<linearGradient id="body" x1="0" y1="0" x2="1" y2="1">' +
    `<stop offset="0" stop-color="${p.light}"/>` +
    `<stop offset="0.55" stop-color="${p.main}"/>` +
    `<stop offset="1" stop-color="${p.dark}"/>` +
    "</linearGradient>" +
    '<linearGradient id="soft" x1="0" y1="0" x2="0" y2="1">' +
    `<stop offset="0" stop-color="${p.light}"/>` +
    `<stop offset="1" stop-color="${p.main}"/>` +
    "</linearGradient>" +
    '<radialGradient id="glow" cx="50%" cy="34%" r="62%">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity="0.85"/>' +
    '<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>' +
    "</radialGradient>" +
    "</defs>" +
    '<rect width="480" height="480" fill="url(#bg)"/>' +
    `<circle cx="240" cy="216" r="168" fill="${p.light}" opacity="0.45"/>` +
    '<circle cx="240" cy="216" r="168" fill="url(#glow)"/>' +
    `<circle cx="386" cy="96" r="48" fill="${p.accent}" opacity="0.16"/>` +
    `<circle cx="88" cy="390" r="66" fill="${p.accent}" opacity="0.12"/>` +
    `<ellipse cx="240" cy="406" rx="126" ry="20" fill="${p.shadow}" opacity="0.18"/>` +
    art +
    "</svg>"
  );
}

function headphones(p: ProductPalette) {
  return (
    `<path d="M148 262 C148 132 332 132 332 262" fill="none" stroke="url(#body)" stroke-width="28" stroke-linecap="round"/>` +
    `<path d="M162 234 C166 156 314 156 318 234" fill="none" stroke="${p.light}" stroke-width="6" stroke-linecap="round" opacity="0.55"/>` +
    `<rect x="118" y="232" width="68" height="116" rx="31" fill="url(#body)"/>` +
    `<rect x="294" y="232" width="68" height="116" rx="31" fill="url(#body)"/>` +
    `<rect x="137" y="250" width="30" height="80" rx="15" fill="${p.dark}" opacity="0.65"/>` +
    `<rect x="313" y="250" width="30" height="80" rx="15" fill="${p.dark}" opacity="0.65"/>` +
    `<rect x="128" y="250" width="8" height="80" rx="4" fill="${p.light}" opacity="0.4"/>` +
    `<rect x="304" y="250" width="8" height="80" rx="4" fill="${p.light}" opacity="0.4"/>` +
    `<circle cx="152" cy="248" r="9" fill="${p.accent}"/>` +
    `<circle cx="328" cy="248" r="9" fill="${p.accent}"/>`
  );
}

function shirt(p: ProductPalette) {
  return (
    `<path d="M180 140 L208 126 C214 152 266 152 272 126 L300 140 L366 188 L334 238 L302 216 L302 370 L178 370 L178 216 L146 238 L114 188 Z" fill="url(#body)"/>` +
    `<path d="M208 126 C214 152 266 152 272 126" fill="none" stroke="${p.dark}" stroke-width="7" opacity="0.55"/>` +
    `<path d="M240 162 V224" fill="none" stroke="${p.light}" stroke-width="5" opacity="0.35"/>` +
    `<circle cx="240" cy="188" r="5" fill="${p.light}" opacity="0.7"/>` +
    `<circle cx="240" cy="210" r="5" fill="${p.light}" opacity="0.7"/>` +
    `<rect x="255" y="248" width="30" height="36" rx="6" fill="${p.accent}" opacity="0.7"/>` +
    `<path d="M140 206 L168 228" fill="none" stroke="${p.light}" stroke-width="5" stroke-linecap="round" opacity="0.35"/>` +
    `<path d="M194 326 C204 342 214 350 226 360" fill="none" stroke="${p.dark}" stroke-width="4" stroke-linecap="round" opacity="0.28"/>`
  );
}

function lamp(p: ProductPalette) {
  return (
    `<path d="M282 266 L358 226 L418 334 L300 356 Z" fill="${p.accent}" opacity="0.14"/>` +
    `<rect x="164" y="354" width="152" height="30" rx="15" fill="url(#body)"/>` +
    `<rect x="188" y="360" width="76" height="7" rx="4" fill="${p.light}" opacity="0.5"/>` +
    `<path d="M240 354 V264" fill="none" stroke="url(#body)" stroke-width="14" stroke-linecap="round"/>` +
    `<path d="M240 252 L286 198" fill="none" stroke="url(#body)" stroke-width="12" stroke-linecap="round"/>` +
    `<circle cx="240" cy="252" r="15" fill="${p.dark}"/>` +
    `<circle cx="240" cy="252" r="6" fill="${p.light}" opacity="0.7"/>` +
    `<path d="M250 198 L326 158 L358 226 L282 266 Z" fill="url(#body)"/>` +
    `<path d="M282 266 L358 226" fill="none" stroke="${p.light}" stroke-width="10" stroke-linecap="round" opacity="0.65"/>` +
    `<circle cx="320" cy="244" r="17" fill="${p.accent}"/>` +
    `<circle cx="320" cy="244" r="8" fill="${p.light}" opacity="0.8"/>` +
    `<circle cx="286" cy="198" r="9" fill="${p.dark}"/>`
  );
}

function serum(p: ProductPalette) {
  return (
    `<rect x="208" y="124" width="64" height="78" rx="15" fill="${p.dark}"/>` +
    `<rect x="222" y="140" width="10" height="44" rx="5" fill="${p.light}" opacity="0.35"/>` +
    `<rect x="214" y="194" width="52" height="46" rx="10" fill="${p.dark}" opacity="0.8"/>` +
    `<rect x="204" y="204" width="72" height="10" rx="5" fill="${p.accent}"/>` +
    `<rect x="186" y="226" width="108" height="144" rx="30" fill="url(#body)"/>` +
    `<rect x="200" y="244" width="10" height="82" rx="5" fill="${p.light}" opacity="0.45"/>` +
    `<rect x="202" y="266" width="76" height="72" rx="13" fill="${p.light}" opacity="0.92"/>` +
    `<rect x="218" y="284" width="44" height="7" rx="4" fill="${p.main}" opacity="0.75"/>` +
    `<rect x="218" y="300" width="30" height="5" rx="3" fill="${p.dark}" opacity="0.35"/>` +
    `<path d="M252 316 C252 306 262 300 272 300 C272 312 264 320 252 320 Z" fill="${p.accent}" opacity="0.85"/>`
  );
}

function smartwatch(p: ProductPalette) {
  return (
    `<rect x="204" y="96" width="72" height="110" rx="24" fill="${p.dark}" opacity="0.9"/>` +
    `<rect x="204" y="274" width="72" height="110" rx="24" fill="${p.dark}" opacity="0.9"/>` +
    `<rect x="170" y="166" width="140" height="160" rx="42" fill="url(#body)"/>` +
    `<rect x="188" y="184" width="104" height="124" rx="28" fill="${p.dark}" opacity="0.92"/>` +
    `<circle cx="240" cy="246" r="31" fill="none" stroke="${p.accent}" stroke-width="11" stroke-linecap="round" stroke-dasharray="150 45"/>` +
    `<rect x="220" y="236" width="40" height="6" rx="3" fill="${p.light}" opacity="0.75"/>` +
    `<rect x="220" y="250" width="26" height="6" rx="3" fill="${p.light}" opacity="0.45"/>` +
    `<path d="M202 190 L296 190 L230 302 L194 302 Z" fill="${p.light}" opacity="0.14"/>` +
    `<rect x="310" y="214" width="13" height="30" rx="6" fill="${p.dark}"/>` +
    `<rect x="198" y="170" width="8" height="70" rx="4" fill="${p.light}" opacity="0.3"/>`
  );
}

function blanket(p: ProductPalette) {
  return (
    `<rect x="128" y="198" width="232" height="144" rx="30" fill="${p.dark}" opacity="0.75"/>` +
    `<rect x="114" y="234" width="238" height="106" rx="26" fill="url(#body)"/>` +
    `<rect x="130" y="176" width="200" height="88" rx="24" fill="url(#soft)"/>` +
    `<rect x="130" y="198" width="200" height="13" fill="${p.accent}" opacity="0.65"/>` +
    `<rect x="130" y="238" width="200" height="12" fill="${p.accent}" opacity="0.5"/>` +
    `<rect x="114" y="274" width="238" height="14" fill="${p.accent}" opacity="0.55"/>` +
    `<path d="M120 288 H346" fill="none" stroke="${p.dark}" stroke-width="4" opacity="0.35"/>` +
    `<path d="M134 238 H326" fill="none" stroke="${p.dark}" stroke-width="4" opacity="0.3"/>` +
    `<path d="M330 254 H354 M330 272 H356 M330 290 H352 M330 308 H350" fill="none" stroke="${p.dark}" stroke-width="5" stroke-linecap="round" opacity="0.65"/>` +
    `<rect x="146" y="184" width="10" height="60" rx="5" fill="${p.light}" opacity="0.28"/>`
  );
}

function sneaker(p: ProductPalette) {
  return (
    `<path d="M110 326 C160 346 320 346 390 318 L390 342 C320 368 160 368 110 350 Z" fill="${p.dark}"/>` +
    `<path d="M118 328 C180 344 320 342 384 318" fill="none" stroke="${p.light}" stroke-width="7" opacity="0.65"/>` +
    `<path d="M114 326 C120 286 152 268 190 258 C222 250 240 222 268 220 C292 218 300 244 324 254 C350 264 378 282 388 312 L386 322 C300 340 170 336 114 326 Z" fill="url(#body)"/>` +
    `<path d="M298 322 C324 300 354 292 386 300 L388 316 C340 328 310 328 294 324 Z" fill="${p.light}" opacity="0.55"/>` +
    `<path d="M112 278 C112 264 122 258 134 258 L142 312 C126 312 114 306 112 292 Z" fill="${p.accent}" opacity="0.85"/>` +
    `<path d="M160 312 C192 296 222 270 252 246" fill="none" stroke="${p.accent}" stroke-width="10" stroke-linecap="round" opacity="0.9"/>` +
    `<path d="M228 252 L240 244 M240 264 L252 256 M252 276 L264 268 M264 288 L276 280" fill="none" stroke="${p.light}" stroke-width="5" stroke-linecap="round" opacity="0.75"/>` +
    `<path d="M246 238 C260 230 276 228 290 236" fill="none" stroke="${p.dark}" stroke-width="8" stroke-linecap="round" opacity="0.5"/>`
  );
}

function mug(p: ProductPalette) {
  return (
    `<path d="M204 170 C194 150 214 138 204 116" fill="none" stroke="${p.main}" stroke-width="7" stroke-linecap="round" opacity="0.4"/>` +
    `<path d="M244 170 C234 150 254 138 244 116" fill="none" stroke="${p.main}" stroke-width="7" stroke-linecap="round" opacity="0.3"/>` +
    `<path d="M292 236 H318 C352 236 352 300 318 300 H286" fill="none" stroke="url(#body)" stroke-width="20" stroke-linecap="round"/>` +
    `<path d="M152 202 H296 L284 346 C282 364 268 372 252 372 H196 C180 372 166 364 164 346 Z" fill="url(#body)"/>` +
    `<ellipse cx="224" cy="202" rx="72" ry="16" fill="${p.light}" opacity="0.85"/>` +
    `<ellipse cx="224" cy="202" rx="56" ry="9" fill="${p.dark}" opacity="0.35"/>` +
    `<path d="M160 262 Q224 286 288 262 L286 294 Q224 316 162 294 Z" fill="${p.accent}" opacity="0.8"/>` +
    `<rect x="176" y="220" width="11" height="98" rx="5" fill="${p.light}" opacity="0.35"/>`
  );
}

function speaker(p: ProductPalette) {
  return (
    `<rect x="168" y="116" width="144" height="268" rx="66" fill="url(#body)"/>` +
    `<rect x="188" y="136" width="104" height="32" rx="16" fill="${p.dark}" opacity="0.4"/>` +
    `<circle cx="212" cy="152" r="5" fill="${p.light}" opacity="0.8"/>` +
    `<circle cx="240" cy="152" r="5" fill="${p.accent}"/>` +
    `<circle cx="268" cy="152" r="5" fill="${p.light}" opacity="0.8"/>` +
    `<circle cx="240" cy="270" r="60" fill="${p.dark}" opacity="0.85"/>` +
    `<circle cx="240" cy="270" r="48" fill="none" stroke="${p.light}" stroke-width="14" stroke-linecap="round" stroke-dasharray="2 10" opacity="0.5"/>` +
    `<circle cx="240" cy="270" r="37" fill="none" stroke="${p.light}" stroke-width="4" opacity="0.32"/>` +
    `<circle cx="240" cy="270" r="18" fill="${p.accent}" opacity="0.85"/>` +
    `<rect x="184" y="186" width="10" height="136" rx="5" fill="${p.light}" opacity="0.3"/>` +
    `<path d="M312 176 C334 186 334 314 312 324" fill="none" stroke="${p.dark}" stroke-width="10" stroke-linecap="round" opacity="0.4"/>`
  );
}

function keyboard(p: ProductPalette) {
  let keys = "";
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const x = 112 + col * 29;
      const y = 222 + row * 31;
      const accent =
        (row === 0 && col === 0) ||
        (row === 0 && col === 8) ||
        (row === 3 && col === 4);
      keys += `<rect x="${x}" y="${y}" width="23" height="22" rx="6" fill="${
        accent ? p.accent : p.light
      }" opacity="${accent ? "0.9" : "0.85"}"/>`;
    }
  }
  return (
    `<rect x="72" y="190" width="336" height="188" rx="34" fill="url(#body)"/>` +
    `<rect x="92" y="208" width="296" height="152" rx="18" fill="${p.dark}" opacity="0.45"/>` +
    keys +
    `<rect x="108" y="356" width="264" height="10" rx="5" fill="${p.light}" opacity="0.22"/>` +
    `<path d="M96 230 C150 204 330 204 384 230" fill="none" stroke="${p.light}" stroke-width="7" stroke-linecap="round" opacity="0.35"/>`
  );
}

function sunglasses(p: ProductPalette) {
  return (
    `<path d="M104 214 C120 196 194 194 214 214 C216 256 200 292 168 296 C132 298 108 268 104 214 Z" fill="${p.dark}" opacity="0.9"/>` +
    `<path d="M376 214 C360 196 286 194 266 214 C264 256 280 292 312 296 C348 298 372 268 376 214 Z" fill="${p.dark}" opacity="0.9"/>` +
    `<path d="M214 222 C232 208 248 208 266 222" fill="none" stroke="${p.main}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M104 218 L58 196 M376 218 L422 196" fill="none" stroke="${p.main}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M104 214 C120 196 194 194 214 214" fill="none" stroke="${p.main}" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M376 214 C360 196 286 194 266 214" fill="none" stroke="${p.main}" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M130 220 L166 262 M148 214 L190 266" fill="none" stroke="${p.light}" stroke-width="7" stroke-linecap="round" opacity="0.3"/>` +
    `<path d="M306 220 L342 262 M324 214 L366 266" fill="none" stroke="${p.light}" stroke-width="7" stroke-linecap="round" opacity="0.3"/>` +
    `<circle cx="104" cy="218" r="6" fill="${p.accent}"/>` +
    `<circle cx="376" cy="218" r="6" fill="${p.accent}"/>`
  );
}

function backpack(p: ProductPalette) {
  return (
    `<path d="M188 166 C150 172 140 244 146 302 M292 166 C330 172 340 244 334 302" fill="none" stroke="${p.dark}" stroke-width="14" stroke-linecap="round" opacity="0.75"/>` +
    `<path d="M214 150 C220 120 260 120 266 150" fill="none" stroke="${p.dark}" stroke-width="12" stroke-linecap="round"/>` +
    `<rect x="144" y="142" width="192" height="244" rx="58" fill="url(#body)"/>` +
    `<path d="M144 202 C144 168 172 142 204 142 H276 C308 142 336 168 336 202 V226 C300 246 180 246 144 226 Z" fill="${p.dark}" opacity="0.38"/>` +
    `<rect x="180" y="264" width="120" height="86" rx="26" fill="${p.dark}" opacity="0.55"/>` +
    `<path d="M194 282 H286" fill="none" stroke="${p.light}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>` +
    `<rect x="196" y="204" width="20" height="26" rx="7" fill="${p.accent}"/>` +
    `<rect x="264" y="204" width="20" height="26" rx="7" fill="${p.accent}"/>` +
    `<rect x="162" y="176" width="11" height="170" rx="5" fill="${p.light}" opacity="0.25"/>`
  );
}

function tote(p: ProductPalette) {
  return (
    `<path d="M190 214 C190 132 286 132 286 214" fill="none" stroke="${p.dark}" stroke-width="14" stroke-linecap="round" opacity="0.55"/>` +
    `<path d="M176 210 C176 144 242 144 242 210 M258 210 C258 144 308 144 308 210" fill="none" stroke="${p.dark}" stroke-width="11" stroke-linecap="round"/>` +
    `<path d="M150 208 H330 L318 390 Q316 404 300 404 H180 Q164 404 162 390 Z" fill="url(#body)"/>` +
    `<rect x="144" y="198" width="192" height="18" rx="9" fill="${p.dark}" opacity="0.45"/>` +
    `<rect x="198" y="282" width="84" height="72" rx="14" fill="${p.accent}" opacity="0.75"/>` +
    `<circle cx="240" cy="318" r="14" fill="${p.light}" opacity="0.45"/>` +
    `<rect x="172" y="238" width="10" height="110" rx="5" fill="${p.light}" opacity="0.25"/>`
  );
}

function cap(p: ProductPalette) {
  return (
    `<path d="M134 300 C134 210 196 162 258 164 C314 166 346 214 346 294 Z" fill="url(#body)"/>` +
    `<path d="M134 296 C196 276 286 286 374 318 C330 342 212 342 150 316 Z" fill="${p.dark}"/>` +
    `<path d="M190 312 C230 304 292 310 342 328" fill="none" stroke="${p.light}" stroke-width="5" stroke-linecap="round" opacity="0.28"/>` +
    `<circle cx="252" cy="166" r="12" fill="${p.dark}"/>` +
    `<path d="M252 168 C230 198 212 234 208 280 M252 168 C266 204 274 240 276 284" fill="none" stroke="${p.dark}" stroke-width="4" opacity="0.32"/>` +
    `<path d="M222 220 C240 208 264 208 282 220" fill="none" stroke="${p.accent}" stroke-width="8" stroke-linecap="round" opacity="0.85"/>` +
    `<path d="M184 230 C194 202 214 184 238 176" fill="none" stroke="${p.light}" stroke-width="7" stroke-linecap="round" opacity="0.3"/>`
  );
}

function candle(p: ProductPalette) {
  return (
    `<circle cx="240" cy="206" r="52" fill="${p.accent}" opacity="0.16"/>` +
    `<path d="M240 228 C220 206 232 184 240 164 C254 188 262 206 240 228 Z" fill="${p.accent}"/>` +
    `<path d="M240 220 C232 206 236 194 240 184 C244 196 248 208 240 220 Z" fill="${p.light}" opacity="0.8"/>` +
    `<path d="M240 232 V244" fill="none" stroke="${p.dark}" stroke-width="5" stroke-linecap="round"/>` +
    `<rect x="168" y="236" width="144" height="140" rx="34" fill="url(#body)"/>` +
    `<ellipse cx="240" cy="238" rx="66" ry="14" fill="${p.light}" opacity="0.85"/>` +
    `<rect x="176" y="292" width="128" height="48" rx="10" fill="${p.light}" opacity="0.88"/>` +
    `<rect x="194" y="306" width="92" height="6" rx="3" fill="${p.main}" opacity="0.7"/>` +
    `<rect x="208" y="320" width="64" height="4" rx="2" fill="${p.dark}" opacity="0.35"/>` +
    `<rect x="184" y="256" width="9" height="92" rx="4" fill="${p.light}" opacity="0.3"/>`
  );
}

function plant(p: ProductPalette) {
  return (
    `<path d="M240 290 C240 256 236 228 240 196" fill="none" stroke="${p.dark}" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M234 256 C200 248 176 222 178 190 C214 190 242 214 240 248 Z" fill="${p.main}"/>` +
    `<path d="M244 248 C260 208 292 190 324 194 C320 228 290 254 248 262 Z" fill="${p.accent}"/>` +
    `<path d="M240 208 C224 178 226 148 244 128 C266 148 268 182 248 210 Z" fill="${p.dark}"/>` +
    `<path d="M232 282 C208 282 186 268 176 248 C202 246 226 258 236 276 Z" fill="${p.accent}" opacity="0.85"/>` +
    `<path d="M204 214 C216 222 228 232 236 244 M294 210 C282 222 266 238 250 250 M240 150 V198" fill="none" stroke="${p.light}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>` +
    `<rect x="152" y="290" width="176" height="28" rx="14" fill="url(#soft)"/>` +
    `<ellipse cx="240" cy="292" rx="74" ry="11" fill="${p.dark}" opacity="0.6"/>` +
    `<path d="M166 318 H314 L296 390 C294 398 288 402 280 402 H200 C192 402 186 398 184 390 Z" fill="url(#body)"/>` +
    `<rect x="184" y="334" width="10" height="48" rx="5" fill="${p.light}" opacity="0.25"/>`
  );
}

function bottle(p: ProductPalette) {
  return (
    `<path d="M276 118 C304 118 304 148 276 148" fill="none" stroke="${p.dark}" stroke-width="8" stroke-linecap="round"/>` +
    `<rect x="204" y="104" width="72" height="46" rx="14" fill="${p.dark}"/>` +
    `<rect x="214" y="114" width="10" height="24" rx="5" fill="${p.light}" opacity="0.3"/>` +
    `<rect x="186" y="142" width="108" height="252" rx="48" fill="url(#body)"/>` +
    `<rect x="186" y="242" width="108" height="42" fill="${p.accent}" opacity="0.78"/>` +
    `<rect x="202" y="166" width="12" height="168" rx="6" fill="${p.light}" opacity="0.35"/>` +
    `<rect x="194" y="378" width="92" height="14" rx="7" fill="${p.dark}" opacity="0.35"/>` +
    `<path d="M274 194 H286 M274 212 H286 M274 314 H286" fill="none" stroke="${p.light}" stroke-width="4" stroke-linecap="round" opacity="0.45"/>`
  );
}

function perfume(p: ProductPalette) {
  return (
    `<path d="M348 150 V166 M340 158 H356" fill="none" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>` +
    `<circle cx="372" cy="196" r="5" fill="${p.accent}" opacity="0.7"/>` +
    `<circle cx="126" cy="168" r="4" fill="${p.accent}" opacity="0.6"/>` +
    `<rect x="216" y="116" width="48" height="54" rx="10" fill="${p.dark}"/>` +
    `<rect x="224" y="168" width="32" height="20" rx="4" fill="${p.accent}"/>` +
    `<rect x="170" y="184" width="140" height="180" rx="34" fill="url(#body)" opacity="0.94"/>` +
    `<rect x="188" y="204" width="12" height="120" rx="6" fill="${p.light}" opacity="0.45"/>` +
    `<rect x="282" y="214" width="8" height="96" rx="4" fill="${p.light}" opacity="0.28"/>` +
    `<rect x="202" y="242" width="76" height="64" rx="14" fill="${p.light}" opacity="0.9"/>` +
    `<rect x="218" y="260" width="44" height="7" rx="4" fill="${p.main}" opacity="0.75"/>` +
    `<circle cx="240" cy="282" r="8" fill="${p.accent}" opacity="0.8"/>`
  );
}

function lipstick(p: ProductPalette) {
  return (
    `<rect x="200" y="276" width="80" height="118" rx="16" fill="url(#body)"/>` +
    `<rect x="200" y="252" width="80" height="28" rx="10" fill="${p.accent}"/>` +
    `<rect x="212" y="226" width="56" height="30" rx="4" fill="${p.light}" opacity="0.8"/>` +
    `<path d="M216 226 V196 C216 172 226 152 240 142 C254 152 264 172 264 196 V226 Z" fill="${p.main}"/>` +
    `<path d="M226 210 V192 C226 176 232 162 240 154" fill="none" stroke="${p.light}" stroke-width="5" stroke-linecap="round" opacity="0.4"/>` +
    `<rect x="212" y="290" width="9" height="88" rx="4" fill="${p.light}" opacity="0.32"/>` +
    `<circle cx="312" cy="360" r="20" fill="${p.dark}" opacity="0.35"/>`
  );
}

function cream(p: ProductPalette) {
  return (
    `<rect x="154" y="176" width="172" height="76" rx="28" fill="url(#soft)"/>` +
    `<rect x="162" y="184" width="10" height="52" rx="5" fill="${p.light}" opacity="0.45"/>` +
    `<path d="M162 252 H318" fill="none" stroke="${p.dark}" stroke-width="6" opacity="0.45"/>` +
    `<rect x="164" y="244" width="152" height="112" rx="42" fill="url(#body)"/>` +
    `<rect x="178" y="276" width="124" height="50" rx="12" fill="${p.light}" opacity="0.9"/>` +
    `<rect x="196" y="292" width="88" height="7" rx="4" fill="${p.main}" opacity="0.72"/>` +
    `<rect x="210" y="306" width="60" height="5" rx="3" fill="${p.dark}" opacity="0.35"/>` +
    `<rect x="178" y="262" width="9" height="70" rx="4" fill="${p.light}" opacity="0.3"/>`
  );
}

function earbuds(p: ProductPalette) {
  return (
    `<circle cx="204" cy="176" r="27" fill="url(#body)"/>` +
    `<circle cx="276" cy="176" r="27" fill="url(#body)"/>` +
    `<rect x="196" y="196" width="17" height="58" rx="8" fill="url(#soft)"/>` +
    `<rect x="267" y="196" width="17" height="58" rx="8" fill="url(#soft)"/>` +
    `<circle cx="204" cy="176" r="12" fill="${p.dark}" opacity="0.7"/>` +
    `<circle cx="276" cy="176" r="12" fill="${p.dark}" opacity="0.7"/>` +
    `<circle cx="204" cy="176" r="5" fill="${p.accent}"/>` +
    `<circle cx="276" cy="176" r="5" fill="${p.accent}"/>` +
    `<rect x="144" y="244" width="192" height="120" rx="56" fill="url(#body)"/>` +
    `<path d="M150 270 H330" fill="none" stroke="${p.dark}" stroke-width="4" opacity="0.4"/>` +
    `<circle cx="240" cy="300" r="7" fill="${p.accent}"/>` +
    `<rect x="164" y="270" width="11" height="54" rx="5" fill="${p.light}" opacity="0.28"/>`
  );
}

function powerbank(p: ProductPalette) {
  return (
    `<rect x="154" y="148" width="172" height="236" rx="42" fill="url(#body)"/>` +
    `<rect x="184" y="166" width="36" height="10" rx="5" fill="${p.dark}"/>` +
    `<rect x="252" y="166" width="44" height="10" rx="5" fill="${p.dark}"/>` +
    `<rect x="186" y="202" width="16" height="8" rx="4" fill="${p.accent}"/>` +
    `<rect x="210" y="202" width="16" height="8" rx="4" fill="${p.accent}"/>` +
    `<rect x="234" y="202" width="16" height="8" rx="4" fill="${p.accent}"/>` +
    `<rect x="258" y="202" width="16" height="8" rx="4" fill="${p.light}" opacity="0.4"/>` +
    `<path d="M250 244 L214 312 H242 L230 358 L274 286 H244 Z" fill="${p.accent}"/>` +
    `<rect x="170" y="190" width="10" height="144" rx="5" fill="${p.light}" opacity="0.28"/>`
  );
}

function watch(p: ProductPalette) {
  let ticks = "";
  for (let index = 0; index < 12; index += 1) {
    const long = index % 3 === 0;
    ticks +=
      `<g transform="rotate(${index * 30} 240 240)">` +
      `<rect x="238" y="${long ? 180 : 186}" width="4" height="${long ? 16 : 9}" rx="2" fill="${p.dark}" opacity="${
        long ? "0.75" : "0.4"
      }"/>` +
      "</g>";
  }
  return (
    `<rect x="202" y="96" width="76" height="112" rx="24" fill="${p.dark}"/>` +
    `<rect x="202" y="272" width="76" height="112" rx="24" fill="${p.dark}"/>` +
    `<rect x="216" y="352" width="48" height="16" rx="6" fill="${p.accent}" opacity="0.85"/>` +
    `<circle cx="240" cy="240" r="90" fill="url(#body)"/>` +
    `<circle cx="240" cy="240" r="69" fill="${p.light}" opacity="0.94"/>` +
    ticks +
    `<path d="M240 240 V198 M240 240 L272 252" fill="none" stroke="${p.dark}" stroke-width="6" stroke-linecap="round"/>` +
    `<circle cx="240" cy="240" r="8" fill="${p.accent}"/>` +
    `<rect x="324" y="226" width="15" height="28" rx="6" fill="${p.dark}"/>` +
    `<path d="M176 196 C188 172 212 160 238 158" fill="none" stroke="${p.light}" stroke-width="8" stroke-linecap="round" opacity="0.45"/>`
  );
}

function cushion(p: ProductPalette) {
  return (
    `<path d="M138 168 C178 182 302 182 342 168 C326 210 326 286 342 328 C302 314 178 314 138 328 C154 286 154 210 138 168 Z" fill="url(#body)"/>` +
    `<path d="M156 186 C194 196 286 196 324 186 C312 222 312 274 324 310 C286 300 194 300 156 310 C168 274 168 222 156 186 Z" fill="none" stroke="${p.accent}" stroke-width="5" opacity="0.8"/>` +
    `<circle cx="240" cy="248" r="11" fill="${p.dark}" opacity="0.5"/>` +
    `<path d="M240 248 L188 208 M240 248 L292 208 M240 248 L188 288 M240 248 L292 288" fill="none" stroke="${p.dark}" stroke-width="3" stroke-linecap="round" opacity="0.22"/>` +
    `<path d="M166 196 C168 230 168 266 166 300" fill="none" stroke="${p.light}" stroke-width="9" stroke-linecap="round" opacity="0.25"/>`
  );
}

function notebook(p: ProductPalette) {
  return (
    `<rect x="162" y="138" width="186" height="240" rx="18" fill="${p.light}" opacity="0.92"/>` +
    `<path d="M332 156 V360 M326 168 V348" fill="none" stroke="${p.dark}" stroke-width="3" opacity="0.25"/>` +
    `<rect x="148" y="126" width="180" height="248" rx="22" fill="url(#body)"/>` +
    `<rect x="148" y="126" width="24" height="248" rx="12" fill="${p.dark}" opacity="0.45"/>` +
    `<rect x="292" y="126" width="14" height="248" rx="4" fill="${p.accent}"/>` +
    `<path d="M236 374 V420 L250 406 L264 420 V374 Z" fill="${p.accent}"/>` +
    `<rect x="190" y="182" width="86" height="56" rx="10" fill="${p.light}" opacity="0.28"/>` +
    `<rect x="204" y="198" width="58" height="6" rx="3" fill="${p.light}" opacity="0.7"/>` +
    `<rect x="172" y="156" width="8" height="150" rx="4" fill="${p.light}" opacity="0.25"/>`
  );
}

function milk(p: ProductPalette) {
  return (
    `<path d="M168 186 L200 132 H280 L312 186 Z" fill="${p.light}"/>` +
    `<rect x="192" y="120" width="96" height="18" rx="8" fill="${p.dark}"/>` +
    `<rect x="168" y="184" width="144" height="208" rx="18" fill="url(#body)"/>` +
    `<rect x="168" y="204" width="144" height="16" fill="${p.accent}" opacity="0.85"/>` +
    `<rect x="188" y="242" width="104" height="92" rx="14" fill="${p.light}" opacity="0.92"/>` +
    `<rect x="206" y="262" width="68" height="9" rx="4" fill="${p.main}" opacity="0.75"/>` +
    `<rect x="214" y="280" width="52" height="6" rx="3" fill="${p.dark}" opacity="0.35"/>` +
    `<circle cx="240" cy="308" r="11" fill="${p.accent}" opacity="0.85"/>` +
    `<rect x="180" y="200" width="9" height="168" rx="4" fill="${p.light}" opacity="0.35"/>`
  );
}

function bread(p: ProductPalette) {
  return (
    `<path d="M132 322 C132 220 170 168 240 168 C310 168 348 220 348 322 C348 344 334 356 310 356 H170 C146 356 132 344 132 322 Z" fill="url(#body)"/>` +
    `<path d="M160 240 C176 196 206 182 240 182 C274 182 304 196 320 240" fill="none" stroke="${p.light}" stroke-width="8" stroke-linecap="round" opacity="0.45"/>` +
    `<path d="M196 214 C210 232 226 242 244 246 M236 206 C250 224 266 234 284 238 M276 214 C288 230 302 238 316 240" fill="none" stroke="${p.dark}" stroke-width="5" stroke-linecap="round" opacity="0.32"/>` +
    `<rect x="190" y="278" width="100" height="48" rx="12" fill="${p.accent}" opacity="0.82"/>` +
    `<rect x="208" y="294" width="64" height="7" rx="4" fill="${p.light}" opacity="0.85"/>` +
    `<rect x="220" y="308" width="40" height="5" rx="3" fill="${p.dark}" opacity="0.35"/>` +
    `<path d="M146 316 C150 268 166 224 194 196" fill="none" stroke="${p.light}" stroke-width="8" stroke-linecap="round" opacity="0.3"/>`
  );
}

function fruit(p: ProductPalette) {
  return (
    `<path d="M302 210 C280 196 250 212 250 246 C250 282 276 310 302 300 C328 310 354 282 354 246 C354 212 324 196 302 210 Z" fill="${p.dark}" opacity="0.75"/>` +
    `<path d="M302 210 C304 196 310 188 320 182" fill="none" stroke="${p.dark}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M320 184 C336 172 352 176 360 186 C348 200 330 200 320 184 Z" fill="${p.accent}" opacity="0.8"/>` +
    `<path d="M200 236 C164 212 120 240 122 290 C124 344 164 388 200 374 C236 388 276 344 278 290 C280 240 236 212 200 236 Z" fill="url(#body)"/>` +
    `<path d="M200 236 C202 216 208 202 220 192" fill="none" stroke="${p.dark}" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M220 196 C240 178 264 182 276 196 C258 214 234 214 220 196 Z" fill="${p.accent}"/>` +
    `<path d="M154 276 C156 252 170 238 190 234" fill="none" stroke="${p.light}" stroke-width="8" stroke-linecap="round" opacity="0.4"/>` +
    `<circle cx="160" cy="316" r="8" fill="${p.light}" opacity="0.25"/>`
  );
}

function pack(p: ProductPalette) {
  return (
    `<rect x="164" y="134" width="152" height="30" rx="10" fill="${p.dark}" opacity="0.82"/>` +
    `<path d="M178 144 H302 M178 154 H302" fill="none" stroke="${p.light}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>` +
    `<path d="M160 164 H320 L338 360 C340 384 324 398 300 398 H180 C156 398 140 384 142 360 Z" fill="url(#body)"/>` +
    `<rect x="176" y="226" width="128" height="76" rx="16" fill="${p.light}" opacity="0.92"/>` +
    `<circle cx="240" cy="252" r="16" fill="${p.accent}" opacity="0.85"/>` +
    `<rect x="194" y="276" width="92" height="7" rx="4" fill="${p.main}" opacity="0.72"/>` +
    `<rect x="208" y="290" width="64" height="5" rx="3" fill="${p.dark}" opacity="0.35"/>` +
    `<path d="M158 190 L160 334" fill="none" stroke="${p.light}" stroke-width="9" stroke-linecap="round" opacity="0.3"/>`
  );
}

export function productArt(
  shape: ProductArtShape,
  palette: ProductPalette,
): string {
  let art: string;
  switch (shape) {
    case "headphones":
      art = headphones(palette);
      break;
    case "shirt":
      art = shirt(palette);
      break;
    case "lamp":
      art = lamp(palette);
      break;
    case "serum":
      art = serum(palette);
      break;
    case "smartwatch":
      art = smartwatch(palette);
      break;
    case "blanket":
      art = blanket(palette);
      break;
    case "sneaker":
      art = sneaker(palette);
      break;
    case "mug":
      art = mug(palette);
      break;
    case "speaker":
      art = speaker(palette);
      break;
    case "keyboard":
      art = keyboard(palette);
      break;
    case "sunglasses":
      art = sunglasses(palette);
      break;
    case "backpack":
      art = backpack(palette);
      break;
    case "tote":
      art = tote(palette);
      break;
    case "cap":
      art = cap(palette);
      break;
    case "candle":
      art = candle(palette);
      break;
    case "plant":
      art = plant(palette);
      break;
    case "bottle":
      art = bottle(palette);
      break;
    case "perfume":
      art = perfume(palette);
      break;
    case "lipstick":
      art = lipstick(palette);
      break;
    case "cream":
      art = cream(palette);
      break;
    case "earbuds":
      art = earbuds(palette);
      break;
    case "powerbank":
      art = powerbank(palette);
      break;
    case "watch":
      art = watch(palette);
      break;
    case "cushion":
      art = cushion(palette);
      break;
    case "milk":
      art = milk(palette);
      break;
    case "bread":
      art = bread(palette);
      break;
    case "fruit":
      art = fruit(palette);
      break;
    case "pack":
      art = pack(palette);
      break;
    default:
      art = notebook(palette);
  }

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(frame(palette, art))}`;
}
