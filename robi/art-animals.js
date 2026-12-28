'use strict';
/* =========================================================
   ART: ANIMALS, drawn for the lessons' framed pictures (scenes.js scenePic). A drawing's key is the word as the game writes it (w.en), a letter's
   word (LETTERS), a level-3 sentence's id ('iam-4'), or a name of your own given to an emoji in PIC_EMO. The box is 200 x 200 and
   things stand on y = 182. The file only registers: a drawing that is not here shows its emoji in the frame, and nothing stops
   ========================================================= */
Object.assign(WORD_ART, {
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
});
/* the place behind each one (scenes.js PIC_BACK; with none here: the table) */
Object.assign(PIC_ON, { fish:'sea', dog:'air', cat:'air', bird:'air', cow:'air', horse:'air', duck:'air', frog:'air' });
