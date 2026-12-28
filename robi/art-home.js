'use strict';
/* =========================================================
   ART: FOOD, HOME and CLOTHES, drawn for the lessons' framed pictures (scenes.js scenePic; the rules are at the top of art-animals.js)
   ========================================================= */
Object.assign(WORD_ART, {
  apple: () => { const g = scId('a'); return `<defs><clipPath id="${g}"><path d="M100 66 Q84 50 60 56 Q30 66 32 108 Q36 160 74 178 Q88 184 100 176 Q112 184 126 178 Q164 160 168 108 Q170 66 140 56 Q116 50 100 66Z"/></clipPath></defs>
    <path d="M100 66 Q84 50 60 56 Q30 66 32 108 Q36 160 74 178 Q88 184 100 176 Q112 184 126 178 Q164 160 168 108 Q170 66 140 56 Q116 50 100 66Z" fill="#f2473f"/>
    <g clip-path="url(#${g})"><path d="M170 60 Q160 150 92 186 H176Z" fill="#cf2f3a"/><path d="M46 78 Q42 108 54 132" stroke="#ff9d8f" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="60" cy="148" r="5.5" fill="#ff9d8f"/></g>
    <path d="M76 66 Q100 84 124 66" stroke="#a82230" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M100 74 Q98 48 110 30" stroke="#7a4a2b" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M108 44 Q120 16 156 24 Q150 54 112 52Z" fill="#5fc764"/><path d="M116 46 Q132 40 146 30" stroke="#3b9a4a" stroke-width="3.6" stroke-linecap="round" fill="none"/>`; },
  banana: () => `<path d="M58 36 Q50 32 52 24 Q60 18 70 24 L74 40 Q78 100 132 128 Q156 140 178 134 Q188 138 182 150 Q150 180 104 164 Q46 142 58 36Z" fill="#ffd534"/>
    <path d="M58 36 Q46 142 104 164 Q150 180 182 150 Q186 143 183 138 Q148 156 112 140 Q62 116 64 38Z" fill="#f2b518"/>
    <path d="M68 50 Q74 112 126 136 Q148 146 168 142" stroke="#fff0a8" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M52 24 Q60 18 70 24 L72 36 Q64 40 57 36Z" fill="#8a5a2b"/><path d="M178 134 Q190 136 183 150 Q174 148 172 138Z" fill="#6f4526"/><path d="M92 146 l8 5 M118 158 l8 3" stroke="#c98a10" stroke-width="4" stroke-linecap="round"/>`,
  pizza: () => { const g = scId('z'); return `<defs><clipPath id="${g}"><path d="M36 64 Q100 38 164 64 L108 176 Q100 186 92 176Z"/></clipPath></defs>
    <path d="M36 64 Q100 38 164 64 L108 176 Q100 186 92 176Z" fill="#ffcf52" stroke="#ffcf52" stroke-width="6" stroke-linejoin="round"/>
    <g clip-path="url(#${g})"><path d="M30 78 Q100 48 170 78 V58 H30Z" fill="#f0893a"/><path d="M164 62 L104 184 H176Z" fill="#f3b431" opacity=".6"/></g>
    <circle cx="76" cy="92" r="14" fill="#e8453f"/><circle cx="122" cy="96" r="14" fill="#e8453f"/><circle cx="99" cy="134" r="13" fill="#e8453f"/><g fill="#ff8a72"><circle cx="72" cy="88" r="3.4"/><circle cx="80" cy="96" r="2.6"/><circle cx="118" cy="92" r="3.4"/><circle cx="127" cy="99" r="2.6"/><circle cx="96" cy="130" r="3.2"/><circle cx="103" cy="138" r="2.4"/></g>
    <path d="M94 104 q5 -9 12 -5 q-2 10 -12 5Z M112 122 q9 -5 13 2 q-7 8 -13 -2Z M82 114 q-9 -3 -11 4 q8 6 11 -4Z" fill="#4fae55"/>
    <path d="M30 66 Q22 48 42 40 Q100 18 158 40 Q178 48 170 66 Q166 76 154 70 Q100 48 46 70 Q34 76 30 66Z" fill="#d9853b"/><path d="M42 52 Q100 30 158 52" stroke="#f5b46c" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M66 126 Q64 144 70 144 Q77 144 74 130Z M124 148 Q123 166 129 166 Q136 165 131 140Z" fill="#ffcf52"/>`; },
  water: () => { const g = scId('g'); return `<defs><clipPath id="${g}"><path d="M56 58 H144 L134 172 Q133 180 124 180 H76 Q67 180 66 172Z"/></clipPath></defs>
    <path d="M56 58 H144 L134 172 Q133 180 124 180 H76 Q67 180 66 172Z" fill="#e9f8ff" opacity=".92"/>
    <g clip-path="url(#${g})"><path d="M50 88 Q66 80 82 88 T114 88 T150 88 V184 H50Z" fill="#4db8f5"/><path d="M50 98 Q66 90 82 98 T114 98 T150 98 V184 H50Z" fill="#2f9fe6"/><path d="M58 162 H142 V184 H58Z" fill="#2386cc" opacity=".55"/>
    <rect x="80" y="94" width="25" height="25" rx="6" fill="#d8f2ff" opacity=".9" transform="rotate(-14 92 106)"/><rect x="104" y="104" width="22" height="22" rx="6" fill="#bfe7ff" opacity=".9" transform="rotate(16 115 115)"/>
    <g fill="#bfe7ff"><circle cx="86" cy="142" r="4.5"/><circle cx="112" cy="150" r="3.6"/><circle cx="96" cy="158" r="2.8"/></g></g>
    <path d="M56 58 H144 L134 172 Q133 180 124 180 H76 Q67 180 66 172Z" fill="none" stroke="#9ed7f2" stroke-width="6" stroke-linejoin="round"/><path d="M70 72 L76 158" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>
    <path d="M100 14 Q118 34 114 44 Q110 54 100 54 Q90 54 86 44 Q82 34 100 14Z" fill="#36a9ee"/><path d="M93 40 Q94 47 100 48" stroke="#d8f2ff" stroke-width="4" stroke-linecap="round" fill="none"/>`; },
  milk: () => { const g = scId('m'); return `<defs><clipPath id="${g}"><path d="M104 104 H168 L161 174 Q160 181 152 181 H120 Q112 181 111 174Z"/></clipPath></defs>
    <path d="M36 80 L50 46 H100 L114 80Z" fill="#ff9f8f"/><path d="M50 46 H100 V32 Q100 28 96 28 H54 Q50 28 50 32Z" fill="#ff6f61"/><path d="M50 40 H100" stroke="#d4513f" stroke-width="3.6"/>
    <path d="M36 80 H114 V174 Q114 182 106 182 H44 Q36 182 36 174Z" fill="#fffdf8"/><path d="M36 92 Q52 88 56 100 Q58 116 44 118 Q38 118 36 114Z M36 150 Q58 142 66 156 Q70 170 56 182 H44 Q36 182 36 174Z M92 80 Q90 98 106 100 L114 100 V80Z" fill="#4d4470"/><path d="M96 80 H114 V174 Q114 182 106 182 H96Z" fill="#23507e" opacity=".12"/>
    <ellipse cx="78" cy="130" rx="19" ry="13" fill="#ffb3c4"/><ellipse cx="71" cy="128" rx="2.6" ry="3.4" fill="#d9748f"/><ellipse cx="85" cy="128" rx="2.6" ry="3.4" fill="#d9748f"/>
    <path d="M104 104 H168 L161 174 Q160 181 152 181 H120 Q112 181 111 174Z" fill="#e9f4ff"/><g clip-path="url(#${g})"><path d="M100 122 Q112 116 124 122 T148 122 T172 122 V184 H100Z" fill="#fffefb"/><path d="M150 118 H172 V184 H142Z" fill="#dfe3f2" opacity=".6"/></g>
    <path d="M104 104 H168 L161 174 Q160 181 152 181 H120 Q112 181 111 174Z" fill="none" stroke="#a9c9e6" stroke-width="5.6" stroke-linejoin="round"/><path d="M118 132 L121 164" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`; },
  bread: () => `<path d="M58 176 Q34 178 36 154 Q24 138 30 112 Q28 78 60 70 Q100 60 146 70 Q176 76 174 112 Q178 138 168 154 Q170 178 146 176Z" fill="#c9793a"/>
    <path d="M52 178 Q30 178 34 152 Q20 138 24 112 Q24 80 56 74 Q84 68 108 76 Q132 84 130 114 Q134 138 122 152 Q126 178 104 178Z" fill="#e39a4f"/>
    <path d="M54 168 Q42 168 44 150 Q32 136 36 114 Q36 90 60 86 Q82 82 100 87 Q119 93 118 115 Q122 137 111 149 Q114 168 102 168Z" fill="#ffe3b3"/><g fill="#f3c98a"><ellipse cx="62" cy="108" rx="5" ry="3.6"/><ellipse cx="88" cy="102" rx="4" ry="3"/><ellipse cx="76" cy="126" rx="5" ry="3.6"/><ellipse cx="98" cy="128" rx="4" ry="3"/><ellipse cx="60" cy="144" rx="4" ry="3"/><ellipse cx="86" cy="150" rx="5" ry="3.4"/></g>
    <path d="M140 88 Q148 100 146 114 M156 92 Q164 104 160 118" stroke="#f3c08a" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M128 80 Q140 70 158 84" stroke="#e8a766" stroke-width="6" stroke-linecap="round" fill="none"/>`,
  egg: () => `<path d="M100 26 Q136 34 142 92 Q144 132 100 134 Q56 132 58 92 Q64 34 100 26Z" fill="#ffe9d2"/><path d="M118 36 Q138 56 142 92 Q144 132 100 134 Q80 133 69 124 Q128 126 118 36Z" fill="#f6cfa8"/>
    <path d="M78 62 Q84 48 94 44" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/><g fill="#eab98b"><circle cx="112" cy="74" r="2.8"/><circle cx="120" cy="90" r="2.2"/><circle cx="82" cy="84" r="2.4"/><circle cx="104" cy="58" r="2"/></g>
    <path d="M46 104 H154 Q154 150 116 158 H84 Q46 150 46 104Z" fill="#a98bf0"/><path d="M130 104 H154 Q154 150 116 158 H104 Q132 144 130 104Z" fill="#8a6bdc"/><path d="M48 116 Q62 128 75 116 T101 116 T127 116 T152 116" stroke="#ffd257" stroke-width="7" stroke-linecap="round" fill="none"/>
    <rect x="42" y="98" width="116" height="13" rx="6.5" fill="#c3adf7"/><path d="M86 156 H114 L118 172 H82Z" fill="#8a6bdc"/><path d="M62 183 Q64 170 84 169 H116 Q136 170 138 183Z" fill="#a98bf0"/>`,
  cake: () => `<path d="M88 182 L94 166 H106 L112 182Z" fill="#8fb4e0"/><ellipse cx="100" cy="183" rx="32" ry="5" fill="#8fb4e0"/><ellipse cx="100" cy="160" rx="84" ry="13" fill="#bcd6f2"/><ellipse cx="100" cy="156" rx="84" ry="12" fill="#e4f0fc"/>
    <path d="M38 96 H162 V146 Q162 158 100 158 Q38 158 38 146Z" fill="#f7b267"/><path d="M38 118 Q100 134 162 118 V130 Q100 146 38 130Z" fill="#fff3e2"/>
    <path d="M38 88 Q38 74 100 74 Q162 74 162 88 V104 Q160 116 152 110 Q146 104 140 110 Q136 124 128 122 Q120 120 118 112 Q112 106 106 112 Q104 128 95 127 Q87 126 86 114 Q80 107 74 113 Q70 121 63 119 Q56 116 55 109 Q48 104 43 108 Q38 108 38 100Z" fill="#ff8fb8"/>
    <ellipse cx="100" cy="86" rx="60" ry="11" fill="#ffb3cf"/><path d="M54 98 V102 M148 96 V100" stroke="#ffd0e2" stroke-width="7" stroke-linecap="round"/>
    <g><rect x="95" y="46" width="10" height="36" rx="4" fill="#53d3f5"/><path d="M95 58 L105 52 M95 70 L105 64" stroke="#fff" stroke-width="4"/><path d="M100 18 Q111 32 107 39 Q104 44 100 44 Q96 44 93 39 Q89 32 100 18Z" fill="#ffb52e"/><path d="M100 30 Q104 36 100 41 Q96 36 100 30Z" fill="#fff3b8"/></g>
    <circle cx="66" cy="78" r="10" fill="#f2473f"/><circle cx="63" cy="75" r="2.8" fill="#ffb1a8"/><circle cx="134" cy="78" r="10" fill="#f2473f"/><circle cx="131" cy="75" r="2.8" fill="#ffb1a8"/>
    <g stroke-width="4.4" stroke-linecap="round"><path d="M82 84 l5 3" stroke="#ffd257"/><path d="M116 88 l5 -3" stroke="#8f7cf0"/><path d="M84 94 l5 -2" stroke="#38d88f"/><path d="M112 78 l3 4" stroke="#fff"/></g>`
});
/* ---------- clothes ----------
   Each has a main colour of its own and one thing that says what it is: the dress its skirt, the coat its fur and long sleeves, the boots their tall
   shaft and thick sole (the shoe of the football world is low) */
