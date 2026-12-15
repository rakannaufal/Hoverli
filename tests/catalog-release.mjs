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
expected.auto.sort()
expected.interactive.sort()
