// Frozen IDs and playback expectations. Deliberately independent of the example renderer.
export const expected = {
  interactive:
    'a01a a01b a02a a03a a04a a05a a06a a07a a09a a10a a12a a29a a33a a37a a38a a43a a49a a60a a62a a77a a85a b01a b01b b02a b02b b05a b100a b103a b106a b118a b43a b47a b51a b52a b54a b55a b56a b57a b58a b60a b90a b93a b95a c01a c03a c05a c08a c08b c100a c13a c14a c14b c15a c15b c16a c17a c20a c20b c21b c21c c22a c22b c23a c24a c24b c25a c25b c29a c29b c43a c44a c45a c46a c51a c52a c53a c54a c56a c57a c59a c60a c65a c66a c69a c70a c70b c71a c72a c72b c75a c78a c84a c95a d01a d03a d03b d05a d06a d09a d16a d17a d18a d19a d21a d22a d23a d29a d30a d31a d32a d34a d35a d36a d40a d51a d71a d78a d82a d84a d91a d92a d93a d97a d98a e01a e03a e05a e09a e102a e104a e109a e11a e31a e38a e38b e42a e45a e46a e46b e49a e53a e54a e55a e78a f01a f09a f33a f46a f47a g01a g01b g02a g03a g04a g06a g100a g102a g104a g105a g109a g110a g118a g118b g119a g22a g23a g23b g24a g28a g29a g29b g30a g35a g40a g44a g55a g57a g58a g72a g89a g92a g92b g93a g93b g94a g94b g95a g95b g96a g98a h01a h02a h03a h04a h06a h07a h36a h40a h41a h44a h51a i01a i02a i03a i04a i05a i07a i46a i56a i60a i65a i68a j01a j01b j02a j03a j06a j08a j09a j102a j29a j30a j30b j31a j33a j92a k01a k02a k03a k06a k10a k78a k79a k79b l01a l02a l03a l04a l122a l127a l128a l131a l136a l137a l138a l18a l33a m01a m02a m02b m04a m66a m68a m72a m77a m78a n01a n02a n03a n06a n08a o01a o02a o99a p02a p04a p08a p09a p21a p25a p26a p33a p34a p35a p40a p46a p49a p50a p52a p53a p54a p55a p56a p61a p63a p66a q01a q02a q06a q08a q46a r04a r05a r06a r12a r59a s01a s05a s06a s12a t01a t10a t13a t24a t25a t28a t40a t43a t45a t49a t50a t56a t57a t58a t59a t60a t62a'.split(
      ' ',
    ),
  auto: 'b03a b04a b08a b09a b104a b105a b153a b154a b196a b37a b49a c02a c04a c11a c12a c21a c26a c27a c28a d08a d11a d12a d13a d14a d15a d20a d25a d26a d27a d28a d33a d39a e02a e64a o03a o04a t29a t31a t39a'.split(
    ' ',
  ),
  static: 'd10a g05a n05a n07a'.split(' '),
}
expected.auto.push(
  ...'b61a b62a b63a b64a b65a b66a b67a b68a b69a b70a b71a b72a b73a b74a b75a b77a b78a b81a b82a b83a b84a b06a b11a b12a b13a b14a b15a b21a b22a b23a b26a b149a b152a b158a b165a d04a c32a c36a c67a c68a'.split(
    ' ',
  ),
  ...'b111a b112a b113a b114a b115a b116a b117a b119a b120a b121a b122a b123a b124a b125a b126a b127a b128a b129a b131a b132a b133a b134a b136a b137a b138a b139a b140a b141a b144a b145a b146a b147a b148a b150a b151a b155a b156a b157a b164a b166a b167a b169a b170a b171a b172a'.split(
    ' ',
  ),
  ...'d15b d15c d37a d38a d02a d64a d76a d83a d86a d94a d70a s02a s09a j05a k58a k16a k60a k65a k77a k13a'.split(
    ' ',
  ),
  ...'b168a b175a b176a b177a b178a b180a b181a b183a b147b'.split(' '),
)
expected.interactive.push(
  ...'l05a l06a l07a l08a l09a l10a l37a l38a l39a l40a l41a l42a l43a l44a l45a l46a l47a l48a l49a l50a l51a l52a l53a l54a l55a l56a l58a l59a l61a l62a l63a l64a l65a l67a l68a l69a l70a l71a l72a l73a l75a l76a l77a l79a l81a l82a l83a l84a l85a l86a l88a l90a l92a l94a l97a l100a l102a l105a l108a l109a'.split(
    ' ',
  ),
  ...'e32a e33a e34a e35a e36a e37a e39a e40a e41a e43a e44a e47a e48a e50a e51a e52a e58a e69a e73a o93a o72a o74a'.split(
    ' ',
  ),
  ...'o31a o32a o33a o34a o35a o36a o37a o38a o45a o46a o48a o49a o50a o51a o52a o54a o57a o59a o60a o98a'.split(
    ' ',
  ),
  ...'b86a b87a b88a b89a b91a b92a b94a b96a b97a b98a b99a b101a b102a b107a b108a b109a b110a p51a p64a p65a'.split(
    ' ',
  ),
  ...'a22a a23a a30a a31a a32a a34a a35a a36a a39a a40a a41a a42a a44a a45a a46a a47a a48a a52a a55a a56a a61a a65a a84a o07a'.split(
    ' ',
  ),
)
// Reviewed inclusive ranges. Each letter is one distinct subject for the listed technique.
function subjects(target, groups) {
  for (const group of groups.split(' ')) {
    const [, prefix, first, last] = /^([a-t]\d{2,3})([a-z])-([a-z])$/.exec(group)
    if (first > last) throw Error('Invalid range ' + group)
    for (let ch = first.charCodeAt(0); ch <= last.charCodeAt(0); ch++)
      target.push(prefix + String.fromCharCode(ch))
  }
}
subjects(expected.interactive, 'b103b-k b197a-j b99b-k b206a-j b196b-k b107b-k b105b-k')
subjects(expected.auto, 'b175b-n b176b-n b177b-n b178b-n b181b-n b183b-n b147c-o')
subjects(
  expected.interactive,
  'o46b-i o49b-i o52b-i o50b-i o54b-i o48b-i o34b-i o45b-i e50b-i e49b-i e48b-i e38c-j e55b-i b53a-h b43b-i e41b-i',
)
subjects(
  expected.interactive,
  'a33b-m a32b-m a36b-m a39b-m a41b-m a47b-m a46b-m a60b-m a31b-m a35b-m a40b-m a61b-m a09b-b a43b-b',
)
subjects(
  expected.interactive,
  'a03b-k a30b-k a48b-k a60n-w a35n-w a31n-w a41n-w a32n-w a36n-w a46n-w a40n-w a56b-k a04b-k a59a-j a39n-w a53a-e a54a-e a57a-e a58a-e a47n-w a05b-k a48l-p',
)
subjects(expected.interactive, 'k06b-f k52a-e k55a-e k51a-e k33a-e k41a-e k40a-e t57b-p t58b-k b05b-p')
subjects(expected.auto, 'b120b-h b119b-h b121b-h b136b-h b122b-h b128b-f b126b-f')
subjects(expected.auto, 'p69a-j b184a-j b185a-j b169b-k b172b-k b164b-k b83b-k b149b-k')
subjects(
  expected.auto,
  'b103l-u b153b-k b154b-k b155b-k b104b-k b138b-k b137b-k b146b-k b129b-k b141b-k b156b-k b139b-k',
)
subjects(
  expected.interactive,
  'o05a-j o10a-j o11a-j o13a-j o14a-j o15a-j o16a-j o17a-j o18a-j o19a-j o28a-j o30a-j o67a-j o88a-j o04b-k o94a-j b106b-k b108b-k o63a-j o65a-j',
)
subjects(
  expected.interactive,
  'b118b-k b119i-r b120i-r b121i-r b148b-k b149l-u b164l-u b151b-k b159a-j b116b-k',
)
subjects(
  expected.interactive,
  'b20a-e b22b-f b24a-e b26b-f b132b-f b133b-f b131b-f b129l-p b145b-f b123b-f b152b-f b90b-f b08b-f',
)
subjects(
  expected.interactive,
  'o32b-f o33b-f o36b-f o37b-f o38b-f o44a-e o51b-f o53a-e o55a-e o64a-e o93b-f e73j-n b51b-f b45a-e b38a-e b57b-f o74b-f',
)
subjects(expected.interactive, 'o88k-t b107l-u b172l-u b106l-u b185k-t b184k-t b183o-x')
subjects(expected.interactive, 'o87a-t b209a-t b177o-x b178o-x b179a-j')
subjects(expected.interactive, 'f74a-j b208a-j b201a-j f10a-j b109b-k b137l-u b167b-k b202a-j b150b-k')
subjects(expected.interactive, 'b173a-o b174a-o b182a-o b169l-z b170b-p')
subjects(
  expected.interactive,
  'b06b-f b13b-f b15b-f b16a-e b17a-e b18a-e b19a-e b21b-f b23b-f b32a-e b36a-e b37b-f b46a-e',
)
subjects(expected.interactive, 'a07b-f a21a-e a62b-f a63a-e a65b-f a57f-j a58f-j')
subjects(expected.interactive, 'e53b-g e41j-o b42a-f b48a-f b44a-f b56b-g b28a-f e54c-h b39a-f b59a-f')
subjects(
  expected.interactive,
  'b208k-t o77a-j o100a-j o04l-u o83a-j o21a-j o12a-j o31b-k o35b-k o59b-k o60b-k o66a-j o75a-j o81a-j o29a-j o27a-j o68a-j o26a-j o72b-k',
)
subjects(
  expected.interactive,
  'b210a-e b136i-m b137v-z b138l-p b139l-p b140b-f b141l-p b142a-e b145g-k b146l-p b147p-t b148l-p b165b-f b166b-f b167l-p b168b-f b192a-e b202k-o b201k-o b116l-p b164v-z b121s-w b124b-f',
)
subjects(expected.interactive, 'b194a-o b195a-j b193a-j')
subjects(
  expected.interactive,
  'b196l-u b105l-u b206k-t b171b-k b109l-u b205a-j b108l-u b204a-j b99l-u b98b-k e68a-j',
)
subjects(
  expected.interactive,
  'b186a-g b187a-g b190a-g b130a-g b157b-h b132g-m b133g-m b131g-m b207a-g b154l-r',
)
subjects(
  expected.interactive,
  'o91a-e o97a-e o86a-e o64f-j o47a-e o09a-e o23a-e o02b-f o67k-o o93g-k o94k-o',
)
// V7 editorial plan, independent of the generated content and renderer.
expected.auto.push(
  ...'a300a a301a a302a a303a a304a a305a a306a a307a a308a a309a a310a a311a a312a a313a a314a a322a a323a a324a a325a a326a a327a a328a a329a a330a a331a b300a b301a b302a b303a b304a b305a b306a b307a b308a b309a b310a b311a b312a b314a b315a b316a b317a b318a b319a b320a b321a b322a b323a b324a b325a b326a b327a b328a b329a b330a b331a b332a b333a b334a b335a'.split(
    ' ',
  ),
)
expected.auto.push(
  ...'b336a b337a b338a b339a b340a b341a b342a b343a b344a b345a b346a b347a b348a b349a b350a b351a b352a b353a b354a b355a b356a b357a b358a b359a b360a b361a b362a b363a b364a b365a b366a b367a b368a b369a b370a b371a b372a b373a b374a b375a b376a b377a b378a b379a b380a b381a b382a b383a b384a b385a b386a b387a b388a b395a b396a b398a b399a b400a b401a b402a'.split(
    ' ',
  ),
)
expected.auto.push(
  ...'b403a b404a b405a b406a b407a b408a b409a b410a b411a b412a b413a b414a b415a b416a b417a c309a c310a c311a c312a c313a c314a c315a c316a c317a c318a c319a c320a c321a c322a c323a c324a c325a c326a c327a c328a c329a c330a c331a c332a c333a c334a c335a c336a c355a c356a c357a c358a c359a c360a c361a c362a c363a c364a c365a c366a c367a c368a c369a c370a c371a'.split(
    ' ',
  ),
)
expected.auto.push(
  ...'c372a c373a c374a c375a c376a c377a c378a c379a c380a c381a c382a d358a d359a d360a d361a d362a d363a d364a d365a d366a d367a d368a d369a d370a d371a d374a e402a e403a e404a e405a e406a e407a e408a e429a e430a e431a e432a e433a e434a e435a e436a e437a e438a g363a g403a g404a g405a g406a g407a g408a g409a g410a g411a g412a h335a h336a h337a'.split(
    ' ',
  ),
)
expected.auto.push(
  ...'h338a h339a h340a h341a h342a h343a h344a i300a i301a i302a i303a i304a i305a i306a j394a j395a j396a j397a j398a j399a j400a k354a k355a k356a k357a k358a k359a k360a k361a l386a l388a l389a l390a l391a l392a l473a l474a l475a l476a l477a l478a l479a l480a l481a m402a m403a m404a m405a m406a m407a m408a m409a n469a n470a n471a n472a n473a n474a n475a n476a'.split(
    ' ',
  ),
)
expected.auto.push(
  ...'n477a n478a n485a n486a o300a o301a o302a o303a o304a o305a o306a o307a o308a o309a o310a o311a o312a o313a o314a o315a o316a o317a o318a o319a o320a o321a o322a o323a o324a o325a o326a o327a o328a o329a o330a o331a o332a o333a o334a o335a o336a o337a o338a o339a o340a o341a o342a o343a o344a o345a o346a o347a o365a o366a o367a o368a o369a o370a o371a o372a'.split(
    ' ',
  ),
)
expected.auto.push(
  ...'o373a o374a o393a o394a o395a o396a o397a o398a o399a o400a o401a o402a p300a p301a p302a p303a p304a p305a p306a p307a p308a p309a p310a p311a p312a p313a p314a p315a p316a p317a p318a p319a p320a p321a p322a p323a p324a p325a p326a p327a p328a p329a p330a p331a p332a p333a p334a p335a p336a p337a p338a p339a p340a p341a p342a p343a p344a p345a p346a p347a'.split(
    ' ',
  ),
)
expected.auto.push(
  ...'p348a p349a p350a p351a p352a p353a p354a p355a p356a p357a p358a p359a p360a p361a p362a p363a p364a p365a p366a p381a p382a p383a p384a p385a p386a p387a p388a p389a p390a p391a p392a p393a p394a p395a p396a p397a p405a p406a p407a p408a p409a p410a r389a r390a r391a r392a r393a r394a r395a r396a r397a s388a s389a s390a s391a s392a s393a s394a s395a s396a'.split(
    ' ',
  ),
)
expected.auto.push(...'s502a s503a s504a s505a s506a s507a s508a s509a'.split(' '))
expected.static.push(
  ...'b313a c300a c301a c302a d300a d301a d302a d303a d304a d305a d306a d307a d308a d309a d310a d311a d312a d313a d314a d315a d316a d317a d318a d319a d320a d321a d322a d323a d324a d325a d326a d327a d328a d329a d330a d331a d332a d333a d334a d335a d336a d337a d338a d339a d340a d341a d342a d343a d344a d345a d346a d347a d348a d349a d350a d351a d352a d353a d354a d355a'.split(
    ' ',
  ),
)
expected.static.push(
  ...'d356a d357a d385a d386a d387a d388a d389a d390a d391a d392a d393a d394a d411a d412a d413a d414a d415a d416a d417a d418a e349a e350a e351a e352a e353a g300a g301a g302a g303a g304a g305a g306a g307a g308a g309a g313a g318a g320a g321a g322a g323a g325a g326a g327a g328a g329a g331a g333a g335a g336a g337a g338a g339a g340a g341a g342a g343a g344a g345a g346a'.split(
    ' ',
  ),
)
expected.static.push(
  ...'g347a g348a g349a g350a g351a g352a g353a g354a g355a g356a g357a g359a g360a g361a g362a g364a g413a g414a g415a g416a g417a g418a g419a g420a g421a g422a g424a g425a g427a g428a g429a g430a g431a g432a g433a g435a g436a g446a g447a g449a g450a g452a g453a g455a h301a h302a h303a h304a h306a h308a h309a l337a l338a l339a l340a l341a l342a l343a l344a l345a'.split(
    ' ',
  ),
)
expected.static.push(
  ...'l346a l376a l377a l378a l379a l380a l381a l382a l383a l384a l385a l393a l394a l395a l396a l397a l398a l399a l400a l401a l402a l403a l404a l405a l406a l407a l408a l409a l410a l411a l412a l413a l414a l415a l416a l417a l418a l419a l420a l421a l422a l423a l424a l425a l426a l427a l428a l429a l430a l431a l432a l433a l434a l435a l436a l437a l438a l439a l440a l441a'.split(
    ' ',
  ),
)
expected.static.push(
  ...'l442a l443a l444a l445a l446a l447a l448a l449a l450a l451a l452a l453a l454a l455a n300a n301a n302a n303a n304a n305a n306a n307a n308a n309a n310a n311a n312a n313a n314a n315a n316a n317a n318a n319a n320a n321a n322a n323a n324a n325a n326a n327a n328a n329a n330a n331a n332a n333a n334a n335a n336a n337a n338a n339a n340a n341a n342a n343a n344a n345a'.split(
    ' ',
  ),
)
expected.static.push(
  ...'n346a n347a n348a n349a n350a n351a n352a n353a n354a n355a n356a n357a n358a n359a n360a n361a n362a n363a n364a n365a n366a n367a n368a n369a n370a n371a n372a n373a n374a n375a n376a n377a n378a n379a n380a n381a n382a n383a n384a n385a n386a n387a n388a n389a n390a n391a n392a n393a n394a n395a n396a n397a n398a n399a n400a n401a n402a n403a n404a n405a'.split(
    ' ',
  ),
)
expected.static.push(
  ...'n406a n407a n408a n409a n410a n411a n412a n413a n414a n415a n416a n417a n418a n419a n420a n421a n422a n423a n424a n425a n426a n427a n428a n429a n430a n431a n432a n433a n434a n435a n436a n437a n438a n439a n440a n441a n442a n443a n444a n445a n446a n447a n448a n479a n480a n481a n482a n483a o348a o349a o350a o351a o352a o353a o354a o355a o356a o357a o358a o359a'.split(
    ' ',
  ),
)
expected.static.push(
  ...'o360a o361a o362a o363a o364a q300a q301a q302a q303a q304a q305a q306a q307a q308a q309a q360a q361a q362a q363a q364a q365a q366a q367a q368a q369a q378a q379a q380a q381a q382a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'a315a a316a a317a a318a a319a a320a a321a b389a b390a b391a b392a b393a b394a b397a c303a c304a c305a c306a c307a c308a c337a c338a c339a c340a c341a c342a c343a c344a c345a c346a c347a c348a c349a c350a c351a c352a c353a c354a d376a d377a d378a d379a d380a d381a d382a d383a d384a d395a d396a d397a d398a d399a d400a d401a d402a d403a d404a d405a d406a d407a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'d408a d409a d410a e300a e301a e302a e303a e304a e305a e306a e307a e308a e309a e310a e311a e312a e313a e314a e315a e316a e317a e318a e319a e320a e321a e322a e323a e324a e325a e326a e327a e328a e329a e330a e331a e332a e333a e334a e335a e336a e337a e338a e339a e340a e341a e342a e343a e344a e345a e346a e347a e348a e354a e355a e356a e357a e358a e359a e360a e361a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'e362a e363a e364a e365a e366a e367a e368a e369a e370a e371a e372a e373a e374a e375a e376a e377a e378a e379a e380a e381a e382a e383a e384a e385a e386a e387a e388a e389a e390a e391a e392a e393a e394a e395a e396a e397a e398a e399a e400a e401a e409a e410a e411a e412a e413a e414a e415a e416a e417a e418a e419a e420a e421a e422a e423a e424a e425a e426a e427a e428a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'f300a f301a f302a f303a f304a f305a f306a f307a f308a f309a f310a f311a f312a f313a f314a f315a f316a f317a f318a f319a f320a f321a f322a f323a f324a f325a f326a f327a f328a f329a f330a f331a f332a f333a f334a f335a f336a g310a g311a g312a g314a g315a g316a g317a g319a g324a g330a g332a g334a g358a g365a g366a g367a g368a g369a g370a g371a g372a g373a g374a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'g375a g376a g377a g378a g379a g380a g381a g382a g383a g384a g385a g386a g387a g388a g389a g390a g391a g392a g393a g394a g395a g396a g397a g398a g399a g400a g401a g402a g423a g426a g434a g437a g438a g439a g440a g441a g442a g443a g444a g445a g448a g451a g454a h300a h305a h307a h310a h311a h312a h313a h314a h315a h316a h317a h318a h319a h320a h321a h322a h323a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'h324a h325a h326a h327a h328a h329a h330a h331a h332a h333a h334a j300a j301a j302a j303a j304a j305a j306a j307a j308a j309a j310a j311a j312a j313a j314a j315a j316a j317a j318a j319a j320a j321a j322a j323a j324a j325a j326a j327a j328a j329a j330a j331a j332a j333a j334a j335a j336a j337a j338a j339a j340a j341a j342a j343a j344a j345a j346a j347a j348a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'j349a j350a j351a j352a j353a j354a j355a j356a j357a j358a j359a j360a j361a j362a j363a j364a j365a j366a j367a j368a j369a j370a j371a j372a j373a j374a j375a j376a j377a j378a j379a j380a j381a j382a j383a j384a j385a j386a j387a j388a j389a j390a j391a j392a j393a k300a k301a k302a k303a k304a k305a k306a k307a k308a k309a k310a k311a k312a k313a k314a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'k315a k316a k317a k318a k319a k320a k321a k322a k323a k324a k325a k326a k327a k328a k329a k330a k331a k332a k333a k334a k335a k336a k337a k338a k339a k340a k341a k342a k343a k344a k345a k346a k347a k348a k349a k350a k351a k352a k353a l300a l301a l302a l303a l304a l305a l306a l307a l308a l309a l310a l311a l312a l313a l314a l315a l316a l317a l318a l319a l320a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'l321a l322a l323a l324a l325a l326a l327a l328a l329a l330a l331a l332a l333a l334a l335a l336a l347a l348a l349a l350a l351a l352a l353a l354a l355a l356a l357a l358a l359a l360a l361a l362a l363a l364a l365a l366a l367a l368a l369a l370a l371a l372a l373a l374a l375a l387a l456a l457a l458a l459a l460a l461a l462a l463a l464a l465a l466a l467a l468a l469a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'l470a l471a l472a m300a m301a m302a m303a m304a m305a m306a m307a m308a m309a m310a m311a m312a m313a m314a m315a m316a m317a m318a m319a m320a m321a m322a m323a m324a m325a m326a m327a m328a m329a m330a m331a m332a m333a m334a m335a m336a m337a m338a m339a m340a m341a m342a m343a m344a m345a m346a m347a m348a m349a m350a m351a m352a m353a m354a m355a m356a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'m357a m358a m359a m360a m361a m362a m363a m364a m365a m366a m367a m368a m369a m370a m371a m372a m373a m374a m375a m376a m377a m378a m379a m380a m381a m382a m383a m384a m385a m386a m387a m388a m389a m390a m391a m392a m393a m394a m395a m396a m397a m398a m399a m400a m401a m410a m411a m412a m413a m414a m415a m416a m417a m418a m419a m420a m421a m422a m423a m424a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'m425a m426a m427a m428a m429a m430a m431a m432a m433a m434a m435a m436a m437a m438a m439a m440a m441a m442a m443a m444a m445a m446a m447a m448a m449a m450a m451a m452a m453a m454a m455a m456a m457a m458a m459a m460a m461a m462a m463a m464a m465a m466a m467a m468a m469a m470a m471a m472a m473a m474a m475a m476a m477a m478a m479a m480a m481a m482a m483a m484a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'m485a m486a m487a m488a m489a n449a n450a n451a n452a n453a n454a n455a n456a n457a n458a n459a n460a n461a n462a n463a n464a n465a n466a n467a n468a n484a o375a o376a o377a o378a o379a o380a o381a o382a o383a o384a o385a o386a o387a o388a o389a o390a o391a o392a p367a p368a p369a p370a p371a p372a p373a p374a p375a p376a p377a p378a p379a p380a p398a p399a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'p400a p401a p402a p403a p404a q310a q311a q312a q313a q314a q315a q316a q317a q318a q319a q320a q321a q322a q323a q324a q325a q326a q327a q328a q329a q330a q331a q332a q333a q334a q335a q336a q337a q338a q339a q340a q341a q342a q343a q344a q345a q346a q347a q348a q349a q350a q351a q352a q353a q354a q355a q356a q357a q358a q359a q370a q371a q372a q373a q374a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'q375a q376a q377a q383a q384a q385a q386a q387a q388a q389a q390a q391a r300a r301a r302a r303a r304a r305a r306a r307a r308a r309a r310a r311a r312a r313a r314a r315a r316a r317a r318a r319a r320a r321a r322a r323a r324a r325a r326a r327a r328a r329a r330a r331a r332a r333a r334a r335a r336a r337a r338a r339a r340a r341a r342a r343a r344a r345a r346a r347a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'r348a r349a r350a r351a r352a r353a r354a r355a r356a r357a r358a r359a r360a r361a r362a r363a r364a r365a r366a r367a r368a r369a r370a r371a r372a r373a r374a r375a r376a r377a r378a r379a r380a r381a r382a r383a r384a r385a r386a r387a r388a s300a s301a s302a s303a s304a s305a s306a s307a s308a s309a s310a s311a s312a s313a s314a s315a s316a s317a s318a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'s319a s320a s321a s322a s323a s324a s325a s326a s327a s328a s329a s330a s331a s332a s333a s334a s335a s336a s337a s338a s339a s340a s341a s342a s343a s344a s345a s346a s347a s348a s349a s350a s351a s352a s353a s354a s355a s356a s357a s358a s359a s360a s361a s362a s363a s364a s365a s366a s367a s368a s369a s370a s371a s372a s373a s374a s375a s376a s377a s378a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'s379a s380a s381a s382a s383a s384a s385a s386a s387a s397a s398a s399a s400a s401a s402a s403a s404a s405a s406a s407a s408a s409a s410a s411a s412a s413a s414a s415a s416a s417a s418a s419a s420a s421a s422a s423a s424a s425a s426a s427a s428a s429a s430a s431a s432a s433a s434a s435a s436a s437a s438a s439a s440a s441a s442a s443a s444a s445a s446a s447a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'s448a s449a s450a s451a s452a s453a s454a s455a s456a s457a s458a s459a s460a s461a s462a s463a s464a s465a s466a s467a s468a s469a s470a s471a s472a s473a s474a s475a s476a s477a s478a s479a s480a s481a s482a s483a s484a s485a s486a s487a s488a s489a s490a s491a s492a s493a s494a s495a s496a s497a s498a s499a s500a s501a s510a s511a s512a s513a s514a s515a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'s516a s517a s518a s519a s520a s521a s522a s523a s524a s525a s526a s527a s528a s529a s530a s531a s532a s533a s534a s535a s536a s537a'.split(
    ' ',
  ),
)
expected.auto.push(
  ...'d605a d608a c609a o613a e614a o616a n617a l618a g620a o621a g622a e624a d626a o840a e857a'.split(
    ' ',
  ),
)
expected.interactive.push(
  ...'a601a e602a a603a e604a d606a d607a h610a h611a h612a o615a g619a e623a d625a c628a c629a h632a e06a h639a f710a e96a l706a'.split(
    ' ',
  ),
)
// Non-highlight V8 entries retain their original study IDs. Gaps are the
// reviewed highlights above, including the two promoted dictionary entries.
function includeSeries(mode, ranges) {
  for (const range of ranges.split(' ')) {
    const [first, last] = range.slice(1).split('-').map(Number)
    for (let n = first; n <= last; n++) expected[mode].push(range[0] + n + 'a')
  }
}
includeSeries(
  'interactive',
  'a641-976 b627-627 b637-638 b641-777 c630-630 c641-879 f641-709 f711-798 g633-633 g641-788 h631-631 h641-937 l634-635 l641-705 l707-778 m640-757 p641-905 t641-763 t765-768',
)
includeSeries('auto', 'd641-956 e641-856 e858-938 n641-728 o641-839 o841-935')
expected.static.sort()
expected.interactive.push('d372a', 'd373a', 'd375a')
expected.auto.sort()
expected.interactive.push(
  ...'s538a l960a f28a j93a j70a j401a j37a j57a f75a i57a j79a j82a j58a m03a j15a j75a m08a m12a f02a p411a l96a m60a r398a f799a j402a'.split(
    ' ',
  ),
)
// Interactive lessons accepted from the 140-item gap review, one ID per behavior.
expected.interactive.push(
  ...[
    'a75a a79a a90a a71a a64a a81a b970a b971a c07a c38a c47a c40a c970a',
    'd07a d60a d75a d81a d87a d96a d80a d970a d971a',
    'e15a e20a e27a e67a e85a e91a e108a e970a e971a e972a e973a e974a e975a',
    'f20a f32a f45a f48a f50a f52a f57a f61a f69a f70a f72a f80a f970a',
    'g41a g53a g54a g31a g970a h54a h61a h69a h71a h96a i11a i67a',
    'j28a j41a j45a j48a j72a j77a j78a j81a j100a j115a j970a',
    'k17a k19a k20a k22a k42a k44a k48a k71a k75a k970a',
    'l19a l20a l26a l27a l32a l99a l107a l119a l66a l970a l971a',
    'm33a m54a m82a m86a m89a m109a m114a m115a m118a m970a m971a',
    'n10a o22a o70a o78a o92a o95a o970a p20a p67a q07a q51a q53a q55a q59a q60a',
    'r18a r25a r31a r45a r47a r49a r65a r68a r77a r970a r971a',
    's10a s24a s27a s29a s48a s50a s58a s60a s970a s971a t27a t42a',
  ].flatMap((group) => group.split(' ')),
)
expected.interactive.push(
  ...[
    'm13a m14a m18a m19a m15a m16a m20a m27a',
    'i34a m22a h77a m69a m972a m973a c971a i970a',
    'i38a j97a m53a j971a m55a m70a m63a j99a',
    'j55a j56a j76a j116a j114a j101a',
    'j10a j98a j104a m88a m90a m47a m48a m59a m61a m108a',
  ].flatMap((group) => group.split(' ')),
)
// The web feature collection uses the original glossary IDs, one behavior per card.
expected.interactive.push(
  ...[
    'h62a h28a h59a h52a h91a h65a h79a h60a a08a',
    'a74a a80a h10a i27a q49a q52a q57a q05a q63a q56a',
    'j04a j20a j60a j94a',
    'k56a k28a k08a k36a k46a k45a k09a k21a k63a',
    'c89a c97a c81a c99a m07a m84a',
    'm37a m38a m42a m44a m49a m41a',
    'm29a m99a m100a m103a m106a',
    'j108a j109a j84a e62a e10a e79a e82a e93a e90a e94a',
    'm23a m24a m21a m58a j120a i32a i53a',
    'f60a l25a l22a l23a l30a l35a l34a l28a a14a l140a',
    's04a s13a s14a s16a s19a m102a s30a s31a s37a s28a',
    'r07a r09a r14a r20a r22a r26a r35a r39a',
    'r46a r48a r50a r51a r56a r57a r60a r62a r63a r69a',
    'r71a r72a r73a r76a r78a r70a m110a m107a',
    's47a s49a s51a r15a r16a k70a l123a m119a',
  ].flatMap((group) => group.split(' ')),
)
expected.interactive.sort()
