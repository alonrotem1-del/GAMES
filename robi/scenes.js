'use strict';
/* =========================================================
   ROBI SCENES — the new look of a lesson: the world's evening landscape behind it, Robi in it with a mood that follows the exercise,
   framed pictures drawn for the words, and (maths) the answer typed inside the sum over a mat of tens and ones.
   It grows world by world: only the worlds listed in SCENES have it, every other lesson is exactly as it was. The other files only ask
   ("is there a scene?") through lessonScene, sceneRobi, sceneMood, scenePic and sceneMaths; the layout is scenes.css, which applies only
   while the lesson's .lscene is on the page. All drawings are original and drawn here (no files to load, so it works offline).
   ========================================================= */
const SCENES = { animals:'animals', food:'food', g2b:'maths' };      // a world's id (english.js UNITS, math.js MUNITS) → its scene
let SCENE = null;      // the scene of the lesson on screen, or null

/* ---------- drawing helpers ---------- */
let scUid = 0;
const scId = p => 'sc' + p + (++scUid);      // ids for gradients and clips: several drawings live on one page
const scRnd = n => { const x = Math.sin(n*12.9898 + 4.1)*43758.5453; return x - Math.floor(x); };      // fixed pseudo-random: the same sky every time
const scMix = (a, b, t) => { const v = s => [1,3,5].map(i => parseInt(s.slice(i, i+2), 16)), x = v(a), y = v(b); return '#' + x.map((c, i) => Math.round(c + (y[i]-c)*t).toString(16).padStart(2, '0')).join(''); };
const scEyes = (x1, x2, y, r) => [x1, x2].map(x => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.18}" fill="#2a2350"/><circle cx="${x+r*.34}" cy="${y-r*.42}" r="${r*.36}" fill="#fff"/><circle cx="${x-r*.3}" cy="${y+r*.45}" r="${r*.17}" fill="#fff" opacity=".7"/>`).join('');
const scCheeks = (x1, x2, y, r, c) => [x1, x2].map(x => `<circle cx="${x}" cy="${y}" r="${r||6}" fill="${c||'#ff8f8f'}" opacity=".45"/>`).join('');