Object.assign(WORD_ART, {
  dress: () => { const g = scId('d'); return `<defs><clipPath id="${g}"><path d="M69 94 H131 Q146 128 174 160 Q170 182 146 173 Q131 187 115 176 Q100 188 85 176 Q69 187 54 173 Q30 182 26 160 Q54 128 69 94Z"/></clipPath></defs>
    <path d="M100 42 V32 Q112 28 109 20 Q104 13 95 19" stroke="#8b90c9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M72 52 L100 40 L128 52" stroke="#c07a45" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M70 46 Q42 44 34 74 Q50 86 72 78Z" fill="#ff7fa5"/><path d="M130 46 Q158 44 166 74 Q150 86 128 78Z" fill="#e8638c"/><path d="M36 75 Q52 86 72 79 M164 75 Q148 86 128 79" stroke="#ffe3ec" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M66 47 Q72 42 80 45 Q86 64 100 64 Q114 64 120 45 Q128 42 134 47 L131 98 H69Z" fill="#ff7fa5"/><path d="M121 45 Q128 42 134 47 L131 98 H114 Q124 72 121 45Z" fill="#e8638c"/><path d="M79 46 Q85 66 100 66 Q115 66 121 46" stroke="#ffe3ec" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M69 94 H131 Q146 128 174 160 Q170 182 146 173 Q131 187 115 176 Q100 188 85 176 Q69 187 54 173 Q30 182 26 160 Q54 128 69 94Z" fill="#ff7fa5"/>
    <g clip-path="url(#${g})"><path d="M118 90 Q138 130 142 192 H190 V90Z" fill="#e8638c"/><path d="M85 104 Q80 140 85 178 M115 104 Q122 140 115 178" stroke="#d9557f" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/><g fill="#ffe3ec"><circle cx="66" cy="124" r="5"/><circle cx="50" cy="150" r="5"/><circle cx="70" cy="158" r="5"/><circle cx="98" cy="122" r="5"/><circle cx="102" cy="152" r="5"/><circle cx="132" cy="124" r="5"/><circle cx="130" cy="158" r="5"/><circle cx="152" cy="150" r="5"/></g></g>
    <path d="M68 93 H132" stroke="#ffd23f" stroke-width="12" stroke-linecap="round"/><path d="M98 96 L88 122 M102 96 L112 122" stroke="#f5b81f" stroke-width="8" stroke-linecap="round"/><path d="M100 93 Q84 72 74 80 Q68 94 76 106 Q86 112 100 93 Q116 72 126 80 Q132 94 124 106 Q114 112 100 93Z" fill="#ffd23f"/><path d="M80 88 Q80 94 82 98 M120 88 Q120 94 118 98" stroke="#e8a51a" stroke-width="3.4" stroke-linecap="round"/><rect x="93" y="85" width="14" height="16" rx="6" fill="#f5b81f"/>
    <path d="M76 60 V74" stroke="#ffc4d6" stroke-width="6" stroke-linecap="round"/>`; },
  coat: () => { const g = scId('o'); return `<defs><clipPath id="${g}"><path d="M66 46 Q100 38 134 46 Q142 96 152 170 Q152 181 142 181 H58 Q48 181 48 170 Q58 96 66 46Z"/></clipPath></defs>
    <path d="M70 46 Q50 48 44 72 L22 134 Q20 142 28 145 L42 150 Q50 152 53 144 L74 92Z" fill="#4fb86a"/><path d="M130 46 Q150 48 156 72 L178 134 Q180 142 172 145 L158 150 Q150 152 147 144 L126 92Z" fill="#388f52"/>
    <path d="M25 139 L50 147.5 M175 139 L150 147.5" stroke="#fff3e2" stroke-width="17" stroke-linecap="round"/>
    <path d="M66 46 Q100 38 134 46 Q142 96 152 170 Q152 181 142 181 H58 Q48 181 48 170 Q58 96 66 46Z" fill="#4fb86a"/>
    <g clip-path="url(#${g})"><path d="M122 40 Q130 120 128 190 H160 V40Z" fill="#43a35c"/><path d="M100 60 V184" stroke="#2f7a45" stroke-width="4"/><path d="M66 78 Q61 110 58 132" stroke="#8fdc9f" stroke-width="7" stroke-linecap="round" fill="none"/></g>
    <path d="M58 134 h28 v10 q0 5 -5 5 h-18 q-5 0 -5 -5Z M114 134 h28 v10 q0 5 -5 5 h-18 q-5 0 -5 -5Z" fill="#2f7a45"/>
    ${[88, 112, 136].map(y => `<path d="M87 ${y} H113" stroke="#fff3e2" stroke-width="4.6" stroke-linecap="round"/><rect x="92" y="${y-5.5}" width="16" height="11" rx="5.5" fill="#c07a45"/>`).join('')}
    <path d="M58 48 Q54 34 68 32 Q74 20 88 25 Q100 17 112 25 Q126 20 132 32 Q146 34 142 48 Q144 60 131 62 Q126 72 114 68 Q106 76 100 70 Q94 76 86 68 Q74 72 69 62 Q56 60 58 48Z" fill="#fff3e2"/><path d="M76 42 Q100 30 124 42 Q120 56 100 60 Q80 56 76 42Z" fill="#2f7a45"/>
    <path d="M66 52 q4 6 10 5 M124 57 q7 0 10 -6 M92 66 q8 4 16 0" stroke="#e6cfae" stroke-width="3.4" stroke-linecap="round" fill="none"/>`; },
  hat: () => { const g = scId('h'); return `<defs><clipPath id="${g}"><path d="M50 128 L58 66 Q62 44 100 44 Q138 44 142 66 L150 128 Q100 150 50 128Z"/></clipPath></defs>
    <path d="M50 116 Q22 134 10 160 Q10 172 24 174 Q60 184 100 184 Q140 184 176 174 Q190 172 190 160 Q178 134 150 116Z" fill="#2fa9b8"/><path d="M150 116 Q178 134 190 160 Q190 172 176 174 Q156 180 132 182 Q146 150 138 122Z" fill="#1f8b9c"/>
    <path d="M24 158 Q60 172 100 172 Q140 172 176 158 M36 144 Q66 156 100 156 Q134 156 164 144" stroke="#8fe0e6" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="9 7" fill="none"/>
    <path d="M50 128 L58 66 Q62 44 100 44 Q138 44 142 66 L150 128 Q100 150 50 128Z" fill="#3fc1cc"/>
    <g clip-path="url(#${g})"><path d="M122 40 Q134 90 130 150 H156 V40Z" fill="#2fa9b8"/><path d="M40 106 Q100 134 160 106 V126 Q100 156 40 126Z" fill="#ffd23f"/><path d="M128 118 L160 104 V128 L128 142Z" fill="#f5b81f"/></g>
    <ellipse cx="100" cy="58" rx="36" ry="10" fill="#7fdde3"/><path d="M68 78 Q64 90 63 102" stroke="#c4f3f5" stroke-width="7" stroke-linecap="round" fill="none"/>`; },
  socks: () => { const one = (x, y, r) => { const g = scId('s'), d = 'M20 12 H66 V82 Q66 94 78 99 L100 108 Q122 118 118 138 Q113 154 95 154 H50 Q20 154 20 124Z'; return `<g transform="translate(${x} ${y}) rotate(${r} 60 90)"><defs><clipPath id="${g}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="#8f7cf0"/>
      <g clip-path="url(#${g})"><path d="M10 48 H76 M10 74 H76" stroke="#ffd23f" stroke-width="13"/><path d="M86 90 L70 164" stroke="#ffd23f" stroke-width="13"/><circle cx="20" cy="146" r="28" fill="#ff7f6a"/><path d="M100 96 Q92 128 102 164 H134 V96Z" fill="#ff7f6a"/><path d="M58 0 V84 Q58 96 72 102 L66 0Z" fill="#4b3aa8" opacity=".2"/></g>
      <rect x="14" y="4" width="58" height="21" rx="9" fill="#ff7f6a"/><path d="M27 10 v9 M38 10 v9 M49 10 v9 M60 10 v9" stroke="#e0604c" stroke-width="3.4" stroke-linecap="round"/></g>`; };
    return one(66, 16, 4) + one(2, 28, 0); },
  jeans: () => { const g = scId('j'); return `<defs><clipPath id="${g}"><path d="M56 26 H144 Q152 84 160 176 Q160 182 153 182 H117 Q111 182 110 176 L100 92 L90 176 Q89 182 83 182 H47 Q40 182 40 176 Q48 84 56 26Z"/></clipPath></defs>
    <path d="M56 26 H144 Q152 84 160 176 Q160 182 153 182 H117 Q111 182 110 176 L100 92 L90 176 Q89 182 83 182 H47 Q40 182 40 176 Q48 84 56 26Z" fill="#4a86d8"/>
    <g clip-path="url(#${g})"><path d="M80 90 L100 84 L92 190 H76Z M140 20 Q144 100 138 190 H170 V20Z" fill="#356bb8"/><path d="M36 164 H94 V186 H36Z M106 164 H164 V186 H106Z" fill="#9cc4f2"/><path d="M36 164 H94 M106 164 H164" stroke="#2c5a9e" stroke-width="4"/><path d="M68 92 Q64 120 62 148 M124 92 Q129 120 131 148" stroke="#83b1ee" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M52 62 Q78 60 80 42 M148 62 Q122 60 120 42" stroke="#ffc36b" stroke-width="3.4" fill="none"/><path d="M100 42 V88 M112 42 Q114 70 101 74" stroke="#2c5a9e" stroke-width="3.6" fill="none"/></g>
    <rect x="52" y="18" width="96" height="23" rx="7" fill="#356bb8"/><path d="M58 36 H142" stroke="#ffc36b" stroke-width="2.6" stroke-dasharray="6 4.5"/><path d="M69 22 V44 M131 22 V44" stroke="#77a9ee" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="29" r="6.5" fill="#ffc93c"/><circle cx="98" cy="27" r="2" fill="#fff3b8"/>`; },
  scarf: () => { const a = scId('f'), b = scId('f'), c = scId('f'); return `<defs><clipPath id="${a}"><path d="M98 78 L136 70 L150 152 L110 158Z"/></clipPath><clipPath id="${b}"><path d="M70 84 L108 88 L98 168 L58 162Z"/></clipPath><clipPath id="${c}"><path d="M26 58 Q26 22 100 22 Q174 22 174 58 Q174 102 100 102 Q26 102 26 58Z M58 48 Q58 62 100 62 Q142 62 142 48 Q142 38 100 38 Q58 38 58 48Z" clip-rule="evenodd"/></clipPath></defs>
    <ellipse cx="100" cy="50" rx="46" ry="18" fill="#a8273a"/>
    <path d="M112 156 l-1 14 M121 155 l0 14 M130 154 l2 14 M139 152 l3 14 M147 150 l4 13" stroke="#cf2f3a" stroke-width="6" stroke-linecap="round"/><path d="M98 78 L136 70 L150 152 L110 158Z" fill="#cf2f3a" stroke="#cf2f3a" stroke-width="4" stroke-linejoin="round"/><g clip-path="url(#${a})"><path d="M96 118 L152 108 M100 142 L156 132" stroke="#f3dcc2" stroke-width="10"/></g>
    <path d="M61 162 l-3 14 M70 164 l-2 15 M79 165 l-1 15 M88 166 l0 15 M96 167 l1 14" stroke="#f2473f" stroke-width="6" stroke-linecap="round"/><path d="M70 84 L108 88 L98 168 L58 162Z" fill="#f2473f" stroke="#f2473f" stroke-width="4" stroke-linejoin="round"/><g clip-path="url(#${b})"><path d="M56 122 L112 130 M52 146 L110 154" stroke="#fff3e2" stroke-width="10"/></g>
    <path d="M26 58 Q26 22 100 22 Q174 22 174 58 Q174 102 100 102 Q26 102 26 58Z M58 48 Q58 62 100 62 Q142 62 142 48 Q142 38 100 38 Q58 38 58 48Z" fill="#f2473f" fill-rule="evenodd"/>
    <g clip-path="url(#${c})"><path d="M20 66 Q100 118 180 66 V110 H20Z" fill="#cf2f3a"/><path d="M52 60 L40 104 M78 62 L72 108 M122 62 L128 108 M148 60 L160 104" stroke="#fff3e2" stroke-width="10"/><path d="M34 52 Q38 34 62 30" stroke="#ff9d8f" stroke-width="7" stroke-linecap="round" fill="none"/></g>`; },
  boots: () => { const one = (x, y) => { const g = scId('b'), d = 'M54 16 H106 V130 H8 Q4 100 36 94 Q54 90 54 70Z'; return `<g transform="translate(${x} ${y})"><defs><clipPath id="${g}"><path d="${d}"/></clipPath></defs>
      <path d="M3 130 H111 V148 Q110 152 106 152 H80 Q76 152 75 148 L74 144 H12 Q4 144 4 134Z" fill="#8a4a2b"/><path d="${d}" fill="#ffc93c" stroke="#ffc93c" stroke-width="4" stroke-linejoin="round"/>
      <g clip-path="url(#${g})"><path d="M88 10 Q92 70 84 134 H112 V10Z" fill="#f0a92a"/><path d="M0 112 Q24 104 44 122 V136 H0Z" fill="#f0a92a"/></g><path d="M66 38 V74 Q66 88 58 94" stroke="#fff0a8" stroke-width="7" stroke-linecap="round" fill="none"/>
      <ellipse cx="80" cy="16" rx="28" ry="8.5" fill="#f0a92a"/><ellipse cx="80" cy="16" rx="21" ry="5" fill="#a8652f"/><path d="M6 130 H108" stroke="#c07a45" stroke-width="7" stroke-linecap="round"/></g>`; };
    return one(80, 14) + one(8, 30); },
  glasses: () => { const g = scId('g'), h = scId('g'); return `<defs><clipPath id="${g}"><circle cx="58" cy="140" r="38"/></clipPath><clipPath id="${h}"><circle cx="142" cy="140" r="38"/></clipPath></defs>
    <path d="M20 130 Q26 88 46 66 Q56 58 64 67 M180 130 Q174 88 154 66 Q144 58 136 67" stroke="#5a3fb0" stroke-width="10" stroke-linecap="round" fill="none"/>
    <circle cx="58" cy="140" r="38" fill="#dff4ff"/><circle cx="142" cy="140" r="38" fill="#dff4ff"/><g clip-path="url(#${g})"><path d="M30 164 L66 98 H84 L44 178Z" fill="#fff"/></g><g clip-path="url(#${h})"><path d="M114 164 L150 98 H168 L128 178Z" fill="#fff"/></g>
    <circle cx="58" cy="140" r="40" fill="none" stroke="#7a5be0" stroke-width="13"/><circle cx="142" cy="140" r="40" fill="none" stroke="#7a5be0" stroke-width="13"/><path d="M94 126 Q100 114 106 126" stroke="#5a3fb0" stroke-width="12" fill="none"/><path d="M28 122 Q36 108 50 104 M112 122 Q120 108 134 104" stroke="#b9a4fa" stroke-width="5" stroke-linecap="round" fill="none"/>`; }
});
/* ---------- the house ----------
   bed, door, sofa and bath are places too: other things are put on, in, under and next to them (PIC_AT below holds their heights) */
