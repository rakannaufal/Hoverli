// Four independent paths per diagram, ordered from foundation to detail.
export const plates = [
  [
    'Kapal layar|Sailboat',
    'Panduan berlayar|Sailing guide',
    'M54 126H301L269 155H105Z',
    'M170 114V12L72 114Z',
    'M182 113V31Q239 47 271 113Z',
    'M183 11L225 20L183 28Z',
  ],
  [
    'Balon udara|Hot air balloon',
    'Tur udara|Balloon tour',
    'M164 137H196L191 158H169Z',
    'M160 126C42 13 177 -21 233 34Q268 74 200 126Z',
    'M170 126Q112 36 180 10Q248 44 190 126Z',
    'M118 64Q181 91 240 64L237 79Q180 108 123 79Z',
  ],
  [
    'Kamera|Camera',
    'Panduan fotografi|Photography guide',
    'M72 48H120L138 24H210L230 48H288V144H72Z',
    'M80 74H280V127H80Z',
    'M224 91A44 44 0 1 1 136 91A44 44 0 1 1 224 91Z',
    'M211 91A31 31 0 1 1 149 91A31 31 0 1 1 211 91ZM244 55H270V67H244Z',
  ],
  [
    'Mercusuar|Lighthouse',
    'Peta wisata pesisir|Coastal travel map',
    'M33 153L101 132L219 118L308 156Z',
    'M133 139L151 47H194L213 139Z',
    'M122 48L172 12L222 48ZM144 77H201L205 96H140Z',
    'M162 55H182V71H162ZM161 139V108H182V139Z',
  ],
  [
    'Bukit|Hills',
    'Profil pendakian|Hiking profile',
    'M190 38L335 152H47Z',
    'M141 49L223 150H19Z',
    'M246 71L337 151H123Z',
    'M103 96L141 49L177 94L139 80ZM195 119L246 71L278 100L248 94Z',
  ],
  [
    'Kincir angin|Windmill',
    'Panduan energi|Energy guide',
    'M146 157L166 65H194L212 157Z',
    'M139 71L180 34L221 71Z',
    'M169 72L82 42L98 16L187 62L279 100L260 126Z',
    'M170 66L206 6L236 18L189 73L134 139L110 118Z',
  ],
  [
    'Tulip|Tulip',
    'Anatomi tumbuhan|Plant anatomy',
    'M173 154Q95 143 79 92Q140 94 173 154ZM174 156H186V71H174ZM186 150Q250 139 277 74Q192 98 186 150Z',
    'M180 96Q122 51 180 9Q238 51 180 96Z',
    'M182 98Q118 95 119 24Q198 61 182 98Z',
    'M175 98Q164 44 241 20Q238 99 175 98Z',
  ],
  [
    'Rumah|House',
    'Katalog properti|Property catalog',
    'M103 72H257V153H103Z',
    'M70 76L180 10L290 76Z',
    'M128 95H171V134H128ZM219 27H241V54L219 41Z',
    'M189 153V99Q206 77 224 99V153Z',
  ],
  [
    'Ikan|Fish',
    'Koleksi hewan laut|Marine life catalog',
    'M126 86L46 29Q60 90 46 142Z',
    'M155 54Q169 -2 235 27L219 59ZM160 119Q183 170 217 137L213 109Z',
    'M91 86Q208 -22 312 86Q210 192 91 86Z',
    'M276 75A10 10 0 1 1 256 75A10 10 0 1 1 276 75ZM197 82L143 67Q156 114 197 82Z',
  ],
  [
    'Pesawat kertas|Paper plane',
    'Petunjuk origami|Origami instructions',
    'M42 64L317 18L127 95Z',
    'M126 95L316 18L158 150Z',
    'M158 150L177 94L207 113Z',
    'M148 84L317 18L256 143Z',
  ],
  [
    'Tenda|Tent',
    'Panduan berkemah|Camping guide',
    'M25 152L115 134L340 151L268 164H76Z',
    'M52 143L137 23L282 29L327 143Z',
    'M50 143L137 23L215 143Z',
    'M89 143L137 58L178 143ZM144 20H197L180 30L197 40H144Z',
  ],
  [
    'Buku terbuka|Open book',
    'Panduan membaca|Reading guide',
    'M46 40L180 57L314 40V147L180 159L46 147Z',
    'M179 148Q140 118 63 130V20Q133 12 179 47Z',
    'M182 148Q214 117 297 130V20Q223 12 182 47Z',
    'M229 28L257 23V93L242 79L229 97Z',
  ],
]
export function diagram(paths, attrs = () => '', sample = 0.62) {
  return (
    '<svg viewBox="0 0 360 172" data-scroll-sample="' +
    sample +
    '" stroke-linejoin="round">' +
    paths
      .map(
        (d, i) =>
          '<path class="item" pathLength="1" stroke="var(--navy)" stroke-width="3" fill="var(--' +
          ['sky', 'aqua', 'coral', 'butter'][i] +
          ')" ' +
          attrs(i) +
          ' d="' +
          d +
          '"/>',
      )
      .join('') +
    '</svg>'
  )
}