/* ---------- the words' pictures: one flat, rounded style (200x200, standing on y=182) ---------- */
const WORD_ART = {
  dog: () => `<path d="M140 160 Q168 150 168 122" fill="none" stroke="#c98a52" stroke-width="15" stroke-linecap="round"/><path d="M168 124 V121" stroke="#fff3e2" stroke-width="15" stroke-linecap="round"/>
    <path d="M58 182 Q52 116 100 108 Q148 116 142 182Z" fill="#dfa266"/><path d="M58 182 Q56 158 62 142 Q72 160 71 182Z M142 182 Q144 158 138 142 Q128 160 129 182Z" fill="#c98a52"/>
    <path d="M78 122 Q100 110 122 122 Q126 160 100 166 Q74 160 78 122Z" fill="#fff3e2"/><path d="M76 184 Q72 164 86 162 Q100 164 97 184Z M124 184 Q128 164 114 162 Q100 164 103 184Z" fill="#fff3e2"/><path d="M83 184 v-6 M90 184 v-6 M110 184 v-6 M117 184 v-6" stroke="#dcc3a3" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M68 120 Q100 138 132 120" stroke="#ff6f61" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="100" cy="136" r="8.5" fill="#ffc93c"/><circle cx="100" cy="136" r="3.2" fill="#d99a0b"/>
    <path d="M54 78 Q54 34 100 34 Q146 34 146 78 Q146 122 100 122 Q54 122 54 78Z" fill="#dfa266"/>
    <path d="M100 34 Q92 60 100 78 Q108 60 100 34Z" fill="#fff3e2"/><path d="M104 74 Q102 46 128 46 Q146 58 143 88 Q132 98 116 94 Q106 88 104 74Z" fill="#8a5a35" opacity=".92"/>
    <ellipse cx="100" cy="99" rx="29" ry="21" fill="#fff3e2"/>
    <path d="M66 38 Q34 40 34 78 Q34 106 48 106 Q60 104 61 80 Q61 56 74 44Z M134 38 Q166 40 166 78 Q166 106 152 106 Q140 104 139 80 Q139 56 126 44Z" fill="#8a5a35"/><path d="M46 60 Q42 74 45 92 M154 60 Q158 74 155 92" stroke="#6f4526" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/>
    ${scEyes(80, 120, 76, 8.2)}<path d="M89 107 Q100 113 111 107 Q112 127 100 127 Q88 127 89 107Z" fill="#ff7d93"/><path d="M100 110 V120" stroke="#e55f79" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M100 98 Q100 109 86 108 M100 98 Q100 109 114 108" stroke="#2a2350" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M89 88 Q100 82 111 88 Q110 99 100 99.5 Q90 99 89 88Z" fill="#2a2350"/><ellipse cx="96" cy="89" rx="4" ry="2" fill="#fff" opacity=".55"/>
    ${scCheeks(72, 128, 95)}`,
  cat: () => { const g = scId('c'); return `<defs><clipPath id="${g}"><path d="M52 84 Q52 40 100 40 Q148 40 148 84 Q148 122 100 122 Q52 122 52 84Z"/></clipPath></defs>
    <path d="M138 168 Q186 172 174 124" fill="none" stroke="#f08a2c" stroke-width="15" stroke-linecap="round"/><path d="M176.3 134 Q175.5 129 174 124" fill="none" stroke="#fff3e2" stroke-width="15" stroke-linecap="round"/>
    <path d="M62 182 Q54 112 100 108 Q146 112 138 182Z" fill="#ffa53d"/><path d="M62 182 Q59 158 64 140 Q74 158 73 182Z M138 182 Q141 158 136 140 Q126 158 127 182Z" fill="#f08a2c"/>
    <path d="M80 122 Q100 108 120 122 Q124 158 100 164 Q76 158 80 122Z" fill="#fff3e2"/>
    <path d="M78 184 Q74 164 87 162 Q100 164 97 184Z M122 184 Q126 164 113 162 Q100 164 103 184Z" fill="#fff3e2"/><path d="M84 184 v-6 M91 184 v-6 M109 184 v-6 M116 184 v-6" stroke="#e3c8a6" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M57 72 L62 27 Q64 20 70 25 L94 46Z M143 72 L138 27 Q136 20 130 25 L106 46Z" fill="#ffa53d" stroke="#ffa53d" stroke-width="5" stroke-linejoin="round"/><path d="M66 56 L69 37 L82 49Z M134 56 L131 37 L118 49Z" fill="#ff9fb8" stroke="#ff9fb8" stroke-width="4" stroke-linejoin="round"/>
    <path d="M52 84 Q52 40 100 40 Q148 40 148 84 Q148 122 100 122 Q52 122 52 84Z" fill="#ffa53d"/>
    <g clip-path="url(#${g})"><path d="M100 36 V60 M86 38 L89 56 M114 38 L111 56" stroke="#e67a1c" stroke-width="7" stroke-linecap="round"/><path d="M48 88 L62 91 M50 102 L63 101 M152 88 L138 91 M150 102 L137 101" stroke="#e67a1c" stroke-width="6" stroke-linecap="round"/><ellipse cx="86" cy="106" rx="20" ry="17" fill="#fff3e2"/><ellipse cx="114" cy="106" rx="20" ry="17" fill="#fff3e2"/></g>
    ${scEyes(79, 121, 82, 8.5)}<path d="M94 95 Q100 92 106 95 Q104 102 100 102 Q96 102 94 95Z" fill="#ff6f8f"/><path d="M100 102 Q99 110 90 109 M100 102 Q101 110 110 109" stroke="#2a2350" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M66 100 L42 96 M66 107 L43 109 M134 100 L158 96 M134 107 L157 109" stroke="#b98a5a" stroke-width="2.4" stroke-linecap="round"/>${scCheeks(68, 132, 99)}`; },
  fish: () => { const g = scId('f'); return `<defs><clipPath id="${g}"><path d="M24 104 Q46 56 94 56 Q134 58 150 104 Q134 150 94 152 Q46 152 24 104Z"/></clipPath></defs>
    <path d="M140 104 Q160 66 184 66 Q190 68 184 82 Q176 104 184 126 Q190 140 184 142 Q160 142 140 104Z" fill="#ffb52e"/><path d="M150 104 L176 86 M150 104 L176 122 M150 104 H174" stroke="#e8921a" stroke-width="4" stroke-linecap="round"/>
    <path d="M72 62 Q88 28 122 40 Q128 44 122 64Z M84 146 Q96 172 118 168 Q124 164 118 144Z" fill="#ffb52e"/><path d="M92 54 Q98 44 108 42 M106 56 Q110 49 116 47" stroke="#e8921a" stroke-width="3.6" stroke-linecap="round" fill="none"/>
    <path d="M24 104 Q46 56 94 56 Q134 58 150 104 Q134 150 94 152 Q46 152 24 104Z" fill="#3fa9f0"/>
    <g clip-path="url(#${g})"><path d="M78 46 Q95 104 78 160 L10 160 V46Z" fill="#6cc6fc"/><path d="M16 120 Q80 148 156 114 V162 H16Z" fill="#d3eeff"/>
    ${[[98, 84], [98, 104], [116, 94], [116, 114], [132, 104], [98, 124]].map(([x, y]) => `<path d="M${x+6} ${y-8} Q${x-6} ${y} ${x+6} ${y+8}" stroke="#2a86cc" stroke-width="3.6" stroke-linecap="round" fill="none"/>`).join('')}</g>
    <path d="M84 104 Q104 98 112 112 Q104 126 86 118Z" fill="#ffb52e"/><path d="M92 108 L104 111 M92 113 L102 116" stroke="#e8921a" stroke-width="3" stroke-linecap="round"/>
    <circle cx="54" cy="92" r="12.5" fill="#fff"/><ellipse cx="52" cy="93" rx="7.2" ry="8.2" fill="#2a2350"/><circle cx="54.5" cy="89.5" r="2.8" fill="#fff"/>
    <path d="M30 112 Q38 122 50 117" stroke="#2a2350" stroke-width="3.6" stroke-linecap="round" fill="none"/><circle cx="60" cy="112" r="6" fill="#ff8fb0" opacity=".55"/>
    <g fill="none" stroke="#5bbdf0" stroke-width="3.5"><circle cx="24" cy="70" r="7"/><circle cx="36" cy="50" r="4.5"/><circle cx="20" cy="46" r="3"/></g>`; },
  bird: () => `<path d="M136 132 L178 150 Q184 154 178 159 L166 160 L172 168 Q173 174 166 173 L128 154Z" fill="#d94a58"/><path d="M144 141 L168 153 M140 150 L160 163" stroke="#b83747" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M86 164 V178 M112 164 V178" stroke="#f0932b" stroke-width="6" stroke-linecap="round"/><path d="M86 178 L74 183 M86 178 L87 184 M86 178 L97 183 M112 178 L100 183 M112 178 L113 184 M112 178 L123 183" stroke="#f0932b" stroke-width="5.4" stroke-linecap="round"/>
    <path d="M46 104 Q46 48 98 48 Q150 48 150 108 Q150 168 98 168 Q46 168 46 104Z" fill="#ff6b6b"/>
    <path d="M58 118 Q60 92 84 92 Q108 92 112 122 Q112 166 92 167 Q58 160 58 118Z" fill="#ffe3b8"/><path d="M72 126 q6 6 12 0 M88 126 q6 6 12 0 M80 138 q6 6 12 0" stroke="#f3bf82" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M94 50 Q86 26 100 22 Q104 30 104 36 Q110 26 120 30 Q118 42 108 52Z" fill="#d94a58"/>
    <path d="M114 100 Q150 92 160 122 Q160 146 134 148 Q112 142 114 100Z" fill="#e65560"/><path d="M124 122 Q136 130 150 124 M124 134 Q134 140 146 136" stroke="#b83747" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="70" cy="84" rx="13.5" ry="14.5" fill="#fff"/><ellipse cx="106" cy="84" rx="13.5" ry="14.5" fill="#fff"/><ellipse cx="72" cy="86" rx="7.6" ry="8.8" fill="#2a2350"/><ellipse cx="104" cy="86" rx="7.6" ry="8.8" fill="#2a2350"/><circle cx="74.6" cy="82" r="2.9" fill="#fff"/><circle cx="106.6" cy="82" r="2.9" fill="#fff"/>
    <path d="M74 102 Q88 90 102 102 Q97 119 88 122 Q79 119 74 102Z" fill="#ffb52e"/><path d="M75 103 Q88 110 101 103" stroke="#d9851a" stroke-width="3" fill="none" stroke-linecap="round"/>${scCheeks(60, 118, 103, 6, '#ff2f5e')}`,
  cow: () => { const g = scId('w'), b = scId('w'); return `<defs><clipPath id="${g}"><path d="M56 74 Q56 36 100 36 Q144 36 144 74 Q144 100 128 114 H72 Q56 100 56 74Z"/></clipPath><clipPath id="${b}"><path d="M54 182 Q48 114 100 108 Q152 114 146 182Z"/></clipPath></defs>
    <path d="M142 150 Q172 150 168 118" fill="none" stroke="#e8dff0" stroke-width="8" stroke-linecap="round"/><path d="M168 122 Q156 106 168 94 Q182 106 168 122Z" fill="#4d4470"/>
    <path d="M54 182 Q48 114 100 108 Q152 114 146 182Z" fill="#fffdf8"/><g clip-path="url(#${b})"><path d="M40 130 Q70 116 74 142 Q74 166 48 164Z M150 116 Q122 122 130 146 Q142 160 160 148Z" fill="#4d4470"/><path d="M54 184 Q50 160 58 146 Q70 162 69 184Z M146 184 Q150 160 142 146 Q130 162 131 184Z" fill="#d9cfe6" opacity=".7"/></g>
    <path d="M77 176 Q74 146 87 144 Q100 146 97 176Z M123 176 Q126 146 113 144 Q100 146 103 176Z" fill="#fffdf8"/><path d="M75 184 Q74 172 87 171 Q99 172 98 184Z M125 184 Q126 172 113 171 Q101 172 102 184Z" fill="#6f6490"/>
    <path d="M70 118 Q100 136 130 118" stroke="#ff6f61" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M89 129 Q100 124 111 129 L115 146 Q100 152 85 146Z" fill="#ffc93c"/><circle cx="100" cy="150" r="4.4" fill="#b97f08"/>
    <path d="M66 46 Q50 40 53 22 Q68 26 78 38Z M134 46 Q150 40 147 22 Q132 26 122 38Z" fill="#f4dba6"/><path d="M53 22 Q55 28 60 31 M147 22 Q145 28 140 31" stroke="#d9b76e" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M60 58 Q36 48 26 62 Q28 80 58 76Z M140 58 Q164 48 174 62 Q172 80 142 76Z" fill="#4d4470"/><path d="M54 62 Q40 56 34 64 Q38 72 54 70Z M146 62 Q160 56 166 64 Q162 72 146 70Z" fill="#ffb3c4"/>
    <path d="M56 74 Q56 36 100 36 Q144 36 144 74 Q144 100 128 114 H72 Q56 100 56 74Z" fill="#fffdf8"/><g clip-path="url(#${g})"><path d="M108 30 H150 V92 Q126 100 112 84 Q100 62 108 30Z" fill="#4d4470"/></g>
    <path d="M88 40 Q92 26 100 34 Q108 24 113 40 Q100 50 88 40Z" fill="#4d4470"/>
    <ellipse cx="121" cy="74" rx="12.4" ry="13.8" fill="#fffdf8"/>${scEyes(79, 121, 74, 8.2)}
    <ellipse cx="100" cy="104" rx="36" ry="21" fill="#ffb3c4"/><ellipse cx="86" cy="99" rx="4.2" ry="5.4" fill="#d9748f"/><ellipse cx="114" cy="99" rx="4.2" ry="5.4" fill="#d9748f"/><path d="M86 112 Q100 121 114 112" stroke="#a84d68" stroke-width="3.4" stroke-linecap="round" fill="none"/>`; },
  horse: () => `<path d="M138 150 Q176 142 170 176 Q160 186 152 176 Q160 164 140 166Z" fill="#6a3d2b"/>
    <path d="M58 182 Q50 116 100 108 Q150 116 142 182Z" fill="#c07a45"/><path d="M58 182 Q55 158 62 142 Q72 160 71 182Z M142 182 Q145 158 138 142 Q128 160 129 182Z" fill="#a5622f"/>
    <path d="M77 178 Q74 146 87 144 Q100 146 97 178Z M123 178 Q126 146 113 144 Q100 146 103 178Z" fill="#cf8a54"/><path d="M76 176 Q76 160 87 159 Q98 160 98 176Z M124 176 Q124 160 113 159 Q102 160 102 176Z" fill="#fff3e2"/><path d="M74 184 Q74 173 87 172 Q100 173 99 184Z M126 184 Q126 173 113 172 Q100 173 101 184Z" fill="#5a3a52"/>
    <path d="M122 34 Q160 40 156 88 Q162 112 146 134 Q134 128 126 108Z" fill="#6a3d2b"/><path d="M144 62 Q150 84 144 108" stroke="#4f2b1e" stroke-width="4" stroke-linecap="round" fill="none" opacity=".55"/>
    <path d="M70 50 Q58 34 66 14 Q82 22 88 42Z M130 50 Q142 34 134 14 Q118 22 112 42Z" fill="#c07a45"/><path d="M72 42 Q67 32 69 23 Q77 29 81 40Z M128 42 Q133 32 131 23 Q123 29 119 40Z" fill="#f2b3a0"/>
    <path d="M62 68 Q62 32 100 32 Q138 32 138 68 Q138 84 131 100 Q132 128 100 128 Q68 128 69 100 Q62 84 62 68Z" fill="#c07a45"/>
    <path d="M100 40 Q88 66 92 92 H108 Q112 66 100 40Z" fill="#fff3e2"/>
    <path d="M67 104 Q70 86 100 86 Q130 86 133 104 Q131 129 100 129 Q69 129 67 104Z" fill="#f6d6b4"/>
    <path d="M82 40 Q86 20 104 22 Q124 22 124 44 Q124 60 112 70 Q114 56 106 50 Q106 64 94 70 Q96 54 82 40Z" fill="#6a3d2b"/><path d="M102 32 Q112 38 112 52" stroke="#4f2b1e" stroke-width="3.6" stroke-linecap="round" fill="none" opacity=".55"/>
    ${scEyes(79, 121, 76, 8.2)}<ellipse cx="87" cy="102" rx="3.8" ry="5" fill="#b0785a"/><ellipse cx="113" cy="102" rx="3.8" ry="5" fill="#b0785a"/><path d="M86 114 Q100 123 114 114" stroke="#6a3d2b" stroke-width="3.4" stroke-linecap="round" fill="none"/>${scCheeks(74, 126, 92, 5.5)}`,
  duck: () => `<path d="M88 160 V178 M116 160 V178" stroke="#f08a2c" stroke-width="7" stroke-linecap="round"/><path d="M88 174 Q76 176 66 184 H98 Q98 176 88 174Z M116 174 Q104 176 94 184 H126 Q126 176 116 174Z" fill="#f08a2c"/>
    <path d="M44 124 Q58 108 84 112 Q118 118 146 104 Q162 94 174 80 Q184 96 180 122 Q172 166 112 168 Q52 168 44 124Z" fill="#ffd23f"/><path d="M46 132 Q70 158 116 156 Q160 154 178 128 Q168 168 112 168 Q56 168 46 132Z" fill="#f5b81f"/>
    <path d="M98 124 Q132 116 158 120 Q160 146 126 150 Q102 148 98 124Z" fill="#ffe58a"/><path d="M116 132 Q132 136 148 130 M118 141 Q130 144 142 140" stroke="#e8ab16" stroke-width="3.6" stroke-linecap="round" fill="none"/>
    <path d="M42 78 Q42 38 82 38 Q122 38 122 78 Q122 112 82 122 Q42 118 42 78Z" fill="#ffd23f"/><path d="M80 40 Q76 24 88 18 Q92 26 90 32 Q98 24 106 28 Q104 38 94 42Z" fill="#f5b81f"/>
    <path d="M60 92 Q30 80 18 92 Q14 100 24 104 Q22 112 34 114 Q54 116 66 104Z" fill="#ff9635"/><path d="M24 103 Q42 106 58 99" stroke="#d66d10" stroke-width="3.4" stroke-linecap="round" fill="none"/><ellipse cx="40" cy="91" rx="3.4" ry="2" fill="#d66d10"/>
    <circle cx="72" cy="72" r="12" fill="#fff"/><ellipse cx="69.5" cy="73" rx="7" ry="8.2" fill="#2a2350"/><circle cx="72" cy="69.5" r="2.7" fill="#fff"/><circle cx="86" cy="94" r="7" fill="#ff8f6f" opacity=".5"/>`,
  frog: () => `<path d="M58 176 Q24 180 30 146 Q38 124 64 134Z M142 176 Q176 180 170 146 Q162 124 136 134Z" fill="#43a857"/><path d="M66 184 H24 Q18 176 28 173 Q36 164 50 168 Q66 170 66 184Z M134 184 H176 Q182 176 172 173 Q164 164 150 168 Q134 170 134 184Z" fill="#57c167"/>
    <path d="M54 172 Q46 116 100 112 Q154 116 146 172 Q142 184 100 184 Q58 184 54 172Z" fill="#6fd17a"/><path d="M72 176 Q64 132 100 130 Q136 132 128 176 Q124 184 100 184 Q76 184 72 176Z" fill="#dcf7c4"/>
    <path d="M80 184 Q82 158 74 142 M120 184 Q118 158 126 142" stroke="#43a857" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M66 185 Q68 175 80 175 Q93 175 94 185Z M134 185 Q132 175 120 175 Q107 175 106 185Z" fill="#57c167"/>
    <circle cx="66" cy="54" r="24" fill="#6fd17a"/><circle cx="134" cy="54" r="24" fill="#6fd17a"/>
    <path d="M34 92 Q34 52 100 52 Q166 52 166 92 Q166 130 100 130 Q34 130 34 92Z" fill="#6fd17a"/><path d="M42 106 Q70 128 100 128 Q130 128 158 106 Q148 130 100 130 Q52 130 42 106Z" fill="#54bb63"/>
    <circle cx="66" cy="53" r="16.5" fill="#fff"/><circle cx="134" cy="53" r="16.5" fill="#fff"/><ellipse cx="68" cy="54" rx="9" ry="10.4" fill="#2a2350"/><ellipse cx="132" cy="54" rx="9" ry="10.4" fill="#2a2350"/><circle cx="71" cy="49.5" r="3.4" fill="#fff"/><circle cx="135" cy="49.5" r="3.4" fill="#fff"/>
    <path d="M58 92 Q100 124 142 92" stroke="#2f7a3f" stroke-width="4.6" stroke-linecap="round" fill="none"/><path d="M86 108 Q100 102 114 108 Q112 118 100 118 Q88 118 86 108Z" fill="#ff7d93"/><circle cx="93" cy="82" r="2.6" fill="#43a857"/><circle cx="107" cy="82" r="2.6" fill="#43a857"/>${scCheeks(50, 150, 94, 7, '#ff8f6f')}`,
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
};
/* the card behind a picture: a calm little place, the same light on every card, so nothing on it gives the answer away */
const PIC_BACK = {
  air: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff3ff"/><stop offset="1" stop-color="#fdf6e4"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/>
    <g fill="#fff"><circle cx="34" cy="38" r="11"/><circle cx="49" cy="33" r="14"/><circle cx="65" cy="39" r="10"/><rect x="26" y="37" width="48" height="12" rx="6"/></g><path d="M0 172 Q50 148 110 164 T200 156 V220 H0Z" fill="#c4e8a4"/><path d="M0 192 Q60 178 120 190 T200 186 V220 H0Z" fill="#a4d982"/>`,
  sea: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f3ff"/><stop offset="1" stop-color="#a9e0fb"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/>
    <path d="M0 30 q12 -9 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V0 H0Z" fill="#fff" opacity=".75"/><path d="M0 196 Q50 180 100 194 T200 190 V220 H0Z" fill="#ffe3ad"/><path d="M168 194 q-9 -16 0 -30 q9 -14 0 -28 M182 196 q8 -14 0 -26 q-7 -12 1 -22" stroke="#4fc39a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="30" cy="203" r="5" fill="#f3c987"/><circle cx="52" cy="207" r="3" fill="#f3c987"/>`,
  table: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6df"/><stop offset="1" stop-color="#ffe6bf"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/>
    <circle cx="100" cy="98" r="80" fill="#fffaf0" opacity=".75"/><path d="M0 168 H200 V220 H0Z" fill="#ffd0c2"/><g fill="#ffb7a6"><path d="M20 168 h20 v52 h-20Z M60 168 h20 v52 h-20Z M100 168 h20 v52 h-20Z M140 168 h20 v52 h-20Z M180 168 h20 v52 h-20Z" opacity=".55"/><path d="M0 182 h200 v13 h-200Z M0 208 h200 v12 h-200Z" opacity=".55"/></g><rect y="165" width="200" height="5" fill="#fff" opacity=".7"/>`,
  plain: g => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f1ff"/><stop offset="1" stop-color="#fdf0e2"/></linearGradient></defs><rect width="200" height="220" fill="url(#${g})"/><circle cx="100" cy="112" r="82" fill="#fff" opacity=".7"/>`
};
const PIC_ON = { fish:'sea', dog:'air', cat:'air', bird:'air', cow:'air', horse:'air', duck:'air', frog:'air' };
/* a word's picture in its frame; the exercises ask for it in place of the bare emoji. With no scene it is the emoji, as before.
   A word with no drawing yet keeps its emoji, in the same frame. bare: the drawing alone (inside a bubble) */
