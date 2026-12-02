/* word-card visuals: inline SVG charts + emoji. No external image URLs. */
(function (global) {
  const C = { ax: "#ffffff55", ln: "#fff", gold: "#fbbf24", red: "#fb7185", green: "#86efac", cyan: "#7dd3fc", pur: "#c4b5fd", muted: "#ffffffaa" };
  function svg(inner) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 112" class="vsvg" aria-hidden="true">' + inner + "</svg>";
  }
  function axes() {
    return '<line x1="16" y1="96" x2="188" y2="96" stroke="' + C.ax + '" stroke-width="2"/>' +
      '<line x1="16" y1="12" x2="16" y2="96" stroke="' + C.ax + '" stroke-width="2"/>';
  }
  function pt(x, y, fill) {
    return '<circle cx="' + x + '" cy="' + y + '" r="4.2" fill="' + (fill || C.gold) + '"/>';
  }
  const CHART = {
    drawdown: function () {
      return svg(axes() +
        '<path d="M24 72 L70 38 L100 24 L136 82 L180 90" fill="none" stroke="' + C.ln + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<line x1="100" y1="24" x2="136" y2="24" stroke="' + C.gold + '" stroke-width="1.8" stroke-dasharray="4 3"/>' +
        '<line x1="136" y1="24" x2="136" y2="82" stroke="' + C.red + '" stroke-width="2.4"/>' +
        pt(100, 24, C.gold) + pt(136, 82, C.red) +
        '<text x="142" y="56" fill="' + C.red + '" font-size="16" font-weight="700">↓</text>');
    },
    rally: function () {
      return svg(axes() +
        '<path d="M24 78 L70 70 L110 66 L128 60 L180 18" fill="none" stroke="' + C.ln + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M158 36 L180 18 L162 22" fill="none" stroke="' + C.green + '" stroke-width="3" stroke-linecap="round"/>' +
        pt(128, 60, C.cyan) + pt(180, 18, C.green));
    },
    volatility: function () {
      return svg(axes() +
        '<path d="M22 56 L40 28 L58 80 L78 22 L98 86 L118 30 L138 84 L158 26 L178 70" fill="none" stroke="' + C.ln + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>');
    },
    bottleneck: function () {
      return svg(
        '<path d="M12 28 L70 28 L92 46 L108 46 L130 28 L188 28 L188 84 L130 84 L108 66 L92 66 L70 84 L12 84 Z" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<rect x="92" y="46" width="16" height="20" fill="' + C.gold + '" opacity=".9"/>' +
        '<path d="M40 56 L70 56" stroke="' + C.cyan + '" stroke-width="3" marker-end=""/>' +
        '<text x="24" y="60" fill="' + C.cyan + '" font-size="16">→</text>' +
        '<text x="160" y="60" fill="' + C.cyan + '" font-size="16">→</text>');
    },
    inflows: function () {
      return svg(
        '<rect x="70" y="34" width="86" height="56" rx="8" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.6"/>' +
        '<text x="113" y="68" text-anchor="middle" fill="' + C.gold + '" font-size="22" font-weight="700">$</text>' +
        '<path d="M28 28 L66 48" stroke="' + C.green + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M28 56 L66 62" stroke="' + C.green + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M28 84 L66 74" stroke="' + C.green + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<polygon points="66,48 56,42 58,50" fill="' + C.green + '"/>' +
        '<polygon points="66,62 56,58 58,68" fill="' + C.green + '"/>' +
        '<polygon points="66,74 56,70 58,80" fill="' + C.green + '"/>');
    },
    outflows: function () {
      return svg(
        '<rect x="28" y="34" width="86" height="56" rx="8" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.6"/>' +
        '<text x="71" y="68" text-anchor="middle" fill="' + C.gold + '" font-size="22" font-weight="700">$</text>' +
        '<path d="M122 48 L168 28" stroke="' + C.red + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M122 62 L168 56" stroke="' + C.red + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M122 74 L168 84" stroke="' + C.red + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<polygon points="168,28 158,30 164,36" fill="' + C.red + '"/>' +
        '<polygon points="168,56 158,52 158,62" fill="' + C.red + '"/>' +
        '<polygon points="168,84 158,76 164,80" fill="' + C.red + '"/>');
    },
    allocation: function () {
      return svg(
        '<circle cx="84" cy="56" r="36" fill="#ffffff14" stroke="' + C.ln + '" stroke-width="2"/>' +
        '<path d="M84 56 L84 20 A36 36 0 0 1 118 74 Z" fill="' + C.gold + '" opacity=".95"/>' +
        '<path d="M84 56 L118 74 A36 36 0 0 1 52 78 Z" fill="' + C.cyan + '" opacity=".9"/>' +
        '<path d="M84 56 L52 78 A36 36 0 0 1 84 20 Z" fill="' + C.pur + '" opacity=".9"/>' +
        '<rect x="132" y="28" width="12" height="12" rx="2" fill="' + C.gold + '"/>' +
        '<rect x="132" y="50" width="12" height="12" rx="2" fill="' + C.cyan + '"/>' +
        '<rect x="132" y="72" width="12" height="12" rx="2" fill="' + C.pur + '"/>' +
        '<text x="148" y="39" fill="#fff" font-size="11">A</text>' +
        '<text x="148" y="61" fill="#fff" font-size="11">B</text>' +
        '<text x="148" y="83" fill="#fff" font-size="11">C</text>');
    },
    bubble: function () {
      return svg(axes() +
        '<path d="M24 82 L70 70 L110 58" fill="none" stroke="' + C.ln + '" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="142" cy="42" r="30" fill="#fbbf2433" stroke="' + C.gold + '" stroke-width="3"/>' +
        '<circle cx="142" cy="42" r="18" fill="#fb718522" stroke="' + C.red + '" stroke-width="2"/>' +
        '<text x="142" y="48" text-anchor="middle" fill="' + C.gold + '" font-size="16" font-weight="700">$</text>');
    },
    yield: function () {
      return svg(axes() +
        '<rect x="40" y="58" width="22" height="38" rx="3" fill="' + C.cyan + '"/>' +
        '<rect x="76" y="44" width="22" height="52" rx="3" fill="' + C.cyan + '"/>' +
        '<rect x="112" y="30" width="22" height="66" rx="3" fill="' + C.gold + '"/>' +
        '<rect x="148" y="20" width="22" height="76" rx="3" fill="' + C.gold + '"/>' +
        '<text x="123" y="24" fill="' + C.gold + '" font-size="13" font-weight="700">%</text>');
    },
    inflation: function () {
      return svg(
        '<text x="46" y="86" fill="' + C.muted + '" font-size="28" font-weight="700">$</text>' +
        '<text x="86" y="70" fill="' + C.cyan + '" font-size="40" font-weight="700">$</text>' +
        '<text x="132" y="50" fill="' + C.gold + '" font-size="56" font-weight="800">$</text>' +
        '<text x="168" y="28" fill="' + C.red + '" font-size="18">↑</text>');
    },
    valuation: function () {
      return svg(
        '<rect x="36" y="40" width="88" height="56" rx="6" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.5"/>' +
        '<rect x="48" y="52" width="64" height="10" rx="2" fill="' + C.cyan + '" opacity=".8"/>' +
        '<rect x="48" y="70" width="44" height="10" rx="2" fill="' + C.pur + '" opacity=".8"/>' +
        '<path d="M118 36 L168 20 L168 52 L148 58 Z" fill="' + C.gold + '"/>' +
        '<text x="144" y="44" fill="#3b2a00" font-size="13" font-weight="800">$</text>');
    },
    demand: function () {
      return svg(
        '<rect x="86" y="30" width="70" height="58" rx="8" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.6"/>' +
        '<text x="121" y="66" text-anchor="middle" fill="#fff" font-size="16" font-weight="700">商品</text>' +
        '<text x="24" y="40" fill="' + C.green + '" font-size="20">→</text>' +
        '<text x="24" y="64" fill="' + C.green + '" font-size="20">→</text>' +
        '<text x="24" y="88" fill="' + C.green + '" font-size="20">→</text>' +
        '<text x="48" y="40" fill="' + C.green + '" font-size="20">→</text>' +
        '<text x="48" y="64" fill="' + C.green + '" font-size="20">→</text>' +
        '<text x="48" y="88" fill="' + C.green + '" font-size="20">→</text>');
    },
    inventory: function () {
      return svg(
        '<rect x="50" y="70" width="44" height="28" rx="3" fill="' + C.cyan + '"/>' +
        '<rect x="100" y="70" width="44" height="28" rx="3" fill="' + C.cyan + '"/>' +
        '<rect x="75" y="40" width="44" height="28" rx="3" fill="' + C.gold + '"/>' +
        '<rect x="75" y="12" width="44" height="26" rx="3" fill="' + C.pur + '"/>');
    },
    supplychain: function () {
      return svg(
        '<rect x="10" y="38" width="50" height="36" rx="7" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.4"/>' +
        '<rect x="75" y="38" width="50" height="36" rx="7" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.4"/>' +
        '<rect x="140" y="38" width="50" height="36" rx="7" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.4"/>' +
        '<text x="35" y="61" text-anchor="middle" fill="#fff" font-size="13">A</text>' +
        '<text x="100" y="61" text-anchor="middle" fill="#fff" font-size="13">B</text>' +
        '<text x="165" y="61" text-anchor="middle" fill="#fff" font-size="13">C</text>' +
        '<text x="60" y="61" fill="' + C.gold + '" font-size="16">→</text>' +
        '<text x="125" y="61" fill="' + C.gold + '" font-size="16">→</text>');
    },
    gridlock: function () {
      return svg(
        '<path d="M16 56 L86 56" stroke="' + C.cyan + '" stroke-width="8" stroke-linecap="round"/>' +
        '<polygon points="86,56 70,46 70,66" fill="' + C.cyan + '"/>' +
        '<path d="M184 56 L114 56" stroke="' + C.red + '" stroke-width="8" stroke-linecap="round"/>' +
        '<polygon points="114,56 130,46 130,66" fill="' + C.red + '"/>' +
        '<rect x="90" y="28" width="20" height="56" rx="4" fill="' + C.gold + '"/>' +
        '<text x="100" y="62" text-anchor="middle" fill="#3b2a00" font-size="16" font-weight="800">!</text>');
    },
    bear: function () {
      return svg(axes() +
        '<path d="M24 24 L70 40 L110 58 L180 90" fill="none" stroke="' + C.red + '" stroke-width="4" stroke-linecap="round"/>' +
        pt(24, 24, C.gold) + pt(180, 90, C.red));
    },
    recession: function () {
      return svg(axes() +
        '<path d="M24 28 L80 36 L120 78 L180 86" fill="none" stroke="' + C.red + '" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M24 28 L80 36 L120 78 L180 86 L180 96 L24 96 Z" fill="#fb718522"/>');
    },
    dipbuy: function () {
      return svg(axes() +
        '<path d="M24 36 L80 48 L112 86 L160 28" fill="none" stroke="' + C.ln + '" stroke-width="3.6" stroke-linecap="round"/>' +
        pt(112, 86, C.gold) +
        '<text x="112" y="76" text-anchor="middle" fill="' + C.gold + '" font-size="12" font-weight="700">買</text>');
    },
    basispoints: function () {
      return svg(
        '<line x1="20" y1="70" x2="180" y2="70" stroke="' + C.ax + '" stroke-width="3"/>' +
        '<line x1="40" y1="58" x2="40" y2="82" stroke="' + C.muted + '" stroke-width="3"/>' +
        '<line x1="160" y1="58" x2="160" y2="82" stroke="' + C.muted + '" stroke-width="3"/>' +
        '<line x1="44" y1="70" x2="50" y2="70" stroke="' + C.gold + '" stroke-width="6" stroke-linecap="round"/>' +
        '<text x="100" y="44" text-anchor="middle" fill="' + C.gold + '" font-size="18" font-weight="800">0.01%</text>' +
        '<text x="40" y="100" text-anchor="middle" fill="#fff" font-size="11">0</text>' +
        '<text x="160" y="100" text-anchor="middle" fill="#fff" font-size="11">1%</text>');
    },
    yoy: function () {
      return svg(axes() +
        '<rect x="40" y="50" width="36" height="46" rx="3" fill="#ffffff44"/>' +
        '<rect x="120" y="28" width="36" height="68" rx="3" fill="' + C.gold + '"/>' +
        '<text x="58" y="44" text-anchor="middle" fill="#fff" font-size="11">去年</text>' +
        '<text x="138" y="22" text-anchor="middle" fill="' + C.gold + '" font-size="11">今年</text>');
    },
    deficit: function () {
      return svg(
        '<rect x="24" y="36" width="70" height="52" rx="8" fill="#ffffff18" stroke="' + C.green + '" stroke-width="2.5"/>' +
        '<text x="59" y="68" text-anchor="middle" fill="' + C.green + '" font-size="18" font-weight="700">收入</text>' +
        '<text x="100" y="68" fill="#fff" font-size="22">«</text>' +
        '<rect x="116" y="20" width="70" height="76" rx="8" fill="#fb718522" stroke="' + C.red + '" stroke-width="2.5"/>' +
        '<text x="151" y="64" text-anchor="middle" fill="' + C.red + '" font-size="18" font-weight="700">支出</text>');
    },
    earnings: function () {
      return svg(axes() +
        '<rect x="36" y="60" width="24" height="36" rx="3" fill="' + C.cyan + '"/>' +
        '<rect x="70" y="44" width="24" height="52" rx="3" fill="' + C.cyan + '"/>' +
        '<rect x="104" y="30" width="24" height="66" rx="3" fill="' + C.green + '"/>' +
        '<rect x="138" y="20" width="24" height="76" rx="3" fill="' + C.gold + '"/>');
    },
    outlook: function () {
      return svg(axes() +
        '<path d="M28 80 L80 60 L120 66" fill="none" stroke="' + C.ln + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M120 66 L178 28" fill="none" stroke="' + C.gold + '" stroke-width="3.2" stroke-dasharray="6 4" stroke-linecap="round"/>' +
        pt(120, 66, C.gold) +
        '<circle cx="168" cy="34" r="12" fill="none" stroke="' + C.gold + '" stroke-width="2"/>' +
        '<circle cx="168" cy="34" r="4" fill="' + C.gold + '"/>');
    },
    headwind: function () {
      return svg(
        '<path d="M30 58 L120 58 L108 44" fill="none" stroke="' + C.ln + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M120 58 L108 72" fill="none" stroke="' + C.ln + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M186 28 L140 40" stroke="' + C.red + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M186 56 L140 56" stroke="' + C.red + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M186 84 L140 72" stroke="' + C.red + '" stroke-width="3" stroke-linecap="round"/>' +
        '<text x="150" y="24" fill="' + C.red + '" font-size="13">風</text>');
    },
    momentum: function () {
      return svg(
        '<path d="M20 80 L70 62 L120 44 L176 18" fill="none" stroke="' + C.green + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M20 80 L50 80" stroke="' + C.muted + '" stroke-width="2"/>' +
        '<path d="M154 36 L176 18 L160 22" fill="none" stroke="' + C.gold + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M86 74 L110 58" stroke="#ffffff55" stroke-width="2"/>' +
        '<path d="M100 80 L124 62" stroke="#ffffff44" stroke-width="2"/>');
    },
    peak: function () {
      return svg(
        '<path d="M16 96 L70 48 L100 20 L130 48 L184 96 Z" fill="#ffffff14" stroke="' + C.ln + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="20" r="6" fill="' + C.gold + '"/>' +
        '<path d="M100 14 L100 4 L108 10 Z" fill="' + C.red + '"/>');
    },
    cycle: function () {
      return svg(
        '<circle cx="100" cy="56" r="32" fill="none" stroke="' + C.ln + '" stroke-width="3.4"/>' +
        '<path d="M100 24 A32 32 0 0 1 132 56" fill="none" stroke="' + C.gold + '" stroke-width="4"/>' +
        '<polygon points="132,56 124,48 140,50" fill="' + C.gold + '"/>' +
        '<path d="M100 88 A32 32 0 0 1 68 56" fill="none" stroke="' + C.cyan + '" stroke-width="4"/>' +
        '<polygon points="68,56 76,64 60,62" fill="' + C.cyan + '"/>');
    },
    vertical: function () {
      return svg(
        '<rect x="55" y="14" width="90" height="26" rx="5" fill="' + C.gold + '"/>' +
        '<rect x="55" y="44" width="90" height="26" rx="5" fill="' + C.cyan + '"/>' +
        '<rect x="55" y="74" width="90" height="26" rx="5" fill="' + C.pur + '"/>' +
        '<text x="100" y="32" text-anchor="middle" fill="#3b2a00" font-size="12" font-weight="700">上游</text>' +
        '<text x="100" y="62" text-anchor="middle" fill="#083344" font-size="12" font-weight="700">中游</text>' +
        '<text x="100" y="92" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">下游</text>');
    },
    chip: function () {
      return svg(
        '<rect x="60" y="28" width="80" height="60" rx="6" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.8"/>' +
        '<rect x="78" y="42" width="44" height="32" rx="3" fill="' + C.gold + '"/>' +
        '<path d="M60 40 H40 M60 56 H36 M60 72 H40 M140 40 H160 M140 56 H164 M140 72 H160" stroke="' + C.cyan + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M80 28 V12 M100 28 V8 M120 28 V12 M80 88 V104 M100 88 V108 M120 88 V104" stroke="' + C.cyan + '" stroke-width="3" stroke-linecap="round"/>');
    },
    factory: function () {
      return svg(
        '<rect x="24" y="50" width="120" height="46" fill="#ffffff22" stroke="' + C.ln + '" stroke-width="2.4"/>' +
        '<rect x="44" y="62" width="18" height="20" fill="' + C.cyan + '"/>' +
        '<rect x="74" y="62" width="18" height="20" fill="' + C.cyan + '"/>' +
        '<rect x="104" y="62" width="18" height="20" fill="' + C.cyan + '"/>' +
        '<rect x="148" y="28" width="22" height="68" fill="#ffffff22" stroke="' + C.ln + '" stroke-width="2"/>' +
        '<path d="M152 28 L152 12 L166 12 L166 28" fill="none" stroke="' + C.red + '" stroke-width="3"/>' +
        '<path d="M24 50 L54 28 L84 50" fill="#ffffff22" stroke="' + C.ln + '" stroke-width="2.4"/>');
    },
    rocket: function () {
      return svg(
        '<path d="M100 10 L124 58 L76 58 Z" fill="' + C.ln + '"/>' +
        '<rect x="84" y="58" width="32" height="28" fill="' + C.cyan + '"/>' +
        '<path d="M84 86 L76 104 L90 90 Z" fill="' + C.gold + '"/>' +
        '<path d="M116 86 L124 104 L110 90 Z" fill="' + C.gold + '"/>' +
        '<path d="M100 86 L92 108 L100 98 L108 108 Z" fill="' + C.red + '"/>' +
        '<circle cx="100" cy="40" r="6" fill="' + C.gold + '"/>');
    },
    planets: function () {
      return svg(
        '<circle cx="70" cy="58" r="24" fill="' + C.cyan + '" opacity=".9"/>' +
        '<circle cx="140" cy="40" r="14" fill="' + C.gold + '"/>' +
        '<circle cx="168" cy="78" r="10" fill="' + C.pur + '"/>' +
        '<circle cx="70" cy="58" r="6" fill="#ffffff66"/>' +
        '<path d="M96 50 Q120 20 140 40" fill="none" stroke="#ffffff77" stroke-width="2" stroke-dasharray="4 3"/>');
    },
    energy: function () {
      return svg(
        '<rect x="70" y="22" width="60" height="76" rx="8" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.6"/>' +
        '<rect x="90" y="12" width="20" height="12" rx="3" fill="' + C.muted + '"/>' +
        '<rect x="78" y="50" width="44" height="40" rx="4" fill="' + C.green + '"/>' +
        '<path d="M100 58 L92 76 L104 74 L98 90" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>');
    },
    unlock: function () {
      return svg(
        '<rect x="64" y="50" width="72" height="48" rx="8" fill="' + C.gold + '"/>' +
        '<path d="M80 50 V36 A20 20 0 0 1 120 36 V28" fill="none" stroke="' + C.ln + '" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="100" cy="74" r="6" fill="#3b2a00"/>');
    },
    hedge: function () {
      return svg(
        '<path d="M40 70 L100 20 L160 70 Z" fill="#ffffff14" stroke="' + C.ln + '" stroke-width="3"/>' +
        '<line x1="40" y1="70" x2="160" y2="70" stroke="' + C.ln + '" stroke-width="3"/>' +
        '<path d="M70 88 L110 50 L150 88" fill="none" stroke="' + C.red + '" stroke-width="2.6"/>' +
        '<text x="100" y="62" text-anchor="middle" fill="' + C.gold + '" font-size="16">☂</text>');
    },
    warning: function () {
      return svg(
        '<path d="M100 16 L184 96 L16 96 Z" fill="' + C.gold + '"/>' +
        '<rect x="94" y="46" width="12" height="28" rx="2" fill="#3b2a00"/>' +
        '<circle cx="100" cy="86" r="5" fill="#3b2a00"/>');
    },
    search: function () {
      return svg(
        '<circle cx="86" cy="48" r="28" fill="none" stroke="' + C.ln + '" stroke-width="6"/>' +
        '<line x1="108" y1="68" x2="160" y2="100" stroke="' + C.gold + '" stroke-width="8" stroke-linecap="round"/>');
    },
    signal: function () {
      return svg(
        '<path d="M70 86 L90 86 L90 50 L130 28 L130 86 L150 86" fill="' + C.gold + '"/>' +
        '<path d="M40 70 A40 40 0 0 1 40 42" fill="none" stroke="' + C.cyan + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M28 80 A58 58 0 0 1 28 30" fill="none" stroke="' + C.cyan + '" stroke-width="4" stroke-linecap="round"/>');
    },
    handshake: function () {
      return svg(
        '<circle cx="46" cy="56" r="22" fill="' + C.cyan + '"/>' +
        '<circle cx="154" cy="56" r="22" fill="' + C.pur + '"/>' +
        '<rect x="70" y="46" width="60" height="20" rx="8" fill="' + C.gold + '"/>' +
        '<path d="M68 56 L90 56 M110 56 L132 56" stroke="#3b2a00" stroke-width="3"/>');
    },
    clock: function () {
      return svg(
        '<circle cx="100" cy="56" r="40" fill="#ffffff14" stroke="' + C.ln + '" stroke-width="4"/>' +
        '<line x1="100" y1="56" x2="100" y2="30" stroke="' + C.gold + '" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="100" y1="56" x2="126" y2="56" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>' +
        '<circle cx="100" cy="56" r="4" fill="' + C.gold + '"/>');
    },
    target: function () {
      return svg(
        '<circle cx="100" cy="56" r="40" fill="none" stroke="' + C.ln + '" stroke-width="3"/>' +
        '<circle cx="100" cy="56" r="26" fill="none" stroke="' + C.cyan + '" stroke-width="3"/>' +
        '<circle cx="100" cy="56" r="12" fill="' + C.gold + '"/>' +
        '<line x1="100" y1="8" x2="100" y2="24" stroke="' + C.gold + '" stroke-width="3"/>' +
        '<line x1="148" y1="56" x2="164" y2="56" stroke="' + C.gold + '" stroke-width="3"/>');
    },
    compare: function () {
      return svg(axes() +
        '<rect x="50" y="48" width="40" height="48" rx="3" fill="' + C.cyan + '"/>' +
        '<rect x="116" y="20" width="40" height="76" rx="3" fill="' + C.gold + '"/>' +
        '<text x="136" y="16" text-anchor="middle" fill="' + C.gold + '" font-size="14">▲</text>');
    },
    slash: function () {
      return svg(axes() +
        '<rect x="44" y="24" width="36" height="72" rx="3" fill="#ffffff55"/>' +
        '<rect x="120" y="60" width="36" height="36" rx="3" fill="' + C.red + '"/>' +
        '<path d="M40 20 L160 96" stroke="' + C.gold + '" stroke-width="4"/>');
    },
    wealth: function () {
      return svg(
        '<ellipse cx="100" cy="82" rx="50" ry="12" fill="' + C.gold + '"/>' +
        '<ellipse cx="100" cy="66" rx="50" ry="12" fill="#f59e0b"/>' +
        '<ellipse cx="100" cy="50" rx="50" ry="12" fill="' + C.gold + '"/>' +
        '<ellipse cx="100" cy="34" rx="50" ry="12" fill="#fde68a"/>' +
        '<text x="100" y="40" text-anchor="middle" fill="#3b2a00" font-size="16" font-weight="800">$</text>');
    },
    aboutface: function () {
      return svg(
        '<path d="M30 70 L130 70 A24 24 0 0 0 130 30 L90 30" fill="none" stroke="' + C.ln + '" stroke-width="5" stroke-linecap="round"/>' +
        '<polygon points="90,30 106,22 106,38" fill="' + C.gold + '"/>' +
        '<text x="150" y="76" fill="' + C.gold + '" font-size="18" font-weight="700">↩</text>');
    },
    trajectory: function () {
      return svg(axes() +
        '<path d="M28 80 Q80 74 110 50 T180 16" fill="none" stroke="' + C.gold + '" stroke-width="3.4" stroke-dasharray="7 5" stroke-linecap="round"/>' +
        '<path d="M28 80 L90 68" fill="none" stroke="' + C.ln + '" stroke-width="3.4" stroke-linecap="round"/>' +
        pt(90, 68, C.cyan) + pt(180, 16, C.gold));
    },
    pricedin: function () {
      return svg(
        '<rect x="36" y="28" width="128" height="60" rx="10" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.6"/>' +
        '<text x="86" y="66" text-anchor="middle" fill="#fff" font-size="28" font-weight="800">$</text>' +
        '<circle cx="140" cy="58" r="16" fill="' + C.green + '"/>' +
        '<path d="M132 58 L138 64 L150 50" fill="none" stroke="#14532d" stroke-width="3.4" stroke-linecap="round"/>');
    },
    credit: function () {
      return svg(
        '<rect x="30" y="28" width="140" height="64" rx="12" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.8"/>' +
        '<rect x="44" y="44" width="46" height="12" rx="2" fill="' + C.gold + '"/>' +
        '<rect x="44" y="64" width="70" height="8" rx="2" fill="#ffffff55"/>' +
        '<circle cx="146" cy="60" r="14" fill="' + C.cyan + '"/>' +
        '<text x="146" y="65" text-anchor="middle" fill="#083344" font-size="12" font-weight="800">A</text>');
    },
    legal: function () {
      return svg(
        '<path d="M100 18 L100 36" stroke="' + C.ln + '" stroke-width="4"/>' +
        '<circle cx="100" cy="16" r="6" fill="' + C.gold + '"/>' +
        '<path d="M100 36 L50 58 L50 62 L100 44 L150 62 L150 58 Z" fill="' + C.cyan + '"/>' +
        '<rect x="92" y="44" width="16" height="44" fill="#ffffffcc"/>' +
        '<rect x="70" y="88" width="60" height="8" rx="2" fill="' + C.gold + '"/>');
    },
    subsidy: function () {
      return svg(
        '<rect x="16" y="30" width="66" height="56" rx="8" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.4"/>' +
        '<text x="49" y="64" text-anchor="middle" fill="#fff" font-size="13">政府</text>' +
        '<path d="M88 58 L124 58" stroke="' + C.green + '" stroke-width="4"/>' +
        '<polygon points="124,58 112,50 112,66" fill="' + C.green + '"/>' +
        '<rect x="126" y="30" width="58" height="56" rx="8" fill="#ffffff18" stroke="' + C.gold + '" stroke-width="2.4"/>' +
        '<text x="155" y="64" text-anchor="middle" fill="' + C.gold + '" font-size="20" font-weight="800">$</text>');
    },
    house: function () {
      return svg(
        '<path d="M28 56 L100 16 L172 56" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="3"/>' +
        '<rect x="50" y="56" width="100" height="44" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="3"/>' +
        '<rect x="86" y="70" width="28" height="30" fill="' + C.gold + '"/>' +
        '<text x="148" y="44" fill="' + C.gold + '" font-size="16" font-weight="700">%</text>');
    },
    trifecta: function () {
      return svg(
        '<circle cx="70" cy="40" r="20" fill="' + C.gold + '"/>' +
        '<circle cx="130" cy="40" r="20" fill="' + C.cyan + '"/>' +
        '<circle cx="100" cy="78" r="20" fill="' + C.pur + '"/>' +
        '<text x="70" y="45" text-anchor="middle" fill="#3b2a00" font-size="14" font-weight="800">1</text>' +
        '<text x="130" y="45" text-anchor="middle" fill="#083344" font-size="14" font-weight="800">2</text>' +
        '<text x="100" y="83" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">3</text>');
    },
    document: function () {
      return svg(
        '<path d="M58 16 H128 L150 38 V96 H58 Z" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="2.6"/>' +
        '<path d="M128 16 V38 H150" fill="none" stroke="' + C.ln + '" stroke-width="2.6"/>' +
        '<rect x="74" y="50" width="52" height="6" rx="2" fill="' + C.gold + '"/>' +
        '<rect x="74" y="64" width="52" height="6" rx="2" fill="#ffffff66"/>' +
        '<rect x="74" y="78" width="36" height="6" rx="2" fill="#ffffff66"/>');
    },
    brain: function () {
      return svg(
        '<ellipse cx="100" cy="54" rx="44" ry="34" fill="#ffffff18" stroke="' + C.pur + '" stroke-width="3"/>' +
        '<path d="M100 22 C90 40 110 50 100 70 C92 86 108 90 100 96" fill="none" stroke="' + C.gold + '" stroke-width="3"/>' +
        '<circle cx="80" cy="50" r="4" fill="' + C.cyan + '"/>' +
        '<circle cx="120" cy="48" r="4" fill="' + C.cyan + '"/>' +
        '<circle cx="86" cy="68" r="3" fill="' + C.cyan + '"/>' +
        '<circle cx="118" cy="70" r="3" fill="' + C.cyan + '"/>');
    },
    network: function () {
      return svg(
        '<circle cx="100" cy="56" r="8" fill="' + C.gold + '"/>' +
        '<circle cx="40" cy="28" r="7" fill="' + C.cyan + '"/>' +
        '<circle cx="28" cy="80" r="7" fill="' + C.cyan + '"/>' +
        '<circle cx="164" cy="30" r="7" fill="' + C.pur + '"/>' +
        '<circle cx="170" cy="78" r="7" fill="' + C.pur + '"/>' +
        '<circle cx="100" cy="16" r="6" fill="' + C.green + '"/>' +
        '<line x1="100" y1="56" x2="40" y2="28" stroke="#fff" stroke-width="2"/>' +
        '<line x1="100" y1="56" x2="28" y2="80" stroke="#fff" stroke-width="2"/>' +
        '<line x1="100" y1="56" x2="164" y2="30" stroke="#fff" stroke-width="2"/>' +
        '<line x1="100" y1="56" x2="170" y2="78" stroke="#fff" stroke-width="2"/>' +
        '<line x1="100" y1="56" x2="100" y2="16" stroke="#fff" stroke-width="2"/>');
    },
    car: function () {
      return svg(
        '<rect x="36" y="48" width="128" height="32" rx="10" fill="' + C.cyan + '"/>' +
        '<path d="M56 48 L74 28 H126 L146 48 Z" fill="' + C.ln + '"/>' +
        '<circle cx="64" cy="86" r="12" fill="#1e1b4b" stroke="' + C.gold + '" stroke-width="3"/>' +
        '<circle cx="140" cy="86" r="12" fill="#1e1b4b" stroke="' + C.gold + '" stroke-width="3"/>' +
        '<rect x="80" y="32" width="24" height="14" fill="' + C.pur + '"/>');
    },
    stack: function () {
      return svg(
        '<rect x="50" y="76" width="100" height="22" rx="4" fill="' + C.cyan + '"/>' +
        '<rect x="58" y="52" width="84" height="22" rx="4" fill="' + C.pur + '"/>' +
        '<rect x="66" y="28" width="68" height="22" rx="4" fill="' + C.gold + '"/>' +
        '<rect x="78" y="8" width="44" height="18" rx="4" fill="#fde68a"/>');
    },
    lock: function () {
      return svg(
        '<rect x="64" y="50" width="72" height="48" rx="8" fill="' + C.gold + '"/>' +
        '<path d="M80 50 V36 A20 20 0 0 1 120 36 V50" fill="none" stroke="' + C.ln + '" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="100" cy="74" r="6" fill="#3b2a00"/>');
    },
    growth: function () {
      return svg(axes() +
        '<path d="M24 88 L60 70 L90 72 L130 40 L180 16" fill="none" stroke="' + C.green + '" stroke-width="3.6" stroke-linecap="round"/>' +
        '<circle cx="60" cy="80" r="10" fill="#ffffff22" stroke="' + C.cyan + '" stroke-width="2"/>' +
        '<circle cx="110" cy="58" r="14" fill="#ffffff22" stroke="' + C.cyan + '" stroke-width="2"/>' +
        '<circle cx="160" cy="30" r="18" fill="#ffffff22" stroke="' + C.gold + '" stroke-width="2"/>');
    },
    risk: function () {
      return svg(
        '<circle cx="100" cy="56" r="40" fill="none" stroke="' + C.green + '" stroke-width="3"/>' +
        '<circle cx="100" cy="56" r="26" fill="none" stroke="' + C.gold + '" stroke-width="3"/>' +
        '<circle cx="100" cy="56" r="12" fill="' + C.red + '"/>' +
        '<text x="100" y="61" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">!</text>');
    },
    support: function () {
      return svg(axes() +
        '<path d="M24 40 L80 48 L140 36 L180 44" fill="none" stroke="' + C.ln + '" stroke-width="3.4" stroke-linecap="round"/>' +
        '<line x1="24" y1="70" x2="180" y2="70" stroke="' + C.green + '" stroke-width="4"/>' +
        '<text x="100" y="92" text-anchor="middle" fill="' + C.green + '" font-size="12" font-weight="700">支撐</text>');
    }
  };

  const CAPTION = {
    drawdown: "高點回落", rally: "急漲／反彈", volatility: "上下波動", bottleneck: "瓶頸變窄",
    inflows: "資金流入", outflows: "資金流出", allocation: "配置比重", bubble: "泡沫放大",
    yield: "殖利率／利率", inflation: "物價上漲", valuation: "估值／定價", demand: "需求湧入",
    inventory: "庫存堆疊", supplychain: "供應鏈", gridlock: "雙方卡住", bear: "熊市下跌",
    recession: "長期下滑", dipbuy: "逢低買進", basispoints: "很小的升跌", yoy: "和去年比",
    deficit: "出現虧損", earnings: "營收獲利", outlook: "前景走向", headwind: "逆風阻礙",
    momentum: "動能向上", peak: "來到高點", cycle: "循環輪動", vertical: "上下游整合",
    chip: "晶片運算", factory: "工廠產能", rocket: "發射升空", planets: "多顆星球",
    energy: "能源儲備", unlock: "解開限制", hedge: "避險保護", warning: "警示風險",
    search: "分析查明", signal: "發出訊號", handshake: "雙方合作", clock: "時間時機",
    target: "瞄準目標", compare: "比較高低", slash: "大幅削減", wealth: "累積資產",
    aboutface: "突然轉向", trajectory: "走向推估", pricedin: "價格已反映", credit: "債信評等",
    legal: "監管法規", subsidy: "補貼出資", house: "房屋家庭", trifecta: "三項集中",
    document: "文件紀錄", brain: "智慧運算", network: "網路連線", car: "車輛移動",
    stack: "一層層堆高", lock: "鎖住守住", growth: "成長擴散", risk: "風險核心",
    support: "從下支撐",
    fb_n: "名詞", fb_v: "動作", fb_adj: "形容", fb_adv: "副詞", fb_phr: "片語", fb_prep: "介系詞", fb_other: ""
  };

  function fallbackSvg(kind) {
    if (kind === "fb_v") {
      return svg('<circle cx="100" cy="56" r="36" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="3"/>' +
        '<polygon points="90,36 130,56 90,76" fill="' + C.gold + '"/>');
    }
    if (kind === "fb_adj") {
      return svg('<text x="100" y="72" text-anchor="middle" fill="' + C.gold + '" font-size="64">✦</text>');
    }
    if (kind === "fb_adv") {
      return svg('<path d="M30 56 L150 56" stroke="' + C.ln + '" stroke-width="6" stroke-linecap="round"/>' +
        '<polygon points="150,56 128,42 128,70" fill="' + C.gold + '"/>');
    }
    if (kind === "fb_phr") {
      return svg('<rect x="36" y="28" width="128" height="64" rx="20" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="3"/>' +
        '<circle cx="74" cy="60" r="6" fill="' + C.gold + '"/>' +
        '<circle cx="100" cy="60" r="6" fill="' + C.gold + '"/>' +
        '<circle cx="126" cy="60" r="6" fill="' + C.gold + '"/>');
    }
    if (kind === "fb_prep") {
      return svg('<circle cx="70" cy="56" r="20" fill="none" stroke="' + C.cyan + '" stroke-width="5"/>' +
        '<circle cx="130" cy="56" r="20" fill="none" stroke="' + C.gold + '" stroke-width="5"/>');
    }
    return svg('<rect x="60" y="28" width="80" height="64" rx="8" fill="#ffffff18" stroke="' + C.ln + '" stroke-width="3"/>' +
      '<rect x="72" y="40" width="56" height="10" rx="2" fill="' + C.gold + '"/>' +
      '<rect x="72" y="58" width="40" height="8" rx="2" fill="#ffffff66"/>' +
      '<rect x="72" y="72" width="48" height="8" rx="2" fill="#ffffff66"/>');
  }

  global.EG_VISUAL_CHARTS = CHART;
  global.EG_VISUAL_CAPTION = CAPTION;
  global.EG_VISUAL_FALLBACK_SVG = fallbackSvg;
})(window);

window.EG_VISUAL_DICT = {"drawdown":{"kind":"chart","id":"drawdown"},"selloff":{"kind":"chart","id":"drawdown"},"sell-off":{"kind":"chart","id":"drawdown"},"tumble":{"kind":"chart","id":"drawdown"},"correction":{"kind":"chart","id":"drawdown"},"decline":{"kind":"chart","id":"drawdown"},"slump":{"kind":"chart","id":"drawdown"},"collapse":{"kind":"chart","id":"drawdown"},"bloodbath":{"kind":"chart","id":"drawdown"},"downturn":{"kind":"chart","id":"drawdown"},"pullback":{"kind":"chart","id":"drawdown"},"dip":{"kind":"chart","id":"drawdown"},"retreat":{"kind":"chart","id":"drawdown"},"underperformance":{"kind":"chart","id":"drawdown"},"wipe":{"kind":"chart","id":"drawdown"},"erase":{"kind":"chart","id":"drawdown"},"dent":{"kind":"chart","id":"drawdown"},"shed":{"kind":"chart","id":"drawdown"},"climbing":{"kind":"chart","id":"rally"},"skyrocket":{"kind":"chart","id":"rally"},"appreciated":{"kind":"chart","id":"rally"},"buoy":{"kind":"chart","id":"rally"},"boom":{"kind":"chart","id":"rally"},"rebound":{"kind":"chart","id":"rally"},"recovered":{"kind":"chart","id":"rally"},"recovery":{"kind":"chart","id":"rally"},"revive":{"kind":"chart","id":"rally"},"upward pressure":{"kind":"chart","id":"rally"},"lift off":{"kind":"chart","id":"rally"},"accelerate":{"kind":"chart","id":"rally"},"bullish":{"kind":"chart","id":"rally"},"outperform":{"kind":"chart","id":"rally"},"surpass":{"kind":"chart","id":"rally"},"volatility":{"kind":"chart","id":"volatility"},"turbulence":{"kind":"chart","id":"volatility"},"choppiness":{"kind":"chart","id":"volatility"},"fluctuation":{"kind":"chart","id":"volatility"},"swirl":{"kind":"chart","id":"volatility"},"rocky":{"kind":"chart","id":"volatility"},"shaky":{"kind":"chart","id":"volatility"},"bottleneck":{"kind":"chart","id":"bottleneck"},"constraint":{"kind":"chart","id":"bottleneck"},"scarce":{"kind":"chart","id":"bottleneck"},"restriction":{"kind":"chart","id":"bottleneck"},"outage":{"kind":"chart","id":"bottleneck"},"hiatus":{"kind":"chart","id":"bottleneck"},"inflows":{"kind":"chart","id":"inflows"},"flowed":{"kind":"chart","id":"inflows"},"funnel":{"kind":"chart","id":"inflows"},"investing":{"kind":"chart","id":"inflows"},"investment":{"kind":"chart","id":"inflows"},"investors":{"kind":"chart","id":"inflows"},"funds":{"kind":"chart","id":"inflows"},"financing":{"kind":"chart","id":"inflows"},"finance":{"kind":"chart","id":"inflows"},"proceeds":{"kind":"chart","id":"inflows"},"backer":{"kind":"chart","id":"inflows"},"mobilize":{"kind":"chart","id":"inflows"},"bleed":{"kind":"chart","id":"outflows"},"scale back":{"kind":"chart","id":"outflows"},"allocation":{"kind":"chart","id":"allocation"},"diversification":{"kind":"chart","id":"allocation"},"underweight":{"kind":"chart","id":"allocation"},"portion":{"kind":"chart","id":"allocation"},"quintile":{"kind":"chart","id":"allocation"},"chunk":{"kind":"chart","id":"allocation"},"exposure":{"kind":"chart","id":"allocation"},"market share":{"kind":"chart","id":"allocation"},"bubble":{"kind":"chart","id":"bubble"},"bust":{"kind":"chart","id":"bubble"},"overblown":{"kind":"chart","id":"bubble"},"yield":{"kind":"chart","id":"yield"},"treasurys":{"kind":"chart","id":"yield"},"treasuries":{"kind":"chart","id":"yield"},"mortgage rate":{"kind":"chart","id":"yield"},"break-even rate":{"kind":"chart","id":"yield"},"hiking":{"kind":"chart","id":"yield"},"tightening":{"kind":"chart","id":"yield"},"dovish":{"kind":"chart","id":"yield"},"hawkishly":{"kind":"chart","id":"yield"},"monetary":{"kind":"chart","id":"yield"},"inflation":{"kind":"chart","id":"inflation"},"core inflation":{"kind":"chart","id":"inflation"},"running hot":{"kind":"chart","id":"inflation"},"valuation":{"kind":"chart","id":"valuation"},"evaluation":{"kind":"chart","id":"valuation"},"market capitalization":{"kind":"chart","id":"valuation"},"offering price":{"kind":"chart","id":"valuation"},"opening price":{"kind":"chart","id":"valuation"},"listing":{"kind":"chart","id":"valuation"},"initial public offering":{"kind":"chart","id":"valuation"},"debut":{"kind":"chart","id":"valuation"},"fully diluted":{"kind":"chart","id":"valuation"},"unrealized":{"kind":"chart","id":"valuation"},"demand":{"kind":"chart","id":"demand"},"appetite":{"kind":"chart","id":"demand"},"buyers":{"kind":"chart","id":"demand"},"insatiable":{"kind":"chart","id":"demand"},"consumption":{"kind":"chart","id":"demand"},"personal-consumption expenditures":{"kind":"chart","id":"demand"},"inventory":{"kind":"chart","id":"inventory"},"stockpile":{"kind":"chart","id":"inventory"},"availability":{"kind":"chart","id":"inventory"},"unsold":{"kind":"chart","id":"inventory"},"bill of materials":{"kind":"chart","id":"inventory"},"supply chain":{"kind":"chart","id":"supplychain"},"logistics":{"kind":"chart","id":"supplychain"},"offshoring":{"kind":"chart","id":"supplychain"},"gridlock":{"kind":"chart","id":"gridlock"},"conflict":{"kind":"chart","id":"gridlock"},"opposed":{"kind":"chart","id":"gridlock"},"compromise":{"kind":"chart","id":"gridlock"},"bipartisan":{"kind":"chart","id":"gridlock"},"negotiations":{"kind":"chart","id":"gridlock"},"bear market":{"kind":"chart","id":"bear"},"risk-off":{"kind":"chart","id":"bear"},"defensive":{"kind":"chart","id":"bear"},"recession":{"kind":"chart","id":"recession"},"languish":{"kind":"chart","id":"recession"},"limp":{"kind":"chart","id":"recession"},"anemic":{"kind":"chart","id":"recession"},"contract":{"kind":"chart","id":"recession"},"dip-buying":{"kind":"chart","id":"dipbuy"},"dip buying":{"kind":"chart","id":"dipbuy"},"pounce":{"kind":"chart","id":"dipbuy"},"oversold":{"kind":"chart","id":"dipbuy"},"basis points":{"kind":"chart","id":"basispoints"},"fractionally":{"kind":"chart","id":"basispoints"},"year-over-year":{"kind":"chart","id":"yoy"},"sequentially":{"kind":"chart","id":"yoy"},"annualized":{"kind":"chart","id":"yoy"},"run rate":{"kind":"chart","id":"yoy"},"quarter":{"kind":"chart","id":"yoy"},"quarters":{"kind":"chart","id":"yoy"},"fiscal year":{"kind":"chart","id":"yoy"},"deficit":{"kind":"chart","id":"deficit"},"in the red":{"kind":"chart","id":"deficit"},"operating loss":{"kind":"chart","id":"deficit"},"earnings":{"kind":"chart","id":"earnings"},"earning":{"kind":"chart","id":"earnings"},"revenue":{"kind":"chart","id":"earnings"},"returns":{"kind":"chart","id":"earnings"},"payoff":{"kind":"chart","id":"earnings"},"lucrative":{"kind":"chart","id":"earnings"},"juicy":{"kind":"chart","id":"earnings"},"performance":{"kind":"chart","id":"earnings"},"fare":{"kind":"chart","id":"earnings"},"guidance":{"kind":"chart","id":"outlook"},"outlook":{"kind":"chart","id":"outlook"},"prospects":{"kind":"chart","id":"outlook"},"expectation":{"kind":"chart","id":"outlook"},"foreseeable":{"kind":"chart","id":"outlook"},"on course":{"kind":"chart","id":"outlook"},"on track":{"kind":"chart","id":"outlook"},"leading indicator":{"kind":"chart","id":"outlook"},"indicator":{"kind":"chart","id":"outlook"},"barometer":{"kind":"chart","id":"outlook"},"gauge":{"kind":"chart","id":"outlook"},"benchmark":{"kind":"chart","id":"outlook"},"statistics":{"kind":"chart","id":"outlook"},"headwind":{"kind":"chart","id":"headwind"},"adverse":{"kind":"chart","id":"headwind"},"setback":{"kind":"chart","id":"headwind"},"disruption":{"kind":"chart","id":"headwind"},"derail":{"kind":"chart","id":"headwind"},"aftermath":{"kind":"chart","id":"headwind"},"momentum":{"kind":"chart","id":"momentum"},"keep pace with":{"kind":"chart","id":"momentum"},"clip":{"kind":"chart","id":"momentum"},"steepen":{"kind":"chart","id":"momentum"},"peak":{"kind":"chart","id":"peak"},"milestone":{"kind":"chart","id":"peak"},"cyclical":{"kind":"chart","id":"cycle"},"seasonality":{"kind":"chart","id":"cycle"},"rotation":{"kind":"chart","id":"cycle"},"continuity":{"kind":"chart","id":"cycle"},"vertical integration":{"kind":"chart","id":"vertical"},"vertically integrated":{"kind":"chart","id":"vertical"},"integrated":{"kind":"chart","id":"vertical"},"layers":{"kind":"chart","id":"vertical"},"hierarchy":{"kind":"chart","id":"vertical"},"chipset":{"kind":"chart","id":"chip"},"semiconductor":{"kind":"chart","id":"chip"},"hardware":{"kind":"chart","id":"chip"},"compute":{"kind":"chart","id":"chip"},"accelerated computing":{"kind":"chart","id":"chip"},"compute-intensive":{"kind":"chart","id":"chip"},"workloads":{"kind":"chart","id":"chip"},"inference":{"kind":"chart","id":"chip"},"infrastructure":{"kind":"chart","id":"factory"},"build-out":{"kind":"chart","id":"factory"},"manufacturing":{"kind":"chart","id":"factory"},"volume production":{"kind":"chart","id":"factory"},"refinery":{"kind":"chart","id":"factory"},"contractor":{"kind":"chart","id":"factory"},"makers":{"kind":"chart","id":"factory"},"manufacturer":{"kind":"chart","id":"factory"},"produces":{"kind":"chart","id":"factory"},"cycle time":{"kind":"chart","id":"factory"},"spacefaring":{"kind":"chart","id":"rocket"},"reusable":{"kind":"chart","id":"rocket"},"reusability":{"kind":"chart","id":"rocket"},"reuse":{"kind":"chart","id":"rocket"},"heat shield":{"kind":"chart","id":"rocket"},"multiplanetary":{"kind":"chart","id":"planets"},"terrestrial":{"kind":"chart","id":"planets"},"biosphere":{"kind":"chart","id":"planets"},"civilization":{"kind":"chart","id":"planets"},"preservation":{"kind":"chart","id":"planets"},"power efficient":{"kind":"chart","id":"energy"},"hydrocarbon":{"kind":"chart","id":"energy"},"buffer":{"kind":"chart","id":"energy"},"depleted":{"kind":"chart","id":"energy"},"unlock":{"kind":"chart","id":"unlock"},"unencumbered":{"kind":"chart","id":"unlock"},"hedge":{"kind":"chart","id":"hedge"},"resilient":{"kind":"chart","id":"hedge"},"vulnerability":{"kind":"chart","id":"hedge"},"warned":{"kind":"chart","id":"warning"},"caution":{"kind":"chart","id":"warning"},"cautiously":{"kind":"chart","id":"warning"},"cautious":{"kind":"chart","id":"warning"},"backlash":{"kind":"chart","id":"warning"},"consternation":{"kind":"chart","id":"warning"},"unnerved":{"kind":"chart","id":"warning"},"incidents":{"kind":"chart","id":"warning"},"analysis":{"kind":"chart","id":"search"},"uncover":{"kind":"chart","id":"search"},"inspection":{"kind":"chart","id":"search"},"survey":{"kind":"chart","id":"search"},"researchers":{"kind":"chart","id":"search"},"evidence":{"kind":"chart","id":"search"},"disclose":{"kind":"chart","id":"search"},"cite":{"kind":"chart","id":"search"},"evaluate":{"kind":"chart","id":"search"},"distinguish":{"kind":"chart","id":"search"},"signal":{"kind":"chart","id":"signal"},"pointing":{"kind":"chart","id":"signal"},"voice":{"kind":"chart","id":"signal"},"commentaries":{"kind":"chart","id":"signal"},"commentary":{"kind":"chart","id":"signal"},"inform":{"kind":"chart","id":"signal"},"sentiment":{"kind":"chart","id":"signal"},"handshake":{"kind":"chart","id":"handshake"},"mutual":{"kind":"chart","id":"handshake"},"forge":{"kind":"chart","id":"handshake"},"acquire":{"kind":"chart","id":"handshake"},"timing":{"kind":"chart","id":"clock"},"instantly":{"kind":"chart","id":"clock"},"sooner":{"kind":"chart","id":"clock"},"interim":{"kind":"chart","id":"clock"},"prolonged":{"kind":"chart","id":"clock"},"lasting":{"kind":"chart","id":"clock"},"persistent":{"kind":"chart","id":"clock"},"tenure":{"kind":"chart","id":"clock"},"highly anticipated":{"kind":"chart","id":"clock"},"prioritize":{"kind":"chart","id":"target"},"opportunity":{"kind":"chart","id":"target"},"first mover":{"kind":"chart","id":"target"},"poised to":{"kind":"chart","id":"target"},"ambition":{"kind":"chart","id":"target"},"outweighs":{"kind":"chart","id":"compare"},"comparable":{"kind":"chart","id":"compare"},"significant":{"kind":"chart","id":"compare"},"substantial":{"kind":"chart","id":"compare"},"tremendous":{"kind":"chart","id":"compare"},"magnitude":{"kind":"chart","id":"compare"},"hundredfold":{"kind":"chart","id":"compare"},"maximize":{"kind":"chart","id":"compare"},"cheaper":{"kind":"chart","id":"compare"},"advantage":{"kind":"chart","id":"compare"},"competitive advantage":{"kind":"chart","id":"compare"},"consequential":{"kind":"chart","id":"compare"},"slash":{"kind":"chart","id":"slash"},"phase out":{"kind":"chart","id":"slash"},"diminish":{"kind":"chart","id":"slash"},"diminishing returns":{"kind":"chart","id":"slash"},"halving":{"kind":"chart","id":"slash"},"amass":{"kind":"chart","id":"wealth"},"abundance":{"kind":"chart","id":"wealth"},"assets":{"kind":"chart","id":"wealth"},"wealthy":{"kind":"chart","id":"wealth"},"mass-affluent":{"kind":"chart","id":"wealth"},"about-face":{"kind":"chart","id":"aboutface"},"shift":{"kind":"chart","id":"aboutface"},"reshape":{"kind":"chart","id":"aboutface"},"reinvent":{"kind":"chart","id":"aboutface"},"transition":{"kind":"chart","id":"aboutface"},"normalisation":{"kind":"chart","id":"aboutface"},"normalization":{"kind":"chart","id":"aboutface"},"devolve":{"kind":"chart","id":"aboutface"},"trajectory":{"kind":"chart","id":"trajectory"},"extrapolate":{"kind":"chart","id":"trajectory"},"estimates":{"kind":"chart","id":"trajectory"},"estimate":{"kind":"chart","id":"trajectory"},"assuming":{"kind":"chart","id":"trajectory"},"assume":{"kind":"chart","id":"trajectory"},"priced in":{"kind":"chart","id":"pricedin"},"creditworthiness":{"kind":"chart","id":"credit"},"junk":{"kind":"chart","id":"credit"},"securities":{"kind":"chart","id":"credit"},"securitize":{"kind":"chart","id":"credit"},"private equity":{"kind":"chart","id":"credit"},"equities":{"kind":"chart","id":"credit"},"antitrust":{"kind":"chart","id":"legal"},"regulator":{"kind":"chart","id":"legal"},"regulators":{"kind":"chart","id":"legal"},"regulatory":{"kind":"chart","id":"legal"},"subpoena":{"kind":"chart","id":"legal"},"damages":{"kind":"chart","id":"legal"},"provision":{"kind":"chart","id":"legal"},"impose":{"kind":"chart","id":"legal"},"supervision":{"kind":"chart","id":"legal"},"unsupervised":{"kind":"chart","id":"legal"},"subsidy":{"kind":"chart","id":"subsidy"},"foot the bill":{"kind":"chart","id":"subsidy"},"compensate":{"kind":"chart","id":"subsidy"},"household":{"kind":"chart","id":"house"},"dormitory":{"kind":"chart","id":"house"},"trifecta":{"kind":"chart","id":"trifecta"},"minutes":{"kind":"chart","id":"document"},"specification":{"kind":"chart","id":"document"},"contents":{"kind":"chart","id":"document"},"requirement":{"kind":"chart","id":"document"},"pledge":{"kind":"chart","id":"document"},"commitment":{"kind":"chart","id":"document"},"committed":{"kind":"chart","id":"document"},"conclusion":{"kind":"chart","id":"document"},"reinforcement learning":{"kind":"chart","id":"brain"},"scaling laws":{"kind":"chart","id":"brain"},"qubits":{"kind":"chart","id":"brain"},"superposition":{"kind":"chart","id":"brain"},"decoherence":{"kind":"chart","id":"brain"},"dephasing":{"kind":"chart","id":"brain"},"entangled":{"kind":"chart","id":"brain"},"consciousness":{"kind":"chart","id":"brain"},"psychology":{"kind":"chart","id":"brain"},"truth-seeking":{"kind":"chart","id":"brain"},"initialized":{"kind":"chart","id":"brain"},"error correction":{"kind":"chart","id":"brain"},"fidelity":{"kind":"chart","id":"brain"},"accuracy":{"kind":"chart","id":"brain"},"bandwidth":{"kind":"chart","id":"network"},"frequencies":{"kind":"chart","id":"network"},"spectrum":{"kind":"chart","id":"network"},"hyperconnected":{"kind":"chart","id":"network"},"clouds":{"kind":"chart","id":"network"},"interface":{"kind":"chart","id":"network"},"platforms":{"kind":"chart","id":"network"},"hub":{"kind":"chart","id":"network"},"autonomous":{"kind":"chart","id":"car"},"fleet":{"kind":"chart","id":"car"},"shuttle":{"kind":"chart","id":"car"},"fundamentals":{"kind":"chart","id":"stack"},"fallback":{"kind":"chart","id":"lock"},"retain":{"kind":"chart","id":"lock"},"count on":{"kind":"chart","id":"lock"},"grip":{"kind":"chart","id":"lock"},"growth engine":{"kind":"chart","id":"growth"},"productivity":{"kind":"chart","id":"growth"},"penetration":{"kind":"chart","id":"growth"},"adoption":{"kind":"chart","id":"growth"},"rollout":{"kind":"chart","id":"growth"},"deploy":{"kind":"chart","id":"growth"},"upgrade":{"kind":"chart","id":"growth"},"dicey":{"kind":"chart","id":"risk"},"gut-wrenching":{"kind":"chart","id":"risk"},"violent":{"kind":"chart","id":"risk"},"support":{"kind":"chart","id":"support"},"underpinning":{"kind":"chart","id":"support"},"cement":{"kind":"chart","id":"support"},"humanoid":{"kind":"emoji","id":"em","emoji":"🤖","caption":"人形機器人"},"actuators":{"kind":"emoji","id":"em","emoji":"⚙️","caption":"驅動關節"},"dexterity":{"kind":"emoji","id":"em","emoji":"🖐️","caption":"靈巧的手"},"prototype":{"kind":"emoji","id":"em","emoji":"🛠️","caption":"原型機"},"handset":{"kind":"emoji","id":"em","emoji":"📱","caption":"手機"},"sandwich":{"kind":"emoji","id":"em","emoji":"🥪","caption":"三明治"},"dishes":{"kind":"emoji","id":"em","emoji":"🍽️","caption":"碗盤"},"washing":{"kind":"emoji","id":"em","emoji":"🧼","caption":"清洗"},"beverage":{"kind":"emoji","id":"em","emoji":"🥤","caption":"飲料"},"traveling":{"kind":"emoji","id":"em","emoji":"✈️","caption":"出行旅行"},"immigrant":{"kind":"emoji","id":"em","emoji":"🧳","caption":"移民"},"viewers":{"kind":"emoji","id":"em","emoji":"👀","caption":"觀眾"},"eye-popping":{"kind":"emoji","id":"em","emoji":"😮","caption":"令人瞠目"},"podcast":{"kind":"emoji","id":"em","emoji":"🎤","caption":"節目"},"spotlight":{"kind":"emoji","id":"em","emoji":"🔦","caption":"焦點"},"saga":{"kind":"emoji","id":"em","emoji":"🎬","caption":"一連串風波"},"upbringing":{"kind":"emoji","id":"em","emoji":"👶","caption":"成長教養"},"inherit":{"kind":"emoji","id":"em","emoji":"👶","caption":"繼承接手"},"successor":{"kind":"emoji","id":"em","emoji":"👑","caption":"接班人"},"succession":{"kind":"emoji","id":"em","emoji":"👑","caption":"接班"},"heavyweight":{"kind":"emoji","id":"em","emoji":"🏋️","caption":"重量級"},"privileged":{"kind":"emoji","id":"em","emoji":"👑","caption":"有特權"},"triumphant":{"kind":"emoji","id":"em","emoji":"🏆","caption":"勝利得意"},"blockbuster":{"kind":"emoji","id":"em","emoji":"🏆","caption":"大熱門"},"feat":{"kind":"emoji","id":"em","emoji":"🏆","caption":"壯舉"},"holy grail":{"kind":"emoji","id":"em","emoji":"🏆","caption":"終極目標"},"stellar":{"kind":"emoji","id":"em","emoji":"🌟","caption":"出色"},"miracle":{"kind":"emoji","id":"em","emoji":"✨","caption":"奇蹟"},"tongue-in-cheek":{"kind":"emoji","id":"em","emoji":"😏","caption":"半開玩笑"},"ironically":{"kind":"emoji","id":"em","emoji":"😏","caption":"諷刺的是"},"rubble":{"kind":"emoji","id":"em","emoji":"🧱","caption":"廢墟"},"scratch":{"kind":"emoji","id":"em","emoji":"🧱","caption":"從零開始"},"from scratch":{"kind":"emoji","id":"em","emoji":"🧱","caption":"從零開始"},"fire":{"kind":"emoji","id":"em","emoji":"🔥","caption":"開除解僱"},"oust":{"kind":"emoji","id":"em","emoji":"🚪","caption":"罷黜"},"ousted":{"kind":"emoji","id":"em","emoji":"🚪","caption":"被趕下台"},"whirlwind":{"kind":"emoji","id":"em","emoji":"🌪️","caption":"旋風式"},"resignation":{"kind":"emoji","id":"em","emoji":"📄","caption":"辭職"},"reinstatement":{"kind":"emoji","id":"em","emoji":"📄","caption":"復職"},"conversations":{"kind":"emoji","id":"em","emoji":"💬","caption":"討論對話"},"overture":{"kind":"emoji","id":"em","emoji":"🎺","caption":"示好"},"reminds":{"kind":"emoji","id":"em","emoji":"💬","caption":"使想起"},"touched":{"kind":"emoji","id":"em","emoji":"💬","caption":"提到觸及"},"abandon":{"kind":"emoji","id":"em","emoji":"🚪","caption":"放棄"},"advent":{"kind":"emoji","id":"em","emoji":"🌱","caption":"來臨"},"alleviate":{"kind":"emoji","id":"em","emoji":"🩹","caption":"減輕緩解"},"approach":{"kind":"emoji","id":"em","emoji":"🧭","caption":"方法作法"},"arsenal":{"kind":"emoji","id":"em","emoji":"🧰","caption":"武器庫"},"astounding":{"kind":"emoji","id":"em","emoji":"😮","caption":"驚人的"},"authentic":{"kind":"emoji","id":"em","emoji":"✅","caption":"真實的"},"behind the scenes":{"kind":"emoji","id":"em","emoji":"🎬","caption":"在幕後"},"benefited":{"kind":"emoji","id":"em","emoji":"👍","caption":"受惠"},"biology":{"kind":"emoji","id":"em","emoji":"🧬","caption":"生物學"},"blame game":{"kind":"emoji","id":"em","emoji":"🎭","caption":"究責遊戲"},"brave":{"kind":"emoji","id":"em","emoji":"💪","caption":"勇敢面對"},"calamity":{"kind":"emoji","id":"em","emoji":"🌧️","caption":"災難"},"capabilities":{"kind":"emoji","id":"em","emoji":"🧰","caption":"能力實力"},"cast doubt":{"kind":"emoji","id":"em","emoji":"🤔","caption":"使人懷疑"},"cede":{"kind":"emoji","id":"em","emoji":"🏳️","caption":"割讓交出"},"challenge":{"kind":"emoji","id":"em","emoji":"⛰️","caption":"挑戰"},"chore":{"kind":"emoji","id":"em","emoji":"🧹","caption":"雜務"},"cohorts":{"kind":"emoji","id":"em","emoji":"👥","caption":"同一類群體"},"collective":{"kind":"emoji","id":"em","emoji":"👥","caption":"集體的"},"compelling":{"kind":"emoji","id":"em","emoji":"✨","caption":"令人信服"},"competitors":{"kind":"emoji","id":"em","emoji":"⚔️","caption":"競爭對手"},"rival":{"kind":"emoji","id":"em","emoji":"⚔️","caption":"對手"},"confirm":{"kind":"emoji","id":"em","emoji":"✅","caption":"確認證實"},"conservative":{"kind":"emoji","id":"em","emoji":"🐢","caption":"保守的"},"consistent":{"kind":"emoji","id":"em","emoji":"📏","caption":"持續穩定"},"contribute":{"kind":"emoji","id":"em","emoji":"➕","caption":"貢獻"},"conventional wisdom":{"kind":"emoji","id":"em","emoji":"📚","caption":"一般觀念"},"conventionally":{"kind":"emoji","id":"em","emoji":"📚","caption":"按照慣例"},"correlated":{"kind":"emoji","id":"em","emoji":"🔗","caption":"相關聯"},"court":{"kind":"emoji","id":"em","emoji":"🤝","caption":"爭取招攬"},"coveted":{"kind":"emoji","id":"em","emoji":"💎","caption":"搶手的"},"dedicated":{"kind":"emoji","id":"em","emoji":"🎯","caption":"專用專門"},"definitive":{"kind":"emoji","id":"em","emoji":"✅","caption":"正式確定"},"demonstrate":{"kind":"emoji","id":"em","emoji":"👆","caption":"證明示範"},"demonstrates":{"kind":"emoji","id":"em","emoji":"👆","caption":"顯示證明"},"deprive":{"kind":"emoji","id":"em","emoji":"🚫","caption":"剝奪"},"determinant":{"kind":"emoji","id":"em","emoji":"🔑","caption":"決定因素"},"developments":{"kind":"emoji","id":"em","emoji":"🛠️","caption":"進展開發"},"differently":{"kind":"emoji","id":"em","emoji":"↔️","caption":"不同方式"},"dimension":{"kind":"emoji","id":"em","emoji":"📐","caption":"面向層面"},"discourage":{"kind":"emoji","id":"em","emoji":"👎","caption":"勸阻"},"dog":{"kind":"emoji","id":"em","emoji":"🐶","caption":"一直困擾"},"dramatically":{"kind":"emoji","id":"em","emoji":"✨","caption":"大幅急劇"},"elaborate":{"kind":"emoji","id":"em","emoji":"✏️","caption":"詳細說明"},"elegance":{"kind":"emoji","id":"em","emoji":"✨","caption":"優雅"},"embarrassment":{"kind":"emoji","id":"em","emoji":"😅","caption":"尷尬難堪"},"embodiment":{"kind":"emoji","id":"em","emoji":"🪞","caption":"化身"},"emboldened":{"kind":"emoji","id":"em","emoji":"😎","caption":"受到鼓舞"},"empower":{"kind":"emoji","id":"em","emoji":"🦸","caption":"賦予權力"},"endeavor":{"kind":"emoji","id":"em","emoji":"🚩","caption":"努力嘗試"},"engaged":{"kind":"emoji","id":"em","emoji":"🙋","caption":"積極參與"},"enrichment":{"kind":"emoji","id":"em","emoji":"🧪","caption":"濃縮充實"},"ensue":{"kind":"emoji","id":"em","emoji":"➡️","caption":"接著發生"},"entity":{"kind":"emoji","id":"em","emoji":"🏢","caption":"實體公司"},"extraordinary":{"kind":"emoji","id":"em","emoji":"✨","caption":"非凡特別"},"factor":{"kind":"emoji","id":"em","emoji":"🔢","caption":"倍數因子"},"far-reaching":{"kind":"emoji","id":"em","emoji":"🌊","caption":"影響深遠"},"favor":{"kind":"emoji","id":"em","emoji":"👍","caption":"有利於"},"favorite":{"kind":"emoji","id":"em","emoji":"🥇","caption":"熱門馬"},"feedback":{"kind":"emoji","id":"em","emoji":"🪞","caption":"回饋"},"fiercest":{"kind":"emoji","id":"em","emoji":"🔥","caption":"最激烈"},"first principles":{"kind":"emoji","id":"em","emoji":"📐","caption":"第一原理"},"flexible":{"kind":"emoji","id":"em","emoji":"🤸","caption":"有彈性"},"float":{"kind":"emoji","id":"em","emoji":"💭","caption":"提出討論"},"follow suit":{"kind":"emoji","id":"em","emoji":"👥","caption":"跟進效法"},"fool's errand":{"kind":"emoji","id":"em","emoji":"🙃","caption":"徒勞無功"},"gathering":{"kind":"emoji","id":"em","emoji":"🧺","caption":"蒐集"},"gnawing":{"kind":"emoji","id":"em","emoji":"😬","caption":"揮之不去"},"humble":{"kind":"emoji","id":"em","emoji":"🌱","caption":"謙卑微小"},"ignominious":{"kind":"emoji","id":"em","emoji":"😅","caption":"不光彩"},"implication":{"kind":"emoji","id":"em","emoji":"💭","caption":"意涵影響"},"in-kind":{"kind":"emoji","id":"em","emoji":"🎁","caption":"實物交割"},"incremental":{"kind":"emoji","id":"em","emoji":"➕","caption":"增量的"},"independently":{"kind":"emoji","id":"em","emoji":"🧍","caption":"獨立地"},"infinite":{"kind":"emoji","id":"em","emoji":"♾️","caption":"無限的"},"ingrained":{"kind":"emoji","id":"em","emoji":"🌳","caption":"根深蒂固"},"innate":{"kind":"emoji","id":"em","emoji":"🌱","caption":"與生俱來"},"interactions":{"kind":"emoji","id":"em","emoji":"🤝","caption":"往來互動"},"intervene":{"kind":"emoji","id":"em","emoji":"🛑","caption":"介入干預"},"justify":{"kind":"emoji","id":"em","emoji":"⚖️","caption":"證明合理"},"legacy":{"kind":"emoji","id":"em","emoji":"🏺","caption":"留下的影響"},"lofty":{"kind":"emoji","id":"em","emoji":"🏔️","caption":"遠大的"},"meaningful":{"kind":"emoji","id":"em","emoji":"✨","caption":"重大有意義"},"moderation":{"kind":"emoji","id":"em","emoji":"🎚️","caption":"趨緩適度"},"murky":{"kind":"emoji","id":"em","emoji":"🌫️","caption":"模糊不清"},"no-brainer":{"kind":"emoji","id":"em","emoji":"💡","caption":"再明顯不過"},"notwithstanding":{"kind":"emoji","id":"em","emoji":"↔️","caption":"儘管"},"obsess":{"kind":"emoji","id":"em","emoji":"🧠","caption":"過分擔心"},"optimized":{"kind":"emoji","id":"em","emoji":"⚙️","caption":"最佳化"},"out of sync":{"kind":"emoji","id":"em","emoji":"🎵","caption":"不同步"},"poisoning the well":{"kind":"emoji","id":"em","emoji":"☠️","caption":"破壞後來機會"},"policymaker":{"kind":"emoji","id":"em","emoji":"🏛️","caption":"決策者"},"potential":{"kind":"emoji","id":"em","emoji":"🌱","caption":"潛在的"},"preliminary":{"kind":"emoji","id":"em","emoji":"🚧","caption":"初步的"},"premarket":{"kind":"emoji","id":"em","emoji":"🌅","caption":"盤前"},"preposterous":{"kind":"emoji","id":"em","emoji":"🤪","caption":"荒謬可笑"},"pressure":{"kind":"emoji","id":"em","emoji":"🧱","caption":"壓力"},"pride oneself on":{"kind":"emoji","id":"em","emoji":"🏅","caption":"以…為傲"},"punch above one's weight":{"kind":"emoji","id":"em","emoji":"🥊","caption":"超出自身實力"},"purpose-built":{"kind":"emoji","id":"em","emoji":"🛠️","caption":"專門打造"},"quadrillion":{"kind":"emoji","id":"em","emoji":"🔢","caption":"千兆"},"qualified":{"kind":"emoji","id":"em","emoji":"🎓","caption":"合格的"},"ranking":{"kind":"emoji","id":"em","emoji":"🏅","caption":"排名"},"ravage":{"kind":"emoji","id":"em","emoji":"💥","caption":"肆虐"},"reassure":{"kind":"emoji","id":"em","emoji":"🤲","caption":"使安心"},"reliance":{"kind":"emoji","id":"em","emoji":"🔗","caption":"依賴"},"renewed":{"kind":"emoji","id":"em","emoji":"🌅","caption":"再度燃起"},"reportedly":{"kind":"emoji","id":"em","emoji":"🗞️","caption":"據報導"},"represent":{"kind":"emoji","id":"em","emoji":"🎗️","caption":"代表"},"responsibilities":{"kind":"emoji","id":"em","emoji":"🧳","caption":"責任"},"restoring":{"kind":"emoji","id":"em","emoji":"🔧","caption":"恢復重建"},"revolution":{"kind":"emoji","id":"em","emoji":"⚡","caption":"革命"},"sanguine":{"kind":"emoji","id":"em","emoji":"😊","caption":"樂觀的"},"scandal":{"kind":"emoji","id":"em","emoji":"🗞️","caption":"醜聞"},"seldom":{"kind":"emoji","id":"em","emoji":"🌙","caption":"很少不常"},"self-respecting":{"kind":"emoji","id":"em","emoji":"🪞","caption":"有自尊的"},"self-sustaining":{"kind":"emoji","id":"em","emoji":"🔄","caption":"自給自足"},"sidelines":{"kind":"emoji","id":"em","emoji":"🪑","caption":"場邊旁觀"},"skeptical":{"kind":"emoji","id":"em","emoji":"🤔","caption":"懷疑的"},"skimping":{"kind":"emoji","id":"em","emoji":"🪙","caption":"吝嗇"},"static":{"kind":"emoji","id":"em","emoji":"🧊","caption":"停滯的"},"steer clear of":{"kind":"emoji","id":"em","emoji":"🚫","caption":"避開"},"stubborn":{"kind":"emoji","id":"em","emoji":"🐂","caption":"居高不下"},"subscriber":{"kind":"emoji","id":"em","emoji":"🔔","caption":"訂閱者"},"subsequently":{"kind":"emoji","id":"em","emoji":"➡️","caption":"隨後"},"substitute":{"kind":"emoji","id":"em","emoji":"🔄","caption":"替代者"},"suffering":{"kind":"emoji","id":"em","emoji":"💔","caption":"痛苦磨難"},"suspected":{"kind":"emoji","id":"em","emoji":"🕵️","caption":"疑似"},"sustained":{"kind":"emoji","id":"em","emoji":"⏳","caption":"持續的"},"sweep":{"kind":"emoji","id":"em","emoji":"🧹","caption":"橫掃大勝"},"tackle":{"kind":"emoji","id":"em","emoji":"🛠️","caption":"因應處理"},"take comfort in":{"kind":"emoji","id":"em","emoji":"🫶","caption":"得到安慰"},"take heart":{"kind":"emoji","id":"em","emoji":"💛","caption":"振作"},"theoretically":{"kind":"emoji","id":"em","emoji":"📐","caption":"理論上"},"transferable":{"kind":"emoji","id":"em","emoji":"🔄","caption":"可移轉"},"unexpected":{"kind":"emoji","id":"em","emoji":"😲","caption":"出乎意料"},"unreliable":{"kind":"emoji","id":"em","emoji":"⚠️","caption":"不可靠"},"upshot":{"kind":"emoji","id":"em","emoji":"🏁","caption":"結果"},"urgency":{"kind":"emoji","id":"em","emoji":"⏰","caption":"急迫性"},"vanishingly slim":{"kind":"emoji","id":"em","emoji":"🕯️","caption":"微乎其微"},"wean":{"kind":"emoji","id":"em","emoji":"🍼","caption":"逐漸戒除"},"widespread":{"kind":"emoji","id":"em","emoji":"🌍","caption":"普遍廣泛"},"conductors":{"kind":"emoji","id":"em","emoji":"⚡","caption":"導體"},"confidence":{"kind":"emoji","id":"em","emoji":"😎","caption":"信心"},"consequences":{"kind":"emoji","id":"em","emoji":"➡️","caption":"後果影響"},"operational excellence":{"kind":"emoji","id":"em","emoji":"⚙️","caption":"卓越營運"},"regain":{"kind":"emoji","id":"em","emoji":"↩️","caption":"重新獲得"},"seek out":{"kind":"emoji","id":"em","emoji":"🔍","caption":"主動尋找"},"substantially":{"kind":"emoji","id":"em","emoji":"📏","caption":"大幅地"},"underscore":{"kind":"emoji","id":"em","emoji":"📌","caption":"凸顯強調"},"whisker":{"kind":"emoji","id":"em","emoji":"📏","caption":"極小差距"},"marginal cost":{"kind":"emoji","id":"em","emoji":"➕","caption":"邊際成本"},"maturity":{"kind":"emoji","id":"em","emoji":"📅","caption":"到期／成熟"},"advocate":{"kind":"emoji","id":"em","emoji":"📣","caption":"主張提倡"},"credit spread":{"kind":"chart","id":"credit"},"resolution":{"kind":"chart","id":"outlook"},"rate hike":{"kind":"chart","id":"yield"},"capex":{"kind":"chart","id":"factory"},"dry powder":{"kind":"chart","id":"inflows"},"discount":{"kind":"chart","id":"valuation"},"compound":{"kind":"chart","id":"growth"},"leverage":{"kind":"chart","id":"credit"},"off-balance-sheet":{"kind":"chart","id":"document"},"obligations":{"kind":"chart","id":"document"},"backlog":{"kind":"chart","id":"inventory"},"elevated":{"kind":"chart","id":"volatility"},"pause":{"kind":"chart","id":"clock"},"market value":{"kind":"chart","id":"valuation"},"restraint":{"kind":"chart","id":"hedge"},"amassed":{"kind":"chart","id":"wealth"},"reinstated":{"kind":"chart","id":"aboutface"},"confidential":{"kind":"chart","id":"document"},"smuggled":{"kind":"chart","id":"warning"},"hearing":{"kind":"chart","id":"legal"},"class-action":{"kind":"chart","id":"legal"},"bundling":{"kind":"chart","id":"compare"},"petition":{"kind":"chart","id":"document"},"filing":{"kind":"chart","id":"document"},"complaint":{"kind":"chart","id":"legal"},"overhaul":{"kind":"chart","id":"factory"},"pay off":{"kind":"chart","id":"earnings"},"output":{"kind":"chart","id":"factory"},"closure":{"kind":"chart","id":"slash"},"lawmakers":{"kind":"chart","id":"legal"},"alleged":{"kind":"chart","id":"legal"},"testify":{"kind":"chart","id":"legal"},"encryption":{"kind":"chart","id":"unlock"},"quantum-proof":{"kind":"chart","id":"brain"},"withstand":{"kind":"chart","id":"support"},"robust":{"kind":"chart","id":"support"},"theoretical":{"kind":"chart","id":"trajectory"},"cryptographic":{"kind":"chart","id":"unlock"},"briefed":{"kind":"chart","id":"signal"},"rolled out":{"kind":"chart","id":"growth"},"affiliated":{"kind":"chart","id":"handshake"},"compliance":{"kind":"chart","id":"legal"},"export-control":{"kind":"chart","id":"legal"},"breach":{"kind":"chart","id":"warning"},"exposed":{"kind":"chart","id":"warning"},"standards":{"kind":"chart","id":"document"},"investigation":{"kind":"chart","id":"search"},"agendas":{"kind":"chart","id":"document"},"weaknesses":{"kind":"chart","id":"risk"},"claims":{"kind":"chart","id":"document"},"incident":{"kind":"chart","id":"warning"}};

(function (global) {
  function norm(w) {
    return String(w || "")
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9+'%\- ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function variants(w) {
    const n = norm(w);
    const out = [n];
    if (n.indexOf("-") >= 0) out.push(n.replace(/-/g, " "), n.replace(/-/g, ""));
    if (n.indexOf(" ") >= 0) out.push(n.replace(/ /g, "-"), n.replace(/ /g, ""));
    if (n.length > 4 && n.endsWith("s") && !n.endsWith("ss") && !n.endsWith("us") && !n.endsWith("is")) out.push(n.slice(0, -1));
    if (n.length > 5 && n.endsWith("es")) out.push(n.slice(0, -2));
    if (n.length > 6 && n.endsWith("ing")) out.push(n.slice(0, -3), n.slice(0, -3) + "e");
    if (n.length > 5 && n.endsWith("ed")) out.push(n.slice(0, -2), n.slice(0, -1));
    if (n.endsWith("ies") && n.length > 5) out.push(n.slice(0, -3) + "y");
    const uniq = [];
    out.forEach(function (x) { if (x && uniq.indexOf(x) < 0) uniq.push(x); });
    return uniq;
  }

  const RULES = [
    [/drawdown|sell-?off|tumble|slump|plunge|crash|correction|bloodbath|downturn|pullback|underperform/, "drawdown"],
    [/\brally\b|\bsurge\b|soar|skyrocket|rebound|recover|bullish|boom|appreciat|upward pressure/, "rally"],
    [/volatil|fluctuat|chopp|turbulen|swirl/, "volatility"],
    [/bottleneck|constrain|shortag|scarce|outage/, "bottleneck"],
    [/inflow|\binvest|fundraising|financing|\bfunds\b|\bfinance\b/, "inflows"],
    [/outflow|withdraw|bleed/, "outflows"],
    [/allocat|portfolio|diversif|underweight|overweight|quintile/, "allocation"],
    [/\bbubble\b|\bbust\b|overblown/, "bubble"],
    [/yield|treasur|mortgage rate|break-even rate|hawkish|dovish|tightening|\bhiking\b|monetary/, "yield"],
    [/inflat|running hot/, "inflation"],
    [/valuation|market cap|market capitalization|offering price|opening price|\bipo\b|initial public|fully diluted|\blisting\b/, "valuation"],
    [/\bdemand\b|appetite|insatiable|consumption/, "demand"],
    [/inventory|stockpile|bill of materials|unsold/, "inventory"],
    [/supply chain|logistics|offshoring/, "supplychain"],
    [/gridlock|stalemate|deadlock|bipartisan|compromise/, "gridlock"],
    [/bear market|risk-off|defensive/, "bear"],
    [/recession|languish|\banemic\b/, "recession"],
    [/dip-?buy|buy the dip/, "dipbuy"],
    [/basis points?|fractionally/, "basispoints"],
    [/year-over-year|\byoy\b|annualized|run rate|fiscal year|\bquarters?\b|sequentially/, "yoy"],
    [/deficit|in the red|operating loss/, "deficit"],
    [/earnings?|revenue|payoff|lucrative|\breturns\b/, "earnings"],
    [/guidance|outlook|prospects|barometer|leading indicator|\bgauge\b|benchmark/, "outlook"],
    [/headwind|setback|disruption|derail/, "headwind"],
    [/momentum|keep pace/, "momentum"],
    [/\bpeak\b|milestone/, "peak"],
    [/cyclical|seasonality|rotation/, "cycle"],
    [/vertical integrat|vertically integrated/, "vertical"],
    [/chipset|semiconductor|\bchip\b|accelerated computing|compute-intensive|\binference\b|\bcompute\b|workloads/, "chip"],
    [/infrastructure|manufactur|volume production|refinery|build-out|cycle time/, "factory"],
    [/spacefaring|heat shield|reusab|\breuse\b/, "rocket"],
    [/multiplanetary|terrestrial|biosphere|civilization/, "planets"],
    [/power efficient|hydrocarbon|\bbuffer\b/, "energy"],
    [/\bunlock\b|unencumbered/, "unlock"],
    [/\bhedge\b|resilient|vulnerability/, "hedge"],
    [/caution|warned|backlash|consternation|unnerved/, "warning"],
    [/analysis|uncover|inspection|disclose|\bevidence\b|research/, "search"],
    [/\bsignal\b|commentary|commentaries|\bvoice\b/, "signal"],
    [/handshake|\bacquire\b|\bmerger\b/, "handshake"],
    [/timing|instantly|prolonged|\btenure\b/, "clock"],
    [/prioritize|first mover|poised to/, "target"],
    [/outweigh|surpass|outperform|hundredfold|tremendous|substantial|significant/, "compare"],
    [/\bslash\b|phase out|diminishing returns|\bdiminish\b/, "slash"],
    [/amass|abundance|wealthy|mass-affluent|\bassets\b/, "wealth"],
    [/about-face|reinvent|reshape|normalisation|normalization/, "aboutface"],
    [/trajectory|extrapolate|\bestimat/, "trajectory"],
    [/priced in/, "pricedin"],
    [/creditworth|securitiz|\bsecurities\b|private equity|\bequities\b|\bjunk\b/, "credit"],
    [/antitrust|regulator|regulatory|subpoena|\bdamages\b|unsupervised|supervision/, "legal"],
    [/subsidy|foot the bill|compensat/, "subsidy"],
    [/mortgage rate|household|dormitory/, "house"],
    [/trifecta/, "trifecta"],
    [/\bminutes\b|specification|\bpledge\b|commitment/, "document"],
    [/reinforcement learning|scaling laws|qubits|superposition|decoherence|dephasing|entangled|consciousness|truth-seeking|error correction|\bfidelity\b/, "brain"],
    [/bandwidth|frequencies|\bspectrum\b|hyperconnected|\bclouds\b|\bhub\b|interface|platforms/, "network"],
    [/autonomous|\bfleet\b|\bshuttle\b/, "car"],
    [/growth engine|productivity|penetration|\badoption\b|\brollout\b|\bdeploy\b/, "growth"],
    [/underpinning|\bsupport\b|\bbacker\b/, "support"],
    [/\brisk\b|gut-wrenching|\bdicey\b/, "risk"],
    [/\binflation\b/, "inflation"],
    [/\bbottleneck\b/, "bottleneck"],
    [/\ballocation\b/, "allocation"],
    [/\bdrawdown\b/, "drawdown"],
    [/\bvolatility\b/, "volatility"]
  ];

  function lookupEntry(word, pos, hinted) {
    const dict = global.EG_VISUAL_DICT || {};
    if (hinted && dict[norm(hinted)]) return dict[norm(hinted)];
    if (hinted && global.EG_VISUAL_CHARTS && global.EG_VISUAL_CHARTS[hinted]) {
      return { kind: "chart", id: hinted };
    }
    const vars = variants(word);
    for (let i = 0; i < vars.length; i++) {
      if (dict[vars[i]]) return dict[vars[i]];
    }
    const n = norm(word);
    for (let i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(n)) return { kind: "chart", id: RULES[i][1] };
    }
    const p = String(pos || "").toLowerCase();
    if (p.indexOf("phr") >= 0) return { kind: "fallback", id: "fb_phr" };
    if (p.indexOf("prep") >= 0) return { kind: "fallback", id: "fb_prep" };
    if (p.indexOf("adv") >= 0) return { kind: "fallback", id: "fb_adv" };
    if (p.indexOf("adj") >= 0) return { kind: "fallback", id: "fb_adj" };
    if (p.indexOf("v") === 0) return { kind: "fallback", id: "fb_v" };
    return { kind: "fallback", id: "fb_n" };
  }

  function wordVisualHTML(word, pos, hinted) {
    const info = lookupEntry(word, pos, hinted) || { kind: "fallback", id: "fb_n" };
    const caps = global.EG_VISUAL_CAPTION || {};
    let body = "";
    let cap = info.caption || caps[info.id] || "";
    if (info.kind === "chart" && global.EG_VISUAL_CHARTS && global.EG_VISUAL_CHARTS[info.id]) {
      body = global.EG_VISUAL_CHARTS[info.id]();
    } else if (info.kind === "emoji" && info.emoji) {
      body = '<span class="vem" role="img" aria-hidden="true">' + info.emoji + "</span>";
      cap = info.caption || cap;
    } else if (global.EG_VISUAL_FALLBACK_SVG) {
      body = global.EG_VISUAL_FALLBACK_SVG(info.id || "fb_n");
    }
    if (!body) return "";
    return '<div class="visual">' + body + (cap ? '<div class="vcap">' + cap + "</div>" : "") + "</div>";
  }

  global.EG_VISUAL_RULES = RULES;
  global.normVisualWord = norm;
  global.lookupVisual = lookupEntry;
  global.wordVisualHTML = wordVisualHTML;
})(window);
