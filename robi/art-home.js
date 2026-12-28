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
/* the place behind each one (scenes.js PIC_BACK; with none here: the table, which is right for food) */
Object.assign(PIC_ON, {});
/* where another thing goes on, in or under a place, for "The cat is on the box" (scenes.js PIC_AT) */
Object.assign(PIC_AT, {});