function scenePic(w, bare){
  if(!SCENE) return w.e;
  const own = hasKey(WORD_ART, w.en), html = /</.test(w.e);      // html: a scene of several emoji (level 3) stays HTML
  const emo = html ? '' : `<text x="100" y="106" font-size="124" text-anchor="middle" dominant-baseline="central">${w.e}</text>`;
  if(bare) return own ? `<svg class="pcb" viewBox="8 14 184 178" aria-hidden="true">${WORD_ART[w.en]()}</svg>` : w.e;
  const back = own ? PIC_ON[w.en] || 'table' : 'plain';
  return `<span class="pc"><svg class="pbg" viewBox="0 0 200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${PIC_BACK[back](scId('p'))}</svg>` +
    (html ? `<span class="pce">${w.e}</span>` : `<svg class="pfg" viewBox="8 14 184 178" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${own && back!=='sea' ? `<ellipse cx="100" cy="183" rx="${back==='air' ? 58 : 62}" ry="7" fill="${back==='air' ? '#3d7d3a' : '#b0604a'}" opacity=".26"/>` : ''}${own ? WORD_ART[w.en]() : emo}</svg>`) + '</span>';
}

/* ---------- Robi in the scene: the child's own Robi (colour, hat, glasses), with a mood ----------
   Every mood's arms and mouth are in the drawing, and a class (m-listen...) shows one set: a change of mood redraws nothing. Glasses can
   cover the eyes, so each mood also reads from the mouth, the arms and the tilt of the head.
   listen: a hand at the ear · think: a hand at the chin · happy: a wave · cheer: arms up (a right answer) · help: an open hand towards
   the answers, a soft smile (after a mistake: never sad) */