Object.assign(WORD_ART, {
  bed: () => { const g = scId('b'); return `<defs><clipPath id="${g}"><path d="M72 124 L96 102 H190 L168 124 V158 Q168 164 162 164 H78 Q72 164 72 158Z"/></clipPath></defs>
    <path d="M18 62 Q18 50 28 44 L42 35 Q56 28 56 44 V132 L18 150Z" fill="#dfa266"/><path d="M50 40 Q56 34 56 44 V132 L48 138 V42Z" fill="#c98a52"/>
    <path d="M168 104 L182 92 Q190 87 190 97 V144 L168 160Z" fill="#dfa266"/>
    <path d="M24 124 L50 102 H190 L168 124 V152 H24Z" fill="#fffdf8"/><path d="M24 124 H168 V152 H24Z" fill="#e4e0f4"/>
    <rect x="20" y="148" width="150" height="16" fill="#a8652f"/>
    <g transform="rotate(-14 62 104)"><path d="M30 94 Q28 84 38 85 Q62 90 86 85 Q96 84 94 94 Q91 102 94 110 Q96 120 86 119 Q62 114 38 119 Q28 120 30 110 Q33 102 30 94Z" fill="#fffdf8"/><path d="M30 110 Q32 105 32 101 Q62 108 93 100 Q92 105 94 110 Q96 120 86 119 Q62 114 38 119 Q28 120 30 110Z" fill="#d6cff0"/></g>
    <g clip-path="url(#${g})"><path d="M72 100 H196 V166 H72Z" fill="#4fa8f0"/><path d="M72 124 H168 L192 100 V166 H72Z" fill="#3a8ede"/><path d="M60 100 H112 L88 124 V166 H60Z" fill="#bfe7ff"/><path d="M60 124 H88 V166 H60Z" fill="#9fd3f7"/>
    <g fill="#ffd23f"><circle cx="110" cy="142" r="6"/><circle cx="136" cy="150" r="6"/><circle cx="156" cy="136" r="6"/><ellipse cx="122" cy="114" rx="6" ry="4"/><ellipse cx="150" cy="110" rx="6" ry="4"/></g></g>
    <rect x="12" y="52" width="17" height="130" rx="6" fill="#c07a45"/><circle cx="20.5" cy="50" r="10.5" fill="#c07a45"/><circle cx="17.5" cy="47" r="3" fill="#f0b478"/><path d="M17.5 72 V120" stroke="#e0a066" stroke-width="4" stroke-linecap="round"/>
    <rect x="160" y="100" width="17" height="82" rx="6" fill="#c07a45"/><circle cx="168.5" cy="98" r="10" fill="#c07a45"/><circle cx="165.5" cy="95" r="3" fill="#f0b478"/>`; },
  door: () => { const g = scId('d'); return `<defs><clipPath id="${g}"><path d="M56 182 V60 Q56 34 100 34 Q144 34 144 60 V182Z"/></clipPath></defs>
    <path d="M42 182 V56 Q42 20 100 20 Q158 20 158 56 V182Z" fill="#fff3e2"/><path d="M144 182 V60 Q144 46 131 40 L138 26 Q158 34 158 56 V182Z" fill="#ecd3b2"/>
    <path d="M56 182 V60 Q56 34 100 34 Q144 34 144 60 V182Z" fill="#ff6f61"/>
    <g clip-path="url(#${g})"><path d="M132 30 H150 V184 H132Z" fill="#e2564b"/><path d="M70 74 Q70 48 100 48 Q130 48 130 74 V88 H70Z" fill="#d94a58"/><path d="M75 74 Q75 53 100 53 Q125 53 125 74 V83 H75Z" fill="#c9f0ff"/><path d="M84 83 L104 53 H116 L98 83Z" fill="#fff" opacity=".8"/><path d="M100 50 V86" stroke="#d94a58" stroke-width="5"/>
    <rect x="71" y="102" width="22" height="26" rx="4" fill="#d94a58"/><rect x="71" y="138" width="22" height="30" rx="4" fill="#d94a58"/><rect x="100" y="138" width="22" height="30" rx="4" fill="#d94a58"/><rect x="100" y="102" width="22" height="26" rx="4" fill="#d94a58"/></g>
    <path d="M63 70 V130" stroke="#ff9d8f" stroke-width="5" stroke-linecap="round"/><circle cx="133" cy="124" r="8.5" fill="#d9851a"/><circle cx="132" cy="122" r="7.5" fill="#ffd23f"/><circle cx="129.5" cy="119.5" r="2.4" fill="#fff3b8"/>
    <rect x="38" y="172" width="124" height="11" rx="4" fill="#a8652f"/><path d="M44 176 H150" stroke="#c98a52" stroke-width="3.4" stroke-linecap="round"/>`; },
  sofa: () => `<path d="M42 162 L38 182 H50 L56 162Z M158 162 L162 182 H150 L144 162Z" fill="#7a4a2b"/>
    <path d="M30 130 V74 Q30 44 60 44 H140 Q170 44 170 74 V130Z" fill="#8a6bdc"/><path d="M41 126 V80 Q41 55 64 55 H98 V126Z" fill="#a98bf0"/><path d="M102 126 V55 H136 Q159 55 159 80 V126Z" fill="#9c7ce8"/><path d="M53 80 Q53 66 68 66" stroke="#cdbcfb" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="72" cy="88" r="3.6" fill="#7657cb"/><circle cx="130" cy="88" r="3.6" fill="#7657cb"/>
    <path d="M24 122 H176 V162 Q176 170 168 170 H32 Q24 170 24 162Z" fill="#7657cb"/><path d="M34 120 Q34 113 42 113 H98 V146 H34Z" fill="#c3adf7"/><path d="M102 113 H158 Q166 113 166 120 V146 H102Z" fill="#b59cf4"/><path d="M34 136 H98 V146 H34Z M102 136 H166 V146 H102Z" fill="#9c7ce8"/>
    <path d="M9 104 Q9 86 26 86 Q43 86 43 104 V162 Q43 170 35 170 H17 Q9 170 9 162Z" fill="#a98bf0"/><path d="M157 104 Q157 86 174 86 Q191 86 191 104 V162 Q191 170 183 170 H165 Q157 170 157 162Z" fill="#8a6bdc"/><path d="M19 108 Q19 96 28 96" stroke="#cdbcfb" stroke-width="6" stroke-linecap="round" fill="none"/>
    <g transform="rotate(-12 64 98)"><rect x="46" y="78" width="38" height="37" rx="9" fill="#ffd23f"/><path d="M75 78 q9 0 9 9 v19 q0 9 -9 9 h-9 q11 -16 9 -37Z" fill="#f5b81f"/><circle cx="63" cy="97" r="4.2" fill="#e8921a"/></g>`,
  bath: () => { const g = scId('b'); return `<defs><clipPath id="${g}"><path d="M20 104 H180 Q180 166 138 168 H62 Q20 166 20 104Z"/></clipPath></defs>
    <path d="M52 158 Q46 170 34 172 Q30 182 42 182 Q58 182 64 164Z M148 158 Q154 170 166 172 Q170 182 158 182 Q142 182 136 164Z" fill="#ffc93c"/>
    <path d="M170 104 V56 Q170 38 156 38 Q143 38 143 54" stroke="#8b90c9" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M136 56 H150" stroke="#8b90c9" stroke-width="9" stroke-linecap="round"/><path d="M160 76 H181" stroke="#a9b0e6" stroke-width="8" stroke-linecap="round"/><circle cx="184" cy="76" r="6.5" fill="#ff6f61"/>
    <path d="M144 67 Q151 77 149 82 Q147 86 144 86 Q141 86 139 82 Q137 77 144 67Z" fill="#4db8f5"/>
    <g fill="#d9eefc"><circle cx="24" cy="86" r="12"/><circle cx="38" cy="69" r="17"/><circle cx="54" cy="87" r="13"/><circle cx="74" cy="94" r="11"/><circle cx="92" cy="96" r="10"/><circle cx="109" cy="95" r="11"/><circle cx="126" cy="97" r="8"/></g><g fill="#fff"><circle cx="35" cy="66" r="11.5"/><circle cx="22" cy="84" r="7.5"/><circle cx="52" cy="85" r="8"/><circle cx="73" cy="92" r="6.5"/><circle cx="91" cy="94" r="5.5"/><circle cx="108" cy="93" r="6.5"/></g>
    <g fill="none" stroke="#8fd3fa" stroke-width="3.4"><circle cx="54" cy="36" r="9"/><circle cx="26" cy="38" r="6"/><circle cx="66" cy="60" r="5"/></g><g fill="#fff"><circle cx="51" cy="33" r="2.4"/><circle cx="24.5" cy="36" r="1.8"/></g>
    <path d="M20 104 H180 Q180 166 138 168 H62 Q20 166 20 104Z" fill="#fffdf8"/><g clip-path="url(#${g})"><path d="M156 100 Q152 156 96 170 H190 V100Z" fill="#dcd9ee"/><path d="M16 116 H184" stroke="#e6e2f2" stroke-width="7"/></g>
    <rect x="10" y="94" width="180" height="17" rx="8.5" fill="#fffdf8"/><path d="M20 107 H178" stroke="#cfcbe6" stroke-width="4" stroke-linecap="round"/><path d="M38 124 Q42 142 52 150" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>`; },
  shower: () => { const g = scId('w'); return `<defs><clipPath id="${g}"><rect x="22" y="18" width="156" height="152" rx="14"/></clipPath></defs>
    <rect x="22" y="18" width="156" height="152" rx="14" fill="#c9ecfb"/><g clip-path="url(#${g})"><path d="M22 56 H178 M22 94 H178 M22 132 H178 M60 18 V170 M98 18 V170 M136 18 V170" stroke="#fff" stroke-width="4"/>
    <path d="M136 30 H182 V174 H142 Q134 168 138 150 Q146 100 136 30Z" fill="#ff8fb8"/><path d="M150 30 Q158 100 150 172 M166 30 Q172 100 167 172" stroke="#e8638c" stroke-width="6" fill="none"/></g>
    <path d="M124 30 H184" stroke="#8b90c9" stroke-width="8" stroke-linecap="round"/>
    <path d="M44 150 V54 Q44 32 64 32 Q82 32 82 46" stroke="#8b90c9" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="44" cy="128" r="11" fill="#6d73b3"/><circle cx="44" cy="128" r="5" fill="#ff6f61"/>
    <path d="M52 68 Q54 46 82 46 Q110 46 112 68 Q112 73 106 73 H58 Q52 73 52 68Z" fill="#a9b0e6"/><path d="M96 48 Q111 53 112 68 Q112 73 106 73 H92Z" fill="#8b90c9"/><path d="M62 62 Q66 55 76 54" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    <path d="M64 82 L61 104 M82 82 V106 M100 82 L104 104 M72 116 L70 136 M94 116 L97 136 M112 118 L116 138" stroke="#2f9fe6" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M14 166 H186 Q188 182 174 182 H26 Q12 182 14 166Z" fill="#fffdf8"/><path d="M18 177 Q20 182 26 182 H174 Q182 182 184 175Z" fill="#cfcbe6"/><g fill="#fff"><circle cx="62" cy="163" r="8"/><circle cx="76" cy="159" r="10"/><circle cx="92" cy="162" r="9"/><circle cx="106" cy="164" r="6"/></g><rect x="50" y="162" width="66" height="7" rx="3.5" fill="#fffdf8"/>`; },
  lamp: () => { const g = scId('l'); return `<defs><clipPath id="${g}"><path d="M66 24 H134 L164 96 Q164 102 158 102 H42 Q36 102 36 96Z"/></clipPath></defs>
    <circle cx="100" cy="98" r="84" fill="#ffe98a" opacity=".45"/><ellipse cx="100" cy="102" rx="56" ry="7" fill="#fff6c9"/>
    <path d="M93 98 H107 V126 H93Z" fill="#c07a45"/><path d="M100 118 Q132 122 130 146 Q128 164 112 170 H88 Q72 164 70 146 Q68 122 100 118Z" fill="#4fa8f0"/><path d="M106 119 Q132 124 130 146 Q128 164 112 170 H98 Q116 154 106 119Z" fill="#2f7fd0"/><path d="M82 140 Q84 132 92 129" stroke="#bfe7ff" stroke-width="6.5" stroke-linecap="round" fill="none"/>
    <path d="M62 182 Q62 168 78 168 H122 Q138 168 138 182Z" fill="#c07a45"/><path d="M118 168 H122 Q138 168 138 182 H118Z" fill="#a8652f"/>
    <path d="M66 24 H134 L164 96 Q164 102 158 102 H42 Q36 102 36 96Z" fill="#ffd23f"/><g clip-path="url(#${g})"><path d="M118 20 L140 106 H170 V20Z" fill="#f5b81f"/><path d="M30 90 H170 V106 H30Z M60 20 H140 V32 H60Z" fill="#ff8f6f"/><path d="M134 90 H170 V106 H138Z M121 20 H140 V32 H124Z" fill="#e8705a"/><path d="M70 44 L60 74" stroke="#fff3b8" stroke-width="8" stroke-linecap="round"/></g>
    <path d="M142 102 V124" stroke="#8b90c9" stroke-width="3.6" stroke-linecap="round"/><circle cx="142" cy="129" r="6" fill="#ff6f61"/>`; },
  clock: () => `<path d="M58 160 L44 180 M142 160 L156 180" stroke="#6d73b3" stroke-width="13" stroke-linecap="round"/>
    <path d="M100 36 V24" stroke="#6d73b3" stroke-width="9" stroke-linecap="round"/><path d="M88 21 H112" stroke="#8b90c9" stroke-width="10" stroke-linecap="round"/>
    <path d="M30 66 Q24 40 44 30 Q66 22 78 42Z M170 66 Q176 40 156 30 Q134 22 122 42Z" fill="#ffc93c"/><path d="M170 66 Q176 40 156 30 Q150 28 144 28 Q160 44 152 58Z" fill="#f0a92a"/><path d="M39 50 Q41 41 49 38" stroke="#fff3b8" stroke-width="5.5" stroke-linecap="round" fill="none"/>
    <circle cx="100" cy="108" r="70" fill="#f2473f"/><path d="M153 62 A70 70 0 0 1 62 167 A74 74 0 0 0 153 62Z" fill="#cf2f3a"/><circle cx="100" cy="108" r="55" fill="#fffdf8"/><path d="M139 69 A55 55 0 0 1 66 151 A62 62 0 0 0 139 69Z" fill="#e4e0f4"/>
    <path d="M100 62 V72 M100 144 V154 M54 108 H64 M136 108 H146" stroke="#2a2350" stroke-width="6.5" stroke-linecap="round"/><g fill="#8b90c9"><circle cx="122" cy="70" r="3"/><circle cx="138" cy="86" r="3"/><circle cx="138" cy="130" r="3"/><circle cx="122" cy="146" r="3"/><circle cx="78" cy="146" r="3"/><circle cx="62" cy="130" r="3"/><circle cx="62" cy="86" r="3"/><circle cx="78" cy="70" r="3"/></g>
    <path d="M100 108 L78 92" stroke="#2a2350" stroke-width="9" stroke-linecap="round"/><path d="M100 108 L124 80" stroke="#2a2350" stroke-width="6.5" stroke-linecap="round"/><circle cx="100" cy="108" r="7.5" fill="#f2473f"/><path d="M42 92 Q48 70 62 58" stroke="#ff9d8f" stroke-width="7" stroke-linecap="round" fill="none"/>`,
  key: () => `<g transform="translate(6 5) scale(.94) rotate(38 100 100)"><path d="M91 84 H109 V186 Q109 194 100 194 Q91 194 91 186Z" fill="#ffc93c"/><path d="M103 84 H109 V186 Q109 194 101 194 Q104 190 103 184Z" fill="#e8a51a"/><path d="M107 142 H130 Q134 142 134 146 V154 Q134 158 130 158 H107Z M107 166 H124 Q128 166 128 170 V178 Q128 182 124 182 H107Z" fill="#f0ab22"/>
    <rect x="85" y="80" width="30" height="13" rx="6" fill="#e8a51a"/>
    <path d="M100 2 Q124 0 126 22 Q150 22 150 46 Q148 68 126 68 Q120 84 100 84 Q80 84 74 68 Q52 68 50 46 Q50 22 74 22 Q76 0 100 2Z M100 26 Q80 26 80 45 Q80 62 100 62 Q120 62 120 45 Q120 26 100 26Z" fill="#ffc93c" fill-rule="evenodd"/><path d="M126 22 Q150 22 150 46 Q148 68 126 68 Q120 84 100 84 Q92 84 86 81 Q112 78 118 60 Q138 58 137 42 Q136 28 126 22Z" fill="#f0ab22"/><path d="M62 46 Q62 34 76 32 M88 14 Q94 10 100 11" stroke="#fff3b8" stroke-width="6" stroke-linecap="round" fill="none"/></g>`
});
/* the place behind each one (scenes.js PIC_BACK; with none here: the table, which is right for food) */
const inRoom = ks => ks.split(' ').forEach(k => PIC_ON[k] = 'room');
inRoom('dress coat hat socks jeans scarf boots glasses bed door sofa bath shower lamp clock key');
/* where another thing goes on, in or under a place, for "The cat is on the box" (scenes.js PIC_AT) */
Object.assign(PIC_AT, {
  bed:  { on:116, onx:124, top:38, rim:98, legs:[20.5, 168.5], leg:'#c07a45' },
  sofa: { on:128, top:44, rim:52, legs:[42, 158], leg:'#7a4a2b' },
  bath: { on:94, top:34, rim:82, legs:[42, 158], leg:'#ffc93c' },
  door: { on:20, in:[100, 182, .5] }
});
