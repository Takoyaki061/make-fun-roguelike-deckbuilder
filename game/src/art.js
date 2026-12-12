/* Hand-drawn inline SVG art: keeper, enemies, card glyphs, intent icons.
   No image files anywhere in the game. */
(function () {
  "use strict";
  window.LW = window.LW || {};

  var ICONS = {
    flame: '<path d="M12 2c2 5-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5 2.5 1 4 3.5 4 6.5A7 7 0 0 1 5 13.5C5 8 10 6 12 2z"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
    wick: '<path d="M11 21v-7h2v7zM12 3c1.6 2.2 2.6 3.8 2.6 5.4a2.6 2.6 0 1 1-5.2 0C9.4 6.8 10.4 5.2 12 3z"/>',
    spark: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
    blade: '<path d="M4 20L16 4l4-2-2 4L6 18zM3 17l4 4-2 1-3-3z"/>',
    moth: '<ellipse cx="7" cy="9" rx="6" ry="4" transform="rotate(-30 7 9)"/><ellipse cx="17" cy="9" rx="6" ry="4" transform="rotate(30 17 9)"/><ellipse cx="12" cy="13" rx="2.2" ry="6"/>',
    wave: '<path d="M2 15c3-5 6-5 9 0s6 5 9 0v4c-3 3-6 3-9 0S5 16 2 19zM2 8c3-5 6-5 9 0s6 5 9 0v3c-3 3-6 3-9 0S5 9 2 12z"/>',
    anchor: '<path d="M11 2h2v3h3v2h-3v9.2c3.4-.6 6-3 6.6-6.2H22c-.7 5.4-5 9.5-10 10-5-.5-9.3-4.6-10-10h2.4C5 13.2 7.6 15.6 11 16.2V7H8V5h3z"/>',
    soot: '<circle cx="8" cy="9" r="4"/><circle cx="15" cy="7" r="3"/><circle cx="13" cy="15" r="5"/><circle cx="6" cy="16" r="3"/>',
    lantern: '<path d="M9 2h6v2H9zM8 5h8l1 13H7zM10 8h4v7h-4zM8 20h8v2H8z"/>',
    chart: '<path d="M3 4l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 2v16M15 4v16" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    drop: '<path d="M12 2c3 5 6 8.6 6 12a6 6 0 1 1-12 0c0-3.4 3-7 6-12z"/>',
    beacon: '<path d="M10 22l1-9h2l1 9zM12 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM4 5l4 2-1 2-4-2zM20 5l-4 2 1 2 4-2z"/>',
    moon: '<path d="M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
    lens: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="3.4"/>',
    gull: '<path d="M2 13c4-6 8-6 10-1 2-5 6-5 10 1-4-1-7 0-10 3-3-3-6-4-10-3z"/>',
    bloom: '<circle cx="12" cy="7" r="3.4"/><circle cx="6.5" cy="12" r="3.4"/><circle cx="17.5" cy="12" r="3.4"/><circle cx="12" cy="13" r="2.6"/><path d="M12 16v6"/>',
    sun: '<circle cx="12" cy="12" r="4.6"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2" stroke="currentColor" stroke-width="2.2"/>',
    sword: '<path d="M14.5 3.5L20 2l-1.5 5.5L9 17l-2.5-2.5zM5 13l6 6-2.2 2.2-6-6zM3 19l2 2-1.6 1.6L1.4 20.6z"/>',
    heart: '<path d="M12 21C6 16 3 12.5 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 12.5 18 16 12 21z"/>',
    coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/>',
    skull: '<path d="M12 2a8 8 0 0 1 8 8c0 3-1.6 5-4 6v4h-8v-4c-2.4-1-4-3-4-6a8 8 0 0 1 8-8zM8.5 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm7 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>',
    shop: '<path d="M4 9l1.5-5h13L20 9a3.4 3.4 0 0 1-6.6 1.2A3.4 3.4 0 0 1 6.6 10 3.4 3.4 0 0 1 4 9zM5 13h14v8H5z"/>',
    rest: '<path d="M4 20l7-13 3 5 2-3 4 11zM2 20h20v2H2z"/>',
    event: '<path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>',
    deck: '<rect x="6" y="3" width="13" height="18" rx="2"/><rect x="3" y="6" width="13" height="15" rx="2" opacity=".55"/>',
    eye: '<path d="M2 12c3-5 6.5-7.5 10-7.5S19 7 22 12c-3 5-6.5 7.5-10 7.5S5 17 2 12z"/><circle cx="12" cy="12" r="3.2" fill="rgba(0,0,0,.45)"/>'
  };
  LW.icon = function (name, size) {
    return '<svg class="ic" width="' + (size || 20) + '" height="' + (size || 20) +
      '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      (ICONS[name] || ICONS.spark) + "</svg>";
  };

  function eyes(x1, x2, y, r, color) {
    return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>' +
      '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>';
  }

  var ART = {
    keeper: function () {
      return '<ellipse cx="100" cy="238" rx="62" ry="12" fill="rgba(0,0,0,.4)"/>' +
        '<path d="M62 236 L74 118 Q100 100 126 118 L140 236 Z" fill="#274b5c"/>' +
        '<path d="M74 118 Q100 100 126 118 L132 190 Q100 176 68 190 Z" fill="#2f5d72"/>' +
        '<path d="M62 236 L74 118 L86 124 L80 236 Z" fill="#1d3a47"/>' +
        '<circle cx="100" cy="92" r="27" fill="#e8c39a"/>' +
        '<path d="M70 88 Q72 52 100 50 Q128 52 130 88 L122 92 Q120 66 100 64 Q80 66 78 92 Z" fill="#f2b13c"/>' +
        '<rect x="66" y="84" width="68" height="9" rx="4" fill="#d9962a"/>' +
        eyes(90, 110, 94, 3.2, "#26303a") +
        '<path d="M92 108 Q100 113 108 108" stroke="#9c6b4a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M78 122 Q100 112 122 122 L118 140 Q100 132 82 140 Z" fill="#c94f42"/>' +
        '<path d="M126 130 Q156 140 162 168" stroke="#e8c39a" stroke-width="13" fill="none" stroke-linecap="round"/>' +
        '<line x1="162" y1="168" x2="162" y2="182" stroke="#8a6a3a" stroke-width="4"/>' +
        '<rect x="146" y="182" width="32" height="42" rx="5" fill="#3a2c1c"/>' +
        '<rect x="151" y="187" width="22" height="32" rx="3" fill="#ffd97a"/>' +
        '<circle cx="162" cy="203" r="26" fill="rgba(255,205,90,.35)"/>' +
        '<path d="M162 192c4 6-3 8-3 12a3.4 3.4 0 0 0 6.8 0c0-4-7-6-3.8-12z" fill="#ff9d2e"/>' +
        '<rect x="142" y="224" width="40" height="7" rx="3" fill="#8a6a3a"/>';
    },
    moth: function (hue) {
      return '<ellipse cx="52" cy="86" rx="50" ry="34" fill="' + hue + '" opacity=".9" transform="rotate(-24 52 86)"/>' +
        '<ellipse cx="148" cy="86" rx="50" ry="34" fill="' + hue + '" opacity=".9" transform="rotate(24 148 86)"/>' +
        '<ellipse cx="60" cy="140" rx="36" ry="22" fill="' + hue + '" opacity=".65" transform="rotate(18 60 140)"/>' +
        '<ellipse cx="140" cy="140" rx="36" ry="22" fill="' + hue + '" opacity=".65" transform="rotate(-18 140 140)"/>' +
        '<circle cx="52" cy="82" r="12" fill="rgba(40,30,20,.35)"/><circle cx="148" cy="82" r="12" fill="rgba(40,30,20,.35)"/>' +
        '<ellipse cx="100" cy="118" rx="21" ry="52" fill="#4a3a28"/>' +
        '<path d="M84 96h32M82 118h36M84 140h32" stroke="#6b543a" stroke-width="5"/>' +
        '<circle cx="100" cy="62" r="19" fill="#5a4630"/>' +
        '<path d="M88 48 Q70 24 52 20M112 48 Q130 24 148 20" stroke="#5a4630" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="52" cy="20" r="5" fill="#ffd97a"/><circle cx="148" cy="20" r="5" fill="#ffd97a"/>' +
        eyes(92, 108, 62, 4.6, "#ffe9a8");
    },
    crab: function (hue) {
      return '<ellipse cx="100" cy="196" rx="72" ry="13" fill="rgba(0,0,0,.35)"/>' +
        '<path d="M40 150 L12 182M52 164 L28 196M160 150 L188 182M148 164 L172 196" stroke="' + hue + '" stroke-width="11" stroke-linecap="round"/>' +
        '<circle cx="30" cy="86" r="27" fill="' + hue + '"/><circle cx="170" cy="86" r="27" fill="' + hue + '"/>' +
        '<path d="M30 60 L44 84 L18 88 ZM170 60 L156 84 L182 88 Z" fill="#f4e3cf"/>' +
        '<ellipse cx="100" cy="140" rx="64" ry="46" fill="' + hue + '"/>' +
        '<ellipse cx="100" cy="128" rx="48" ry="32" fill="rgba(255,255,255,.18)"/>' +
        '<line x1="84" y1="102" x2="80" y2="76" stroke="' + hue + '" stroke-width="7"/><line x1="116" y1="102" x2="120" y2="76" stroke="' + hue + '" stroke-width="7"/>' +
        '<circle cx="80" cy="72" r="10" fill="#fff4e0"/><circle cx="120" cy="72" r="10" fill="#fff4e0"/>' +
        eyes(80, 120, 72, 4.4, "#26303a") +
        '<path d="M78 152 Q100 140 122 152" stroke="rgba(0,0,0,.4)" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M64 122l8 8M92 114l8 8M120 122l8 8" stroke="rgba(0,0,0,.25)" stroke-width="4"/>';
    },
    wisp: function (hue) {
      return '<circle cx="100" cy="104" r="58" fill="' + hue + '" opacity=".28"/>' +
        '<path d="M100 34 Q140 74 134 118 Q130 148 112 136 Q104 162 92 138 Q74 156 68 122 Q60 72 100 34Z" fill="' + hue + '"/>' +
        '<path d="M100 58 Q124 86 120 116 Q104 100 92 120 Q80 88 100 58Z" fill="rgba(255,255,255,.55)"/>' +
        eyes(86, 114, 104, 6, "#12303a") +
        '<ellipse cx="100" cy="126" rx="8" ry="11" fill="#12303a"/>' +
        '<circle cx="46" cy="70" r="6" fill="' + hue + '"/><circle cx="158" cy="56" r="5" fill="' + hue + '"/><circle cx="164" cy="140" r="7" fill="' + hue + '" opacity=".7"/>';
    },
    gull: function (hue) {
      return '<ellipse cx="100" cy="202" rx="58" ry="11" fill="rgba(0,0,0,.35)"/>' +
        '<path d="M96 120 Q30 70 8 96 Q44 128 92 140Z" fill="#cfd6d4"/>' +
        '<path d="M108 118 Q168 56 196 84 Q160 126 112 140Z" fill="' + hue + '"/>' +
        '<ellipse cx="102" cy="146" rx="42" ry="52" fill="' + hue + '"/>' +
        '<ellipse cx="102" cy="160" rx="27" ry="36" fill="#fffdf4"/>' +
        '<circle cx="102" cy="88" r="27" fill="' + hue + '"/>' +
        '<path d="M124 92 L162 102 L124 112Z" fill="#f2a13c"/>' +
        '<circle cx="112" cy="84" r="5" fill="#26303a"/><circle cx="114" cy="82" r="1.8" fill="#fff"/>' +
        '<path d="M88 196v14M114 196v14M80 212h16M106 212h16" stroke="#f2a13c" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M70 70 Q86 52 104 62" stroke="#b9c4c2" stroke-width="6" fill="none" stroke-linecap="round"/>';
    },
    buoy: function (hue) {
      return '<ellipse cx="100" cy="208" rx="70" ry="12" fill="rgba(0,0,0,.4)"/>' +
        '<path d="M52 204 L72 96h56l20 108Z" fill="' + hue + '"/>' +
        '<path d="M62 160h76l5 26H57Z" fill="#f4e9d4"/>' +
        '<rect x="84" y="58" width="32" height="40" rx="5" fill="#3a2c1c"/>' +
        '<rect x="89" y="63" width="22" height="30" rx="3" fill="#ffd97a"/>' +
        '<path d="M100 70c4 6-3 8-3 12a3.4 3.4 0 0 0 6.8 0c0-4-7-6-3.8-12z" fill="#ff9d2e"/>' +
        '<path d="M72 58h56l-8-18H80Z" fill="#6b4a2f"/>' +
        '<circle cx="100" cy="30" r="9" fill="none" stroke="#c9a86a" stroke-width="5"/>' +
        eyes(84, 116, 128, 6, "#2b1c14") +
        '<path d="M78 146 Q100 136 122 146" stroke="#2b1c14" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M40 120 Q20 140 34 164M160 120 Q180 140 166 164" stroke="#8a6a3a" stroke-width="7" fill="none"/>';
    },
    eel: function (hue) {
      return '<path d="M34 196 Q20 120 78 108 Q140 96 128 52 Q122 26 150 22" stroke="' + hue + '" stroke-width="34" fill="none" stroke-linecap="round"/>' +
        '<path d="M34 196 Q20 120 78 108 Q140 96 128 52" stroke="rgba(255,255,255,.22)" stroke-width="12" fill="none" stroke-linecap="round"/>' +
        '<circle cx="152" cy="24" r="24" fill="' + hue + '"/>' +
        '<path d="M168 14 L196 26 L168 38Z" fill="#e8f4ee"/>' +
        '<path d="M176 24l4 7M186 26l3 6" stroke="#fff" stroke-width="3"/>' +
        '<circle cx="150" cy="18" r="5" fill="#0e2a24"/><circle cx="152" cy="16" r="1.8" fill="#fff"/>' +
        '<path d="M60 150 Q34 138 30 112 Q56 118 68 136Z" fill="' + hue + '" opacity=".8"/>' +
        '<circle cx="70" cy="128" r="5" fill="rgba(255,255,255,.5)"/><circle cx="104" cy="104" r="4" fill="rgba(255,255,255,.5)"/>';
    },
    bat: function (hue) {
      return '<path d="M92 96 Q40 40 6 62 Q26 84 18 108 Q44 100 52 128 Q74 108 94 122Z" fill="' + hue + '"/>' +
        '<path d="M108 96 Q160 40 194 62 Q174 84 182 108 Q156 100 148 128 Q126 108 106 122Z" fill="' + hue + '"/>' +
        '<ellipse cx="100" cy="128" rx="27" ry="42" fill="#3c3352"/>' +
        '<circle cx="100" cy="84" r="24" fill="#3c3352"/>' +
        '<path d="M82 68 L74 38 L96 56ZM118 68 L126 38 L104 56Z" fill="#3c3352"/>' +
        eyes(90, 110, 84, 4.6, "#ffd97a") +
        '<path d="M90 100l4 9 4-9M104 100l4 9 4-9" fill="#fff4e0"/>' +
        '<circle cx="60" cy="160" r="5" fill="#6b5f8f"/><circle cx="140" cy="168" r="6" fill="#6b5f8f"/><circle cx="100" cy="190" r="4" fill="#6b5f8f"/>';
    },
    maw: function (hue) {
      return '<ellipse cx="100" cy="204" rx="72" ry="12" fill="rgba(0,0,0,.4)"/>' +
        '<path d="M34 190 Q22 90 74 58 Q100 42 126 58 Q178 90 166 190Z" fill="' + hue + '"/>' +
        '<ellipse cx="100" cy="128" rx="48" ry="44" fill="#2b1220"/>' +
        '<path d="M58 102l10 22 10-18 10 22 10-22 10 18 10-22 8 16-6 12H64Z" fill="#fff4e0"/>' +
        '<path d="M64 158l9-18 10 14 10-16 10 16 10-14 9 18-8 10H72Z" fill="#f0dfc8"/>' +
        '<ellipse cx="100" cy="140" rx="20" ry="12" fill="#7a2b4a"/>' +
        eyes(66, 134, 66, 7, "#ffd97a") +
        '<path d="M52 52 Q70 30 92 40M148 52 Q130 30 108 40" stroke="' + hue + '" stroke-width="8" fill="none" stroke-linecap="round"/>' +
        '<circle cx="52" cy="50" r="6" fill="#ffd97a"/><circle cx="148" cy="50" r="6" fill="#ffd97a"/>';
    },
    remnant: function (hue) {
      return '<ellipse cx="100" cy="238" rx="58" ry="11" fill="rgba(0,0,0,.4)"/>' +
        '<path d="M64 236 L76 116 Q100 100 124 116 L138 236Z" fill="#17141f"/>' +
        '<path d="M76 116 Q100 100 124 116 L130 186 Q100 172 70 186Z" fill="#221d30"/>' +
        '<circle cx="100" cy="90" r="26" fill="#cfc4ae"/>' +
        '<path d="M72 86 Q74 52 100 50 Q126 52 128 86 L120 90 Q118 66 100 64 Q82 66 80 90Z" fill="' + hue + '" opacity=".85"/>' +
        '<rect x="68" y="82" width="64" height="8" rx="4" fill="#8a6a2a"/>' +
        eyes(90, 110, 92, 5, "#0c0a12") +
        '<circle cx="90" cy="92" r="2" fill="#7fd8c9"/><circle cx="110" cy="92" r="2" fill="#7fd8c9"/>' +
        '<path d="M88 110h24M92 110v8M100 110v8M108 110v8" stroke="#8d8272" stroke-width="3"/>' +
        '<path d="M124 128 Q152 138 158 164" stroke="#cfc4ae" stroke-width="11" fill="none" stroke-linecap="round"/>' +
        '<rect x="142" y="176" width="32" height="42" rx="5" fill="#241d16"/>' +
        '<rect x="147" y="181" width="22" height="32" rx="3" fill="#3d4a52"/>' +
        '<circle cx="158" cy="197" r="7" fill="#7fd8c9" opacity=".8"/>';
    },
    tender: function () {
      return '<ellipse cx="52" cy="80" rx="54" ry="38" fill="#241d38" transform="rotate(-26 52 80)"/>' +
        '<ellipse cx="148" cy="80" rx="54" ry="38" fill="#241d38" transform="rotate(26 148 80)"/>' +
        '<ellipse cx="58" cy="146" rx="40" ry="24" fill="#1b1629" transform="rotate(16 58 146)"/>' +
        '<ellipse cx="142" cy="146" rx="40" ry="24" fill="#1b1629" transform="rotate(-16 142 146)"/>' +
        '<circle cx="50" cy="76" r="15" fill="none" stroke="#7fd8c9" stroke-width="3" opacity=".75"/>' +
        '<circle cx="150" cy="76" r="15" fill="none" stroke="#7fd8c9" stroke-width="3" opacity=".75"/>' +
        '<ellipse cx="100" cy="126" rx="24" ry="62" fill="#120e1d"/>' +
        '<path d="M80 104h40M78 130h44M80 156h40" stroke="#332a4d" stroke-width="5"/>' +
        '<circle cx="100" cy="60" r="22" fill="#1b1629"/>' +
        '<path d="M86 44 Q64 12 40 8M114 44 Q136 12 160 8" stroke="#332a4d" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<circle cx="40" cy="8" r="6" fill="#7fd8c9"/><circle cx="160" cy="8" r="6" fill="#7fd8c9"/>' +
        eyes(90, 110, 60, 5.4, "#aef2e2") +
        '<path d="M88 78 Q100 86 112 78" stroke="#7fd8c9" stroke-width="3" fill="none"/>' +
        '<path d="M100 96 l7 12-7 12-7-12Z" fill="#ffd97a"/>' +
        '<circle cx="100" cy="108" r="17" fill="rgba(255,217,122,.22)"/>';
    }
  };
  LW.sprite = function (art, hue, cls) {
    var fn = ART[art] || ART.moth;
    return '<svg class="sprite ' + (cls || "") + '" viewBox="0 0 200 250" aria-hidden="true">' +
      fn(hue || "#c9a86a") + "</svg>";
  };
})();