const SC_MOOD = { listen:'listen', kick:'listen', bubbles:'listen', letterListen:'listen', speak:'listen', picword:'think', yesno:'think', memory:'think', letterPic:'think', math:'think' };
let scMoodT = 0;
function sceneRobi(){
  if(!SCENE) return '';
  const p = S || {}, c = (COLORS[p.color] || COLORS.blue)[0], dk = scMix(c, '#0d1f6e', .3), lt = scMix(c, '#ffffff', .36), hk = p.hat || 'none', fk = p.face || 'none', g = scId('r'), g2 = scId('r');
  requestAnimationFrame(() => sceneMoon());      // once this exercise is laid out
  const it = L && L.items[L.i], mood = it && SC_MOOD[it.t.replace(/4$/, '')] || 'happy';
  const arm = (cls, x, a, len) => `<g class="p ${cls}"><g transform="rotate(${a} ${x} 101)"><rect x="${x-8}" y="95" width="16" height="${len}" rx="8" fill="${c}"/><circle cx="${x}" cy="${95+len-6}" r="9.5" fill="${lt}"/></g></g>`;
  const down = (cls, x) => `<g class="p ${cls}"><rect x="${x-8}" y="95" width="16" height="34" rx="8" fill="${c}"/><circle cx="${x}" cy="126" r="8.8" fill="${lt}"/></g>`;
  const eye = x => `<ellipse cx="${x}" cy="54" rx="8.4" ry="9" fill="#7ff5ff"/><g class="pup"><ellipse cx="${x}" cy="54" rx="4.1" ry="4.8" fill="#1c7fa6" opacity=".55"/><circle cx="${x+1.8}" cy="51" r="2.7" fill="#fff"/></g>`, joy = x => `<path class="p e-joy" d="M${x-8} 57 Q${x} 44 ${x+8} 57" stroke="#7ff5ff" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  const covered = ['tophat','helmet','grad','rocket','crown'].includes(hk);      // as robiSVG (core.js): these sit where the antenna is
  const stick = '<line x1="60" y1="10" x2="60" y2="26" stroke="#cfd3ff" stroke-width="4" stroke-linecap="round"/>', ball = '<circle cx="60" cy="8" r="13" fill="#ffc93c" opacity=".22"/><circle cx="60" cy="8" r="7.5" fill="#ffc93c"/><circle cx="57.5" cy="5.5" r="2.2" fill="#fff" opacity=".85"/>';
  return `<svg class="robi srobi m-${mood}" data-mood="${mood}" viewBox="-6 -6 136 160" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>
    <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset=".28" stop-color="${c}"/><stop offset="1" stop-color="${dk}"/></linearGradient>
    <linearGradient id="${g2}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3079"/><stop offset="1" stop-color="#1b1d52"/></linearGradient></defs>
    <ellipse cx="60" cy="147" rx="46" ry="6.5" fill="#0b1c40" opacity=".3"/>
    ${down('a-l0', 20)}${arm('a-lw', 20, 148, 38)}${arm('a-lh', 20, 104, 42)}${down('a-r0', 100)}${arm('a-rw', 100, -148, 38)}
    <rect x="39" y="132" width="16" height="15" rx="6" fill="#8b90c9"/><rect x="65" y="132" width="16" height="15" rx="6" fill="#8b90c9"/>
    <rect x="32" y="88" width="56" height="48" rx="18" fill="url(#${g})"/><rect x="40" y="99" width="40" height="23" rx="9" fill="url(#${g2})"/><circle cx="52" cy="110.5" r="4.2" fill="#38d88f"/><circle cx="68" cy="110.5" r="4.2" fill="#ff6f61"/>
    <g class="head">${covered || hk==='headphones' ? '' : hk==='cap' ? stick : stick + ball}
      <rect x="7" y="45" width="13" height="23" rx="6" fill="#8b90c9"/><rect x="100" y="45" width="13" height="23" rx="6" fill="#8b90c9"/>
      <rect x="15" y="23" width="90" height="67" rx="25" fill="url(#${g})"/><path d="M30 31 Q42 26.5 60 26.5" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity=".45"/>
      <rect x="25" y="34" width="70" height="46" rx="18" fill="url(#${g2})"/><g class="p e-open"><g class="lids">${eye(45)}${eye(75)}</g></g>${joy(45)}${joy(75)}
      <path class="p o-smile" d="M50 67 Q60 75 70 67" stroke="#7ff5ff" stroke-width="4" fill="none" stroke-linecap="round"/><path class="p o-open" d="M48 66 Q60 80 72 66 Q60 69.5 48 66Z" fill="#7ff5ff" stroke="#7ff5ff" stroke-width="3" stroke-linejoin="round"/><path class="p o-hm" d="M52 69 Q60 73 68 68" stroke="#7ff5ff" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="33.5" cy="67" r="4.6" fill="#ff8fcf" opacity=".75"/><circle cx="86.5" cy="67" r="4.6" fill="#ff8fcf" opacity=".75"/>${robiFace(fk)}${robiHat(hk, p.color)}${hk==='cap' ? ball : hk==='headphones' ? stick + ball : ''}</g>
    ${arm('a-re', 100, -157, 44)}<g class="p a-rt"><path d="M99 103 L109 119 L84 92" stroke="${c}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="81" cy="89" r="9" fill="${lt}"/></g></svg>`;
}
/* what just happened: 'good' (a right answer) or 'try' (a mistake, a hint). Then back to the exercise's own mood */
function sceneMood(kind, ms){
  if(!SCENE) return;
  const r = document.querySelector('#stage .srobi'); if(!r) return;
  const set = m => { r.classList.remove('m-listen','m-think','m-happy','m-cheer','m-help'); r.classList.add('m-' + m); };
  clearTimeout(scMoodT); set(kind==='good' ? 'cheer' : 'help');
  scMoodT = setTimeout(()=>set(r.dataset.mood), ms || (kind==='good' ? 2600 : 3200));
}

/* ---------- the evening landscapes ----------
   Drawn once for the screen's real size around the place Robi stands (the moon behind his head, the horizon behind his body), and again only
   when the screen turns. The big drawing never moves; a cloud and a butterfly are small pieces of their own, moved by the compositor alone,
   so a slow phone paints nothing while a child thinks. */
const scRidge = (p, b) => { let d = `M${p[0][0]} ${p[0][1]}`; for(let i=0;i<p.length-1;i++){ const a = p[i-1]||p[i], c = p[i], e = p[i+1], f = p[i+2]||e;
  d += ` C${(c[0]+(e[0]-a[0])/6).toFixed(1)} ${(c[1]+(e[1]-a[1])/6).toFixed(1)} ${(e[0]-(f[0]-c[0])/6).toFixed(1)} ${(e[1]-(f[1]-c[1])/6).toFixed(1)} ${e[0]} ${e[1]}`; } return b==null ? d : d + ` L${p[p.length-1][0]} ${b} L${p[0][0]} ${b}Z`; };
