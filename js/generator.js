window.Generator = (function () {
  var TIME_LABELS = ['0–3 detik', '3–6 detik', '6–11 detik', '11–15 detik'];
  var STYLES = ['Chill', 'Ngegas', 'Kepo', 'Fomo', 'Receh', 'Roasting'];
  var lastPicks = {};

  var HOOKS = {
    Chill: [
      'Buat {audience} yang pengen sesuatu simpel, {name} enaknya nggak dibikin ribet.',
      'Lagi pengen vibe santai? {name} bisa nemenin tanpa drama.',
      '{audience}, {name} itu kayak tombol pause buat hari yang penuh.'
    ],
    Ngegas: [
      '{audience}, jangan nunda. {name} harus masuk list hari ini.',
      'Serius, {name} bukan buat dilihat doang. Gas coba sekarang.',
      'Stop scroll, {audience}. {name} layak dapet perhatian kamu.'
    ],
    Kepo: [
      'Aku penasaran banget sama {name}, ternyata ada yang beda.',
      '{audience} pada ngobrolin {name}. Aku jadi pengen cek juga.',
      'Awalnya cuma iseng. Eh, {name} bikin aku curiga terus.'
    ],
    Fomo: [
      '{audience} pada ambil {name}, aku jadi ikutan. Ternyata rame beneran.',
      'Lagi rame di timeline: {name}. Aku baru coba.',
      'Kalau {audience} pada pakai {name}, ada alasannya.'
    ],
    Receh: [
      '{audience}, denger ya. {name} itu receh, efeknya nggak receh.',
      'Jangan tertawa dulu. {name} murah, tapi bikin senyum sendiri.',
      'Dompet aman, mood naik. {name} itu andalan receh.'
    ],
    Roasting: [
      '{audience}, jangan pura-pura nggak butuh {name}.',
      'Masih pakai yang lama? {name} datang buat nyadarain kamu.',
      'Santai, aku nggak ngejek. {name} bikin kamu sadar sendiri.'
    ]
  };

  var BODY1 = {
    Chill: [
      'Gak usah mikir panjang, {desc} udah cukup bikin betah.',
      'Ambil, pakai, rasain. {desc} sederhana tapi nyaman.',
      'Nggak perlu alasan besar. {name} gampang cocok: {desc}.'
    ],
    Ngegas: [
      'Tanpa basa-basi: {desc} langsung kerasa.',
      'Gak perlu story panjang. {name} kerjaannya langsung nyata.',
      'Coba sekali, kamu bakal ngerti kenapa aku gas terus.'
    ],
    Kepo: [
      'Pas dicoba, {desc} langsung kelihatan. Aku makin penasaran.',
      'Aku cek detailnya satu-satu. Ternyata nggak cuma tampang.',
      'Yang bikin aku nanya: kenapa {name} gampang nyaman?'
    ],
    Fomo: [
      'Aku tadinya skeptis. Setelah coba, aku ngerti kenapa pada ngerekomendasin.',
      'Rame bukan karena hype doang. {desc} kerasa.',
      'Yang pada ambil bilang gampang nyaman. Aku setuju.'
    ],
    Receh: [
      'Kelihatannya biasa. Eh, {desc} malah bikin nagih.',
      'Aku kira cuma lucu. Ternyata dipakai terus.',
      'Harganya kecil, tapi {name} gampang jadi favorit.'
    ],
    Roasting: [
      'Coba lihat {desc}. Masih pakai yang lama? Serius deh.',
      'Aku juga gitu dulu. Sekarang {name} jadi kebiasaan.',
      'Nggak usah dibela. {name} memang lebih enak dipakai.'
    ]
  };

  var BODY2 = {
    Chill: [
      'Buat {audience}, ini bukan soal heboh. Cuma enak dipakai tiap hari.',
      '{audience} bakal notice dari cara pakainya yang gak ribet.',
      'Paling suka kalau {name} nggak nuntut apa-apa. Tinggal jalan.'
    ],
    Ngegas: [
      'Buat {audience} yang benci ribet, ini jalan pintasnya.',
      'Kalau masih pakai yang lama, ini saatnya pindah.',
      '{audience}, jangan cuma jadi penonton. Ambil peran.'
    ],
    Kepo: [
      'Buat {audience} yang suka cari tahu, ini banyak yang dipelototin.',
      'Tiap sudutnya ada cerita. Aku sampai lupa waktu.',
      '{audience}, coba perhatiin bagian yang sering dilewat.'
    ],
    Fomo: [
      'Buat {audience}, ini udah jadi pembicaraan. Gak mau ketinggalan? Ikut coba.',
      'Tiap hari aku lihat {name} muncul lagi. Pasti ada yang bikin betah.',
      'Gak usah jadi yang terakhir nyoba. Ini gampang nempel.'
    ],
    Receh: [
      'Buat {audience} yang suka hemat, ini menyenangkan banget.',
      'Beli receh, dapet cerita. Siapa yang nolak?',
      'Gak perlu serius buat seneng. {name} bikin hari lebih ringan.'
    ],
    Roasting: [
      'Buat {audience} yang bilang "nanti aja", ini tadi aja.',
      'Kalau masih nunda, {name} bakal nungguin terus.',
      'Jangan jadi yang paling telat sadar di grup.'
    ]
  };

  var BODY3 = {
    Chill: [
      'Nggak dibesar-besarin juga. {price}Yang penting, rasanya beneran ada.',
      'Aku suka karena nggak bikin capek. {price}{name} jalan terus.',
      'Gak ada yang dipaksa. {price}Semuanya terasa pas.'
    ],
    Ngegas: [
      'Angkanya jelas. {price}Gak ada drama, langsung gas.',
      'Gak ada janji muluk. {price}{name} langsung nunjukin hasilnya.',
      'Hitungannya beres. {price}Sekarang tinggal ambil.'
    ],
    Kepo: [
      'Ada nilai lebihnya, bukan cuma kata-kata. {price}Aku makin curious.',
      'Detail kecilnya yang bikin aku balik lagi. {price}Worth it kok.',
      'Aku cek ulang, ternyata nggak cuma tampang. {price}Makin penasaran.'
    ],
    Fomo: [
      'Bukan beli karena rame, tapi karena enak. {price}Rame tetap kerasa.',
      'Yang pada ambil bilang nggak nyesel. {price}Aku ikut.',
      'Rame tetap enak kalau kualitasnya ketemu. {price}Coba sendiri.'
    ],
    Receh: [
      'Murah tapi nggak terasa murahan. {price}{name} tetap worth it.',
      'Murah, senang, selesai. {price}Simple.',
      'Dompet senyum, aku juga senyum. {price}Senangnya dapet banget.'
    ],
    Roasting: [
      'Jadi alasan buat berhenti nunda. {price}Gak ada drama.',
      'Kalau alasanmu cuma mahal, ini jawabannya. {price}Jangan cari alasan lagi.',
      'Masih mau debat? {price}Coba dulu, baru cerita.'
    ]
  };

  var CLOSERS = {
    Chill: [
      'Kalau butuh aura tenang, {name} bisa jadi andalan.',
      'Simpan dulu, siapa tahu pas mood-nya lagi kosong.',
      'Coba pelan-pelan aja. Nggak perlu buru-buru.'
    ],
    Ngegas: [
      'Mau? Gas. Jangan nunggu mood.',
      'Klik, ambil, beres. Sisanya rasain sendiri.',
      'Jangan di-save doang. Gas coba hari ini.'
    ],
    Kepo: [
      'Penasaran? Cek sendiri, jangan dengerin aku doang.',
      'Simpan dulu, nanti aku cerita bagian favoritku.',
      'Aku sih penasaran terus. Kamu gimana?'
    ],
    Fomo: [
      'Yang lain udah coba. Giliran kamu.',
      'Jangan cuma lihat timeline. Coba sekali.',
      'Kalau lagi rame, ada alasan. Cek {name} sekarang.'
    ],
    Receh: [
      'Coba satu aja. Kalau ketawa sendiri, jangan salahkan aku.',
      'Murahnya bikin penasaran. Senangnya bikin balik lagi.',
      'Simpan buat hari yang butuh senyum receh.'
    ],
    Roasting: [
      'Yuk, sadar sekarang. {name} nggak bakal ngejek kamu.',
      'Coba sekali. Habis itu kamu yang cerita.',
      'Coba dulu. Nanti kamu yang bilang aku yang bener.'
    ]
  };

  var FALLBACK_DIRECTIONS = [
    'Shot awal: {name} jadi fokus utama dengan pencahayaan lembut.',
    'Detail: perlihatkan tekstur atau bagian paling menarik dari {name}.',
    'Adegan pakai: {name} digunakan secara alami oleh {audience}.',
    'Tutup: komposisi rapi {name} sebagai gambar terakhir.'
  ];

  function normalizeStyle(style) {
    return STYLES.indexOf(style) !== -1 ? style : 'Chill';
  }

  function templates(map, style) {
    return Array.isArray(map[style]) && map[style].length ? map[style] : map.Chill;
  }

  function openingKey(text) {
    return String(text || '').trim().split(/\s+/).slice(0, 3).join(' ').toLowerCase();
  }

  function pick(list, key) {
    if (!list.length) return '';
    var index = Math.floor(Math.random() * list.length);
    if (key && list.length > 1) {
      var previous = openingKey(lastPicks[key]);
      for (var step = 0; step < list.length && previous && openingKey(list[index]) === previous; step++) {
        index = (index + 1) % list.length;
      }
      lastPicks[key] = list[index];
    }
    return list[index];
  }

  function fill(text, data, priceLine) {
    var desc = data.description || 'sederhana tapi bikin penasaran';
    var filled = text
      .split('{price}').join(priceLine || '')
      .split('{name}').join(data.name || 'produk')
      .split('{audience}').join(data.audience || 'kamu')
      .split('{desc}').join(desc);
    return filled.replace(/(^|[.!?]\s+)([a-z])/g, function (match, lead, letter) {
      return lead + letter.toUpperCase();
    });
  }

  function buildPrice(data) {
    var pieces = [];
    if (data.price) pieces.push(data.price);
    if (data.commission) pieces.push('komisi ' + data.commission);
    if (!pieces.length) return '';
    return (data.price ? 'Harganya ' : '') + pieces.join(', ') + '. ';
  }

  function parseDirections(action) {
    var seen = Object.create(null);
    return String(action || '')
      .split(/\n+|;|,/)
      .map(function (text) {
        return text.trim().replace(/^(?:[-•*]|\d+[.)])\s*/, '').trim();
      })
      .filter(function (text) {
        if (!text || seen[text]) return false;
        seen[text] = true;
        return true;
      })
      .slice(0, 4);
  }

  function buildDirections(data) {
    var custom = parseDirections(data.action);
    return FALLBACK_DIRECTIONS.map(function (text, index) {
      return custom[index] || fill(text, data);
    });
  }

  function calculateDurations(parts) {
    var total = 15000;
    var weights = parts.map(function (text) { return Math.max(30, text.length); });
    var weightSum = weights.reduce(function (a, b) { return a + b; }, 0);
    var durations = weights.map(function (weight) {
      return Math.max(2500, Math.min(5000, Math.round(total * weight / weightSum)));
    });
    var diff = total - durations.reduce(function (a, b) { return a + b; }, 0);
    var guard = 0;
    while (diff !== 0 && guard < 30) {
      var target = -1;
      var best = -1;
      durations.forEach(function (value, index) {
        if (diff > 0 && value < 5000 && value > best) {
          best = value;
          target = index;
        }
        if (diff < 0 && value > 2500 && (best === -1 || value < best)) {
          best = value;
          target = index;
        }
      });
      if (target === -1) break;
      var step = diff > 0 ? Math.min(100, diff) : Math.max(-100, diff);
      durations[target] += step;
      diff -= step;
      guard++;
    }
    return durations;
  }

  function buildHook(data, style) {
    return fill(pick(templates(HOOKS, style), 'hook:' + style), data);
  }

  function buildParts(data, style) {
    var priceLine = buildPrice(data);

    var part1 = fill(pick(templates(BODY1, style), 'body1:' + style), data, priceLine);
    var part2 = fill(pick(templates(BODY2, style), 'body2:' + style), data, priceLine);
    var part3 = fill(pick(templates(BODY3, style), 'body3:' + style), data, priceLine);
    var part4 = fill(pick(templates(CLOSERS, style), 'close:' + style), data, priceLine);

    return [part1, part2, part3, part4];
  }

  function generate(data) {
    var style = normalizeStyle(data.style || (data.styles || [])[0]);
    var hook = buildHook(data, style);
    var parts = buildParts(data, style);
    var script = parts.map(function (text, index) {
      return '[' + TIME_LABELS[index] + '] ' + text;
    }).join('\n');
    return {
      style: style,
      hook: hook,
      script: script,
      parts: parts,
      directions: buildDirections(data),
      durations: calculateDurations(parts)
    };
  }

  return { generate: generate, timeLabels: TIME_LABELS, parseDirections: parseDirections };
})();