const SCB = {      // the pieces: (x, y, scale, colours...)
  cloud: (x, y, s, op, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c||'#fff'}" opacity="${op}"><circle r="15"/><circle cx="20" cy="-9" r="20"/><circle cx="44" cy="-3" r="16"/><rect x="-15" y="-2" width="75" height="17" rx="8.5"/></g>`,
  flower: (x, y, s, c, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q${k||3} 16 0 34" stroke="#17644f" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M1 24 q11 -12 16 -3 q-6 7 -16 3Z M0 30 q-11 -10 -15 -1 q6 6 15 1Z" fill="#2f9a68"/>${[0,72,144,216,288].map(a => `<ellipse cy="-8.5" rx="5.8" ry="8" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffd257"/></g>`,
  tuft: (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-9 0 Q-9 -9 -13 -13 M-3 0 Q-4 -12 -4 -18 M3 0 Q4 -11 7 -16 M9 0 Q9 -7 13 -10" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  tree: (x, y, s, a, b, fruit) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0 Q-3 -20 -5 -44 H5 Q3 -20 6 0Z" fill="#5b3f63"/><circle cx="-19" cy="-54" r="22" fill="${b}"/><circle cx="20" cy="-56" r="21" fill="${b}"/><circle cy="-76" r="27" fill="${a}"/><circle cx="-14" cy="-60" r="19" fill="${a}"/><circle cx="14" cy="-58" r="18" fill="${a}"/><path d="M-14 -88 Q-6 -98 6 -97" stroke="#fff" stroke-width="4" opacity=".25" fill="none" stroke-linecap="round"/>${fruit ? [[-22,-62],[-6,-82],[12,-68],[24,-52],[-8,-52],[8,-92]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="${fruit}"/>`).join('') : ''}</g>`,
  bush: (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 2 Q-54 -24 -28 -27 Q-20 -48 2 -46 Q24 -46 30 -27 Q54 -24 46 2Z" fill="${b}"/><path d="M-30 2 Q-36 -16 -16 -20 Q-8 -36 8 -34 Q24 -32 26 -18 Q42 -14 36 2Z" fill="${a}"/></g>`,
  mush: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0 Q-5 -12 -6 -18 H6 Q5 -12 7 0Z" fill="#fff3e2"/><path d="M-20 -15 Q-18 -37 0 -37 Q18 -37 20 -15 Q0 -9 -20 -15Z" fill="#ff7d6e"/><circle cx="-8" cy="-25" r="4" fill="#fff"/><circle cx="7" cy="-29" r="3.2" fill="#fff"/><circle cx="11" cy="-19" r="2.6" fill="#fff"/></g>`,
  snail: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0 Q-26 -14 -19 -20 M-19 0 Q-16 -14 -11 -19" stroke="#f2c79a" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="-19" cy="-21" r="3" fill="#2a2350"/><circle cx="-10.5" cy="-20" r="3" fill="#2a2350"/><path d="M-27 0 Q-28 -10 -17 -9 Q-6 -8 6 -6 H24 Q30 -3 26 0Z" fill="#f2c79a"/><circle cx="8" cy="-15" r="14.5" fill="#a98bf0"/><path d="M8 -10 a5 5 0 1 1 5 -5 a9.5 9.5 0 1 1 -9.5 -9" stroke="#7a5bd0" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>`,
  ring: (x, y, s, a, b, r) => { const g = scId('g'); return `<g transform="translate(${x} ${y}) scale(${s}) rotate(-16)"><defs><radialGradient id="${g}" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><path d="M-46 0 A46 11 0 0 1 46 0" stroke="${r}" stroke-width="5" fill="none"/><circle r="26" fill="url(#${g})"/><path d="M-46 0 A46 11 0 0 0 46 0" stroke="${r}" stroke-width="5" fill="none"/></g>`; },
  cube: (x, y, s, c, t) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-20" y="-40" width="40" height="40" rx="8" fill="${c[0]}"/><path d="M-20 -12 V-8 Q-20 0 -12 0 H12 Q20 0 20 -8 V-12 Q20 -5 12 -5 H-12 Q-20 -5 -20 -12Z" fill="${c[1]}"/><rect x="-14" y="-35" width="20" height="5" rx="2.5" fill="${c[2]}" opacity=".7"/><path d="${['M0 -30 a8 8 0 1 0 .1 0Z','M0 -31 L9.5 -15 H-9.5Z','M-7.5 -29.5 H7.5 V-14.5 H-7.5Z'][t]}" fill="#fff" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" opacity=".92"/></g>`,
  berry: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-20 -10 -16 -27 Q-8 -36 0 -30 Q8 -36 16 -27 Q20 -10 0 0Z" fill="#f2473f"/><path d="M0 -29 L-11 -35 M0 -29 L0 -39 M0 -29 L11 -35" stroke="#4fae55" stroke-width="5" stroke-linecap="round"/><g fill="#ffd9a0"><circle cx="-7" cy="-20" r="1.8"/><circle cx="6" cy="-22" r="1.8"/><circle cx="0" cy="-13" r="1.8"/></g></g>`,
  basket: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-38 -34 Q-34 -86 0 -86 Q34 -86 38 -34" stroke="#a8692f" stroke-width="8" fill="none"/><circle cx="-18" cy="-44" r="14" fill="#f2473f"/><path d="M-18 -56 Q-14 -66 -6 -66" stroke="#5fc764" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="-6" y="-74" width="15" height="44" rx="7" fill="#e8a35a" transform="rotate(14 0 -50)"/><path d="M2 -66 l9 3 M0 -56 l9 3" stroke="#c97f38" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="-42" r="12" fill="#ffd23f"/><path d="M-48 -38 H48 L40 -5 Q38 0 32 0 H-32 Q-38 0 -40 -5Z" fill="#d9924a"/><path d="M-45 -25 H45 M-42 -12 H42 M-26 -38 L-22 0 M-4 -38 L-3 0 M20 -38 L17 0" stroke="#b3702f" stroke-width="3.6"/><rect x="-51" y="-43" width="102" height="10" rx="5" fill="#eeb06a"/></g>`,
  cup: (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 -18 H17 L12 0 H-12Z" fill="#8f7cf0"/><path d="M-9 -18 L-7 0 M0 -18 V0 M9 -18 L7 0" stroke="#7564e0" stroke-width="2.6"/><path d="M-21 -18 Q-26 -30 -13 -33 Q-12 -45 0 -46 Q12 -45 13 -33 Q26 -30 21 -18 Q0 -11 -21 -18Z" fill="${c}"/><circle cy="-48" r="5.4" fill="#f2473f"/></g>`,
  ant: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 -5 L-14 0 M-2 -5 L-3 0 M6 -5 L9 0 M-20 -10 Q-25 -16 -28 -15 M-18 -11 Q-21 -18 -24 -19" stroke="#33204f" stroke-width="2.4" stroke-linecap="round" fill="none"/><ellipse cx="9" cy="-8" rx="9" ry="6" fill="#4a2f6b"/><circle cx="-4" cy="-7" r="4.6" fill="#4a2f6b"/><circle cx="-16" cy="-8" r="6.4" fill="#4a2f6b"/><circle cx="-18" cy="-9" r="1.8" fill="#fff"/><circle cx="4" cy="-19" r="6" fill="#ffe3b3"/></g>`
};
const scStar4 = (x, y, r, op) => `<path d="M${x} ${y-r} Q${x+r*.16} ${y-r*.16} ${x+r} ${y} Q${x+r*.16} ${y+r*.16} ${x} ${y+r} Q${x-r*.16} ${y+r*.16} ${x-r} ${y} Q${x-r*.16} ${y-r*.16} ${x} ${y-r}Z" fill="#fff" opacity="${op}"/>`;
const scStars = (w, h, n, seed) => [...Array(n)].map((_, i) => { const x = +(scRnd(i+seed)*w).toFixed(1), y = +(scRnd(i*3+seed+9)*h).toFixed(1); return i%6===5 ? scStar4(x, y, 4+scRnd(i)*3, .75) : `<circle cx="${x}" cy="${y}" r="${(.8+scRnd(i*7+seed)*1.1).toFixed(2)}" fill="#fff" opacity="${(.45+scRnd(i*5)*.4).toFixed(2)}"/>`; }).join('');
/* each world: its sky (top to horizon), the three hills (colour from its crest down), the light line on a crest, and its own pieces.
   q: { w, h, hz (the horizon), k (size), wide, px: a share of the width, up: a height over the bottom edge } */
const SC_LOOK = {
  animals: { sky:['#1b1c69','#393897','#7660c4','#d28fc4','#ffc9a3'], far:['#8f86cf','#5f8fb0'], mid:['#7fd39a','#46b183','#2f9273'], near:['#3fae7e','#298a6c','#1b6a5c'], fg:'#17614f', line:['#c9f2b6','#8fe0a4','#6fd198'],
    sky2: q => SCB.ring(q.px(.16), q.hz - 176*q.k, .5*q.k, '#ffb6d9', '#c46fc0', '#ffe0a8'),
    mids: q => { const t = (x, y, s) => SCB.tree(q.px(x), q.hz + y*q.k, s*q.k, '#4cc08a', '#2f9d78');
      return q.wide ? t(.02, 62, .95) + t(.62, 48, .7) + t(.975, 60, .9) + SCB.bush(q.px(.34), q.hz + 52*q.k, .6*q.k, '#5fcf96', '#3aa57d') : t(.055, 38, .62) + t(.965, 44, .5) + SCB.bush(q.px(.53), q.hz + 48*q.k, .5*q.k, '#5fcf96', '#3aa57d'); },
    fgs: q => { const F = SCB.flower, k = q.k, X = q.px, U = q.up, f = [['#ff9fd0',4],['#fff',-3],['#ffc93c',3],['#bda6ff',-4],['#ff9f8f',3]];
      return [[.087,151,1.05,0],[.168,121,.85,1],[.05,95,.8,2],[.91,139,1.05,3],[.85,107,.8,4],[.957,91,.85,1]].map(a => F(X(a[0]), U(a[1]), a[2]*k, ...f[a[3]])).join('') + (q.wide ? [[.13,84,.9,3],[.62,118,1.05,3],[.575,82,.9,4],[.655,74,.85,1],[.71,66,.8,2]].map(a => F(X(a[0]), U(a[1]), a[2]*k, ...f[a[3]])).join('') : '')
        + SCB.mush(X(q.wide ? .097 : .158), U(q.wide ? 16 : 45), .95*k) + SCB.mush(X(q.wide ? .126 : .225), U(q.wide ? 11 : 39), .62*k) + SCB.snail(X(q.wide ? .55 : .81), U(q.wide ? 14 : 33), .95*k)
        + [[.36,45],[.6,29],[.05,19],[.95,13]].map(a => SCB.tuft(X(a[0]), U(a[1]), k, '#2a8a69')).join(''); } },
  food: { sky:['#241a62','#54318d','#a9528f','#ef8a72','#ffcd92'], far:['#a274b4','#8d6296'], mid:['#f7b765','#dd8450','#a85a5c'], near:['#cf7a52','#96495f','#643160'], fg:'#4d2657', line:['#ffe2a6','#f7b58a','#d98aa0'],
    sky2: q => { const y = q.hz - 196*q.k, n = q.wide ? 15 : 7, sag = 30*q.k, P = i => { const t = i/n; return [q.w*t, y + sag*Math.sin(t*Math.PI*(q.wide ? 3 : 2))*(q.wide ? .7 : .8)]; }, c = ['#ffe08a','#ffb3c4','#a9ecff','#c8f0b0'];      // a string of lights over the picnic
      return `<path d="${scRidge([...Array(n+1)].map((_, i) => P(i)))}" stroke="#3b2468" stroke-width="${2.6*q.k}" fill="none"/>` + [...Array(n-1)].map((_, i) => { const [x, v] = P(i+1), o = c[i%4]; return `<circle cx="${x.toFixed(1)}" cy="${(v+9*q.k).toFixed(1)}" r="${13*q.k}" fill="${o}" opacity=".2"/><circle cx="${x.toFixed(1)}" cy="${(v+9*q.k).toFixed(1)}" r="${5.6*q.k}" fill="${o}"/>`; }).join(''); },
    mids: q => { const t = (x, y, s) => SCB.tree(q.px(x), q.hz + y*q.k, s*q.k, '#4fa37e', '#357f68', '#f2574f'), row = (x, y, n) => [...Array(n)].map((_, i) => `<path d="M${q.px(x) + i*17*q.k} ${q.hz + y*q.k} q${3*q.k} ${-13*q.k} 0 ${-20*q.k}" stroke="#ffd98a" stroke-width="${3.4*q.k}" stroke-linecap="round" fill="none"/>`).join('');
      return q.wide ? t(.03, 62, .95) + t(.62, 50, .75) + t(.97, 60, .95) + row(.34, 58, 7) : t(.06, 40, .62) + t(.965, 46, .55) + row(.45, 52, 5); },
    fgs: q => { const k = q.k, X = q.px, U = q.up, g = scId('g'), e = 74*k, s = 26*k, ys = X(0);      // a checked blanket, in evening colours, along the bottom
      const b = [[-10,U(64)],[X(.2),U(80)],[X(.45),U(66)],[X(.72),U(82)],[q.w+10,U(68)]];
      return `<defs><pattern id="${g}" width="${s*2}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="translate(${ys} ${q.h-e}) skewX(-14)"><rect width="${s*2}" height="${s}" fill="#b25a80"/><rect width="${s}" height="${s}" fill="#d98aa0" opacity=".55"/><rect width="${s*2}" height="${s/2}" fill="#7c3a72" opacity=".42"/></pattern></defs><path d="${scRidge(b, q.h+4)}" fill="url(#${g})"/><path d="${scRidge(b)}" stroke="#f3c1cc" stroke-width="${4*k}" fill="none" opacity=".75"/>`
        + (q.wide ? SCB.basket(X(.085), U(22), 1.02*k) + SCB.berry(X(.15), U(20), .8*k) + SCB.berry(X(.18), U(15), .62*k) + SCB.cup(X(.55), U(16), .9*k, '#ffd0e0') + SCB.cup(X(.6), U(12), .72*k, '#bff0d8') + SCB.ant(X(.44), U(16), .8*k) + SCB.ant(X(.40), U(14), .8*k)
          : SCB.basket(X(.845), U(26), .82*k) + SCB.berry(X(.08), U(30), .78*k) + SCB.berry(X(.155), U(22), .62*k) + SCB.cup(X(.29), U(24), .8*k, '#ffd0e0') + SCB.ant(X(.56), U(24), .72*k) + SCB.ant(X(.46), U(20), .72*k)); } },
  maths: { sky:['#1b1c69','#2f3192','#5561cc','#8ea6f0','#b9d3ff'], far:['#8f9cf0','#6d7be0'], mid:['#7a6fe6','#5a50c8','#37319a'], near:['#5a50c4','#443cae','#2a2580'], fg:'#241f73', line:['#c8c2ff','#a49cf5','#8f86e8'],
    sky2: q => SCB.ring(q.px(q.wide ? .5 : .14), q.hz - (q.wide ? 236 : 118)*q.k, .5*q.k, '#bff0d8', '#43b98c', '#ffe0a8'),
    mids: q => { if(q.wide && (q.foot > q.h*.7 || q.h < 480)) return ''; const C = [['#ffb52e','#d98a10','#ffe1a0'],['#38d88f','#1f9e66','#b4f5d6'],['#ff8fcf','#cf5b9d','#ffd0ea']], x = q.px(q.wide ? .07 : .11), y = q.foot, s = .92*q.k;
      return '<g class="sc-toys">' + SCB.cube(x, y, s, C[0], 0) + SCB.cube(x + 42*s, y, s, C[1], 1) + (q.wide ? SCB.cube(x + 20*s, y - 40*s, s, C[2], 2) : SCB.cube(x + 84*s, y, s, C[2], 2)) + '</g>'; },
    fgs: q => [[.08,46,1],[.9,58,2],[.5,30,3],[.7,84,1],[.27,90,2]].map(a => `<g opacity=".16" fill="#fff" font-family="Fredoka,sans-serif" font-weight="700"><text x="${q.px(a[0])}" y="${q.up(a[1])}" font-size="${(34+a[2]*8)*q.k}" text-anchor="middle">${'+−='[a[2]-1]}</text></g>`).join('') }
};
/* the moon stands behind Robi's head: his place is a little different in each exercise, and the moon slides after him behind the hills */
function sceneMoon(el){
  el = el || document.querySelector('#app > .lscene'); const m = el && el.children[1], r = document.querySelector('#stage .srobi'), b = r && r.getBoundingClientRect();
  if(!m || !+m.dataset.r || !b || !b.width) return;
  const o = el.getBoundingClientRect(), rh = 160*Math.min(b.width/136, b.height/160);
  if(Math.abs(b.bottom - o.top - rh*.05 - el.dataset.foot) > o.height*.22) return sceneDraw(el);      // he stands somewhere else altogether (sideways: a worked example, then a sum): the hills with him
  m.style.transform = `translate(${Math.round(b.left + b.width/2 - o.left - m.dataset.r)}px,${Math.round(b.bottom - o.top - rh*.7 - m.dataset.r)}px)`;
}
function sceneDraw(el){
  const w = el.clientWidth, h = el.clientHeight; if(!w || !h) return;
  const look = SC_LOOK[SCENE], wide = w > h, r = document.querySelector('#stage .srobi'), b = r && r.getBoundingClientRect(), o = el.getBoundingClientRect();
  // Robi stands at the bottom of his box (preserveAspectRatio xMidYMax): his real height and top
  const s = b && b.width ? Math.min(b.width/136, b.height/160) : w/393, rh = 160*s, top = (b && b.width ? b.bottom - o.top : h*.43) - rh;
  const hz = Math.round(top + rh*(SCENE==='maths' ? .48 : .46)), k = +Math.min(1.7, Math.max(.8, Math.min(w, h)/(wide ? 560 : 393))).toFixed(2), mr = rh*(wide ? .43 : .34), [back, moon, front] = el.children;
  const q = { w, h, hz, k, wide, foot: Math.round(top + rh*.95), px: f => +(f*w).toFixed(1), up: v => +(h - v*k).toFixed(1) };
  const R = list => list.map(([x, y]) => [Math.round(x*w), Math.round(y)]), X = wide ? [-.01,.15,.36,.59,.81,1.01] : [-.03,.15,.38,.63,.84,1.03];
  const far = R(X.map((x, i) => [x, hz + [6,-18,2,-14,4,-20][i]*k])), mid = R(X.map((x, i) => [x, hz + [32,18,40,34,46,26][i]*k])), near = R(X.map((x, i) => [x, hz + [112,92,112,96,88,104][i]*k])), fg = R(X.map((x, i) => [x, h + [-81,-98,-76,-92,-86,-94][i]*k]));
  const G = (id, y1, y2, cs) => `<linearGradient id="${id}" x1="0" y1="${y1}" x2="0" y2="${y2}" gradientUnits="userSpaceOnUse">${cs.map((c, i) => `<stop offset="${(i/(cs.length-1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`, [a, c, d, e, m] = [1,2,3,4,5].map(()=>scId('g'));
  const crest = (p, i, op) => `<path d="${scRidge(p)}" stroke="${look.line[i]}" stroke-width="3" fill="none" opacity="${op}"/>`;
  back.setAttribute('viewBox', `0 0 ${w} ${h}`); front.setAttribute('viewBox', `0 0 ${w} ${h}`);
  back.innerHTML = `<defs>${G(a, 0, hz + 30, look.sky)}</defs><rect x="-6" y="-6" width="${w+12}" height="${h+12}" fill="url(#${a})"/>${scStars(w, hz*.62, wide ? 54 : 24, 3)}${look.sky2(q)}`;
  moon.innerHTML = `<defs><radialGradient id="${m}"><stop offset="0" stop-color="#fff4cf" stop-opacity=".95"/><stop offset=".42" stop-color="#ffe9b8" stop-opacity=".42"/><stop offset="1" stop-color="#ffe9b8" stop-opacity="0"/></radialGradient></defs><circle r="210" fill="url(#${m})"/><circle r="100" fill="#fff0c4"/><g fill="#f5dca0" opacity=".7"><circle cx="-50" cy="-42" r="15"/><circle cx="50" cy="-55" r="11"/><circle cx="-68" cy="20" r="9"/></g>`;
  moon.style.width = moon.style.height = mr*4.2 + 'px'; moon.dataset.r = mr*2.1; el.dataset.foot = q.foot; sceneMoon(el);
  front.innerHTML = `<defs>${G(c, hz - 30*k, hz + 90*k, look.far)}${G(d, hz + 10*k, hz + 190*k, look.mid)}${G(e, hz + 90*k, h, look.near)}</defs>
    <path d="${scRidge(far, h)}" fill="url(#${c})"/><path d="${scRidge(mid, h)}" fill="url(#${d})"/>${crest(mid, 0, .6)}${look.mids(q)}
    <path d="${scRidge(near, h)}" fill="url(#${e})"/>${crest(near, 1, .45)}<path d="${scRidge(fg, h)}" fill="${look.fg}"/>${crest(fg, 2, .35)}${look.fgs(q)}`;
  el.style.setProperty('--sk', k); el.style.setProperty('--hz', hz + 'px');
}
/* the lesson's scene, or none (runLesson, before the first exercise). An engine without :has() (its lessons have no growth rules either)
   keeps the lesson as it was */
function lessonScene(node){
  const u = node && !node.place && (node.kind==='learn' || node.kind==='challenge' || node.kind==='abc' ? !(node.lvl > 1) && UNITS[node.unit] : node.kind==='mlearn' || node.kind==='mchal' ? node.unit : null);
  SCENE = null; clearTimeout(scMoodT);
  if(!u || !hasKey(SCENES, u.id) || !(window.CSS && CSS.supports && CSS.supports('selector(:has(a))')) || !window.ResizeObserver) return;
  SCENE = SCENES[u.id];
  const el = h('div', 'lscene k-' + SCENE, `<svg class="sc-land"></svg><svg class="sc-moon" viewBox="-210 -210 420 420"></svg><svg class="sc-land"></svg><svg class="sc-mv sc-c1" viewBox="-20 -34 90 56">${SCB.cloud(0, 0, 1, 1, '#fff')}</svg><svg class="sc-mv sc-c2" viewBox="-20 -34 90 56">${SCB.cloud(0, 0, 1, 1, '#ffe6ee')}</svg>` +
    (SCENE==='animals' ? '<svg class="sc-mv sc-fly" viewBox="-28 -26 56 48"><path d="M0 0 Q-20 -24 -24 -6 Q-24 6 0 2Z M0 0 Q20 -24 24 -6 Q24 6 0 2Z" fill="#ffd257"/><path d="M0 2 Q-16 6 -13 15 Q-6 19 0 5Z M0 2 Q16 6 13 15 Q6 19 0 5Z" fill="#ff9f4d"/><path d="M0 -5 V9" stroke="#2a2350" stroke-width="3.6" stroke-linecap="round"/><path d="M0 -5 Q-3 -12 -7 -13 M0 -5 Q3 -12 7 -13" stroke="#2a2350" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>' : ''));
  el.setAttribute('aria-hidden', 'true'); app.prepend(el);
  new ResizeObserver(() => { if(el.isConnected && SCENE) sceneDraw(el); }).observe(el);      // the first call comes once the first exercise is laid out: Robi's place is known
}

/* ---------- maths: the answer inside the sum, and the mat of tens and ones ----------
   The mat shows the two numbers as rods of ten and single cubes. It is one big button: a tap plays the step the child has to think of (the
   cubes that complete a ten move up and become a rod; a ten opens into ten cubes; what is taken away fades), the next tap puts it back.
   A hint (💡, or the first mistake) plays it too. Nothing to drag, so nothing can be dropped in the wrong place, and it never writes the
   answer: the child counts and types. Level 3 (a missing number) has the bar of the whole and its parts instead. */
const MAT = { w:345, h:236, tw:141, z:31, g:5, fx:158, fy:46, by:146, r1:40, r2:140, u:8.5,
  c:{ a:['#36b4e6','#1b86b8','#9fe2fb'], b:['#ff7f70','#d4513f','#ffc3ba'], n:['#9c86f5','#6f5bd8','#d8ceff'] } };
const matRod = (k, w) => { const [c, d, l] = MAT.c[k], u = MAT.u; return `<rect width="${w}" height="${u*10+2}" rx="6" fill="${d}"/><rect width="${w}" height="${u*10-1}" rx="6" fill="${c}"/>${[...Array(9)].map((_, i) => `<path d="M0 ${((i+1)*u).toFixed(1)} H${w}" stroke="${d}" stroke-width="2"/>`).join('')}${[...Array(10)].map((_, i) => `<path d="M${(w*.24).toFixed(1)} ${(i*u+3.2).toFixed(1)} H${(w*.56).toFixed(1)}" stroke="${l}" stroke-width="2" stroke-linecap="round" opacity=".9"/>`).join('')}`; };
const matCube = k => { const [c, d, l] = MAT.c[k], z = MAT.z; return `<rect width="${z}" height="${z}" rx="8" fill="${d}"/><rect width="${z}" height="${z-3.5}" rx="8" fill="${c}"/><rect x="6" y="5" width="13" height="3.2" rx="1.6" fill="${l}"/>`; };
/* the plan of a mat: its blocks, each with a place in every step ([x, y, opacity]) */
function matPlan(a, b, sub){
  const M = MAT, At = Math.floor(a/10), Ao = a%10, Bt = Math.floor(b/10), Bo = b%10, B = [], cell = M.z + M.g;
  const slot = i => [M.fx + (i%5)*cell, M.fy + Math.floor(i/5)*cell, 1], low = i => [M.fx + (i%5)*cell, M.by + Math.floor(i/5)*cell, 1];
  const rows = n => { const p = Math.min(34, 119/Math.max(3, n)), w = Math.min(22, p - 5); return { w:+w.toFixed(1), x:i => +(11 + (119 - (n*p - (p - w)))/2 + i*p).toFixed(1) }; };
  if(!sub){
    const c = Ao + Bo >= 10, k = c ? 10 - Ao : Bo, up = At < Bt, T = rows(Math.max(At, Bt, c ? Math.min(At, Bt) + 1 : 0));
    for(let i=0;i<At;i++) B.push({ k:'a', w:T.w, at:[[T.x(i), M.r1, 1]] });
    for(let i=0;i<Bt;i++) B.push({ k:'b', w:T.w, at:[[T.x(i), M.r2, 1]] });
    for(let i=0;i<Ao;i++) B.push({ k:'a', at: c ? [slot(i), slot(i), [T.x(up ? At : Bt), up ? M.r1 : M.r2, 0]] : [slot(i)] });
    const ord = [...Array(Bo).keys()].sort((x, y) => Math.floor(x/5) - Math.floor(y/5) || y - x), mv = ord.slice(0, k).sort((x, y) => x%5 - y%5 || x - y);      // the cubes that move: from the right of the upper row
    let rest = 0; for(let i=0;i<Bo;i++){ const m = mv.indexOf(i); B.push({ k:'b', mv:m >= 0, at: m >= 0 ? (c ? [low(i), slot(Ao + m), [T.x(up ? At : Bt), up ? M.r1 : M.r2, 0]] : [low(i), slot(Ao + m)]) : [low(i), low(i), slot(rest++)] }); }
    if(c) B.push({ k:'n', w:T.w, at:[[M.fx + 40, M.fy, 0], [M.fx + 40, M.fy, 0], [T.x(up ? At : Bt), up ? M.r1 : M.r2, 1]] });
    return { B, need: c ? [Ao, 10] : null, lift: c ? mv.map(low) : null, last: c ? 2 : 1 };
  }
  const br = Bo > Ao, T = rows(5), rod = i => [T.x(i%5), i < 5 ? M.r1 : M.r2, 1], left = At - (br ? 1 : 0), out = p => [p[0], p[1], .2], op = br ? 1 : 0, n1 = br ? 10 : Ao;
  for(let i=0;i<At;i++){ const r = rod(i), open = br && i===At-1, go = !open && i >= left - Bt; B.push({ k:'a', w:T.w, at: open ? [r, [r[0], r[1], 0], [r[0], r[1], 0]] : go ? [...Array(op + 1).fill(r), out(r)] : [r] }); }
  if(br) for(let i=0;i<Ao;i++) B.push({ k:'a', at:[low(i)] });
  for(let i=0;i<n1;i++){ const s = slot(i), go = i >= n1 - Bo, r = rod(At - 1); B.push({ k:'a', at: br ? [[r[0], r[1] + i*5, 0], s, go ? out(s) : s] : go ? [s, out(s)] : [s] }); }
  return { B, need: br ? [0, 10] : null, open: br ? rod(At - 1) : null, tw:T.w, last: br ? 2 : 1, minus:[Bt, Bo] };
}
function matNode(a, b, sub){
  const M = MAT, P = matPlan(a, b, sub), cell = M.z + M.g, txt = (x, t, c) => `<text x="${x}" y="26" text-anchor="middle" font-size="19" fill="${c}">${t}</text>`;
  const chip = (x, n) => n ? `<rect x="${x-19}" y="8" width="38" height="25" rx="12.5" fill="#d4513f"/><text x="${x}" y="26.5" text-anchor="middle" font-size="18" fill="#fff" direction="ltr">−${n}</text>` : '';
  const x1 = P.minus ? 48 : 70, x2 = P.minus ? 220 : 246;
  let o = `<rect width="${M.tw}" height="${M.h}" rx="20" fill="#ece8ff"/><rect x="${M.tw+6}" width="${M.w-M.tw-6}" height="${M.h}" rx="20" fill="#fff0c9"/><g class="mt">${txt(x1, 'עשרות', '#4a3fa8')}${txt(x2, 'אחדות', '#7a5600')}${P.minus ? chip(x1 + 56, P.minus[0]) + chip(x2 + 56, P.minus[1]) : ''}</g>
    <rect x="${M.fx-6}" y="${M.fy-6}" width="${5*cell-M.g+12}" height="${2*cell-M.g+12}" rx="14" fill="#fff" stroke="#e2bd5a" stroke-width="2.5"/>`;
  for(let i=0;i<10;i++){ const x = M.fx + (i%5)*cell, y = M.fy + Math.floor(i/5)*cell, n = P.need && i >= P.need[0]; o += `<rect x="${x+1.5}" y="${y+1.5}" width="${M.z-3}" height="${M.z-3}" rx="8" fill="${n ? '#fff3cd' : '#f7f0de'}"${n ? ' stroke="#d99a0b" stroke-width="2.5" stroke-dasharray="5 4"' : ''}/>`; }
  // the step to think of, before it is played: what will move glows, with a dotted arrow to where it goes
  if(P.lift){ const xs = P.lift.map(q => q[0]), ys = P.lift.map(q => q[1]), x = Math.min(...xs) - 6, w = Math.max(...xs) + M.z + 6 - x, y = Math.min(...ys) - 6, hh = Math.max(...ys) + M.z + 6 - y, cx = x + w/2;
    o += `<g class="m0"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="14" fill="#ffc93c" opacity=".5"/><path d="M${cx} ${y-3} V${y-13}" stroke="#a87200" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/><path d="M${cx-7} ${y-12} l7 -8 l7 8" stroke="#a87200" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
  if(P.open) o += `<rect x="${P.open[0]-5}" y="${P.open[1]-5}" width="${P.tw+10}" height="${M.u*10+11}" rx="11" fill="#ffc93c" opacity=".5" class="m0"/><rect x="${P.open[0]+1}" y="${P.open[1]+1}" width="${P.tw-2}" height="${M.u*10-2}" rx="6" fill="#f6f3ff" stroke="#8f7cf0" stroke-width="2.5" stroke-dasharray="5 4"/>`;
  const hand = P.open ? [P.open[0] + P.tw*.6, P.open[1] + M.u*7] : P.lift ? [M.fx + 3.9*cell, M.by + M.z*.95] : [M.fx + 3.6*cell, M.by + (sub ? -M.z*.4 : M.z*.9)];      // the fingertip: on what a tap will move
  o += P.B.map(b => `<g class="mb">${b.w ? matRod(b.k, b.w) : matCube(b.k)}</g>`).join('') + `<g transform="translate(${hand[0]} ${hand[1]})"><g class="mhand"><g transform="rotate(-14) scale(.8)"><path d="M-7 8 Q-7 0 0 0 Q7 0 7 8 V28 Q10 24 15 26 Q19 27 19 32 Q24 30 28 33 Q31 35 31 40 Q38 39 38 47 V58 Q38 78 16 78 Q-2 78 -8 64 L-19 45 Q-22 38 -16 36 Q-11 34 -7 40Z" fill="#fff" stroke="#2a2350" stroke-width="3.5" stroke-linejoin="round"/><path d="M19 33 V44 M31 40 V47" stroke="#2a2350" stroke-width="3" stroke-linecap="round"/></g></g></g>`;
  const el = h('button', 'mat', `<svg viewBox="0 0 ${M.w} ${M.h}" direction="ltr" aria-hidden="true">${o}</svg>`);
  el.type = 'button'; el.setAttribute('aria-label', 'קוביות של עשרות ואחדות');
  const gs = [...el.querySelectorAll('.mb')]; let s = 0, t = 0;
  const set = n => { clearTimeout(t); s = n; el.dataset.s = n; gs.forEach((g, i) => { const at = P.B[i].at, [x, y, op] = at[Math.min(n, at.length-1)]; g.style.transform = `translate(${x}px,${y}px)`; g.style.opacity = op; });
    if(n && n < P.last) t = setTimeout(()=>{ if(el.isConnected) set(n + 1); }, 1100); };
  el.play = () => { if(!s) set(1); };
  el.onclick = () => { SFX.flip(); set(s ? 0 : 1); if(L) L.matSeen = true; };
  if(L && L.matSeen) el.classList.add('seen');      // the hand shows the tap until the child has done it once in the lesson
  set(0); return el;
}
/* the whole over its two parts: 63 is ? and 27 */
function barNode(whole, part){
  const w = 345, k = Math.max(.24, Math.min(.76, part/whole)), pw = Math.round((w - 6)*k), t = (x, y, s, c) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="30" fill="${c}">${s}</text>`;
  return h('div', 'mat bar', `<svg viewBox="0 0 ${w} 150" direction="ltr" aria-hidden="true"><g class="mt"><rect width="${w}" height="66" rx="18" fill="#6f5bd8"/><rect width="${w}" height="61" rx="18" fill="#a18df7"/>${t(w/2, 41, whole, '#1f1650')}
    <rect x="1.5" y="80" width="${w-pw-9}" height="63" rx="18" fill="#fff3cd" stroke="#d99a0b" stroke-width="3" stroke-dasharray="7 5"/>${t((w-pw-6)/2, 122, '?', '#8a5f00')}<rect x="${w-pw}" y="78" width="${pw}" height="68" rx="18" fill="#d4513f"/><rect x="${w-pw}" y="78" width="${pw}" height="63" rx="18" fill="#ff9a8d"/>${t(w-pw/2, 120, part, '#4a120b')}</g></svg>`);
}
/* a maths exercise in the scene (EX.math, once its keypad is there): the box of the answer moves into the sum, and the mat joins it */
function sceneMaths(st, p, input, cb){
  if(SCENE!=='maths') return;
  const bad = cb.bad; cb.bad = () => { sceneMood('try'); bad(); };      // the keypad and the choices ask cb for it at each mistake
  const pad = st.querySelector('.dock .numpad');
  if(pad) pad.querySelectorAll('.key').forEach(b => { const k = b.textContent;      // the light keypad's order (scenes.css draws it five in a row): 0 after 9
    b.style.order = !k ? 13 : k==='⌫' ? 11 : k==='.' ? 12 : +k || 10;
    if(k==='⌫'){ b.classList.add('del'); b.setAttribute('aria-label', 'מחיקה'); b.innerHTML = '<svg viewBox="0 0 34 26" aria-hidden="true"><path d="M11 3 H29 Q32 3 32 6 V20 Q32 23 29 23 H11 L2 13Z M16 9 L25 17 M25 9 L16 17" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span hidden>⌫</span>'; } });
  const ex = st.querySelector(':scope > .mexpr'), m = p.expr && p.type==='num' && /^(\d+|\?) ([+−]) (\d+) = (\d+|\?)$/.exec(p.expr), box = st.querySelector('.dock .mfields');
  if(!ex || !m || !box) return;
  const [, a, op, b, c] = m, sub = op==='−', cell = (v, k) => v==='?' ? '<i></i>' : `<span class="n${k}">${v}</span>`;
  ex.classList.add('insum'); ex.innerHTML = `<span class="ex" dir="ltr">${cell(a, 'a')}<span>${op}</span>${cell(b, 'b')}<span>=</span>${cell(c, 'c')}</span>`;
  ex.querySelector('i').replaceWith(box);      // the very box the keypad types into: its marks (right, wrong, empty) come with it
  const mat = a==='?' ? barNode(+c, +b) : +a > 99 || +b > 99 ? null : matNode(+a, +b, sub); if(mat) ex.after(mat);
  const hint = input.hint, reveal = input.reveal, line = st.querySelector('.bubble');
  input.hint = () => { line.classList.add('off'); if(mat && mat.play) mat.play(); return hint ? hint() : undefined; };
  input.reveal = () => { reveal(); line.classList.remove('off'); if(mat && mat.play) mat.play(); const v = box.querySelector('.fbox'); v.classList.remove('on','ph','bad'); v.classList.add('shown'); v.querySelector('.v').textContent = p.ans; sceneMood('try'); };
}
