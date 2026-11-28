window.Generator = (function () {
  var TIME_LABELS = ['0–3 detik', '3–6 detik', '6–11 detik', '11–15 detik'];
  var STYLES = ['Chill', 'Ngegas', 'Kepo', 'Fomo', 'Receh', 'Roasting'];
  var lastPicks = {};

  var HOOKS = {
    Chill: [
      'Buat {audience} yang lagi cari sesuatu yang enak tanpa ribet... {name} patut kamu coba.',
      'Kerjaan bisa ditunda sebentar. {name} nimpa mood kamu duluan.',
      'Kalau lagi pengen yang sederhana, {name} bisa jadi pilihan.'
    ],
    Ngegas: [
      '{audience}, jangan bilang belum coba {name}. Ini bukan sekadar produk, ini kebutuhan.',
      'Serius deh, {name} itu game changer buat {audience}. Jangan sampai ketinggalan.',
      '{audience}, serius, {name} jangan dilewatin. Ini bukan basa-basi.'
    ],
    Kepo: [
      'Penasaran kenapa {audience} pada bicarin {name}? Ada yang menarik di sini.',
      'Aku juga awalnya cuma iseng. Tapi {name} bikin aku penasaran terus.',
      'Ada apa sih sama {name} sampai {audience} ribut sendiri?'
    ],
    Fomo: [
      '{name} lagi rame banget. {audience} lain sudah lebih dulu, kamu kapan?',
      'Masih belum coba {name}? Yang lain sudah pada ambil dua kali.',
      'Yang rame itu bukan tanpa alasan. {name} lagi jadi incaran {audience}.'
    ],
    Receh: [
      '{audience}, denger dong. {name} itu receh, tapi bikin nagih.',
      'Jangan remehin {name}. Kelihatannya biasa, ujung-ujungnya ketagihan.',
      '{audience}, jangan tertawa dulu. {name} itu murah, tapi efeknya nyata.'
    ],
    Roasting: [
      '{audience} masih pakai yang lama? {name} datang buat ngubah kebiasaanmu.',
      'Masih setia sama cara lama? {name} bakal bikin kamu sadar sendiri.',
      '{audience}, jangan pura-pura nggak butuh {name}. Ini saatnya jujur.'
    ]
  };

  var OPENERS = {
    Chill: [
      'Oke, ambil napas dulu. {name} itu',
      'Buat {audience}, {name} itu',
      'Santai dulu. {name} itu'
    ],
    Ngegas: [
      '{audience}, ini penting. {name} itu',
      'Dengerin aku, {name} itu',
      'Ini serius, {name} itu'
    ],
    Kepo: [
      'Aku coba sendiri, dan {name} ternyata',
      'Aku penasaran banget sama {name}. Ternyata',
      'Aku nggak nyangka. {name} ternyata'
    ],
    Fomo: [
      'Karena {audience} pada ngerekomendasin, aku coba {name}. Ternyata',
      '{audience} pada ambil {name}. Aku jadi ikutan. Hasilnya',
      'Rame banget {name} minggu ini. Aku penasaran, ternyata'
    ],
    Receh: [
      'Dengerin dong, {name} itu',
      '{audience}, jangan kecil-kecilin {name}. Soalnya',
      'Oke, jangan remehin {name}. Soalnya'
    ],
    Roasting: [
      'Jangan salahkan aku kalau nanti kamu ketagihan. {name} itu',
      'Masih pakai yang lama? Coba {name}. Ternyata',
      'Jujur aja, {name} bikin sadar. Soalnya'
    ]
  };

  var TONES = {
    Chill: ['Nggak perlu buru-buru, nikmatin aja.', 'Pelan-pelan saja, yang penting nyaman.', 'Nggak usah dipaksa, yang penting enak dipakai.'],
    Ngegas: ['Jangan tunda-tunda, langsung gas.', 'Nggak usah dipikir panjang, ambil kesempatannya.', 'Waktunya ambil keputusan, jangan cuma nonton.'],
    Kepo: ['Aku sendiri sampai penasaran banget.', 'Tiap detailnya bikin ingin tahu terus.', 'Aku saja penasaran sampai cek detailnya.'],
    Fomo: ['Yang lain sudah duluan, jangan jadi yang terakhir.', 'Kesempatan kayak gini nggak datang dua kali.', 'Yang sudah ambil bilang nggak nyesel.'],
    Receh: ['Harganya receh, senangnya dapet banget.', 'Kecil di kantong, besar di rasa.', 'Murahnya bikin senyum sendiri.'],
    Roasting: ['Kalau masih pakai yang lama, yuk sadar sekarang.', 'Masih ngandelin cara lama? Ini saatnya pindah.', 'Kalau belum coba, jangan langsung sok sibuk.']
  };

  var CLOSERS = [
    'Mau coba? Langsung ambil sekarang, nggak perlu mikir panjang.',
    'Kalau kamu tertarik, cek detailnya sekarang juga.',
    'Jangan cuma dilihat. Coba sekarang, sebelum kehabisan.',
    'Simpan dulu namanya, siapa tahu kamu butuh nanti.',
    'Coba sekali aja, janji nggak nyesel.'
  ];

  var FALLBACK_DIRECTIONS = [
    'Shot awal: {name} jadi fokus utama dengan pencahayaan lembut.',
    'Detail: perlihatkan tekstur atau bagian paling menarik dari {name}.',
    'Adegan pakai: {name} digunakan secara alami oleh {audience}.',
    'Tutup: komposisi rapi {name} sebagai gambar terakhir.'
  ];

  function normalizeStyle(style) {
    return STYLES.indexOf(style) !== -1 ? style : 'Chill';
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

  function fill(text, data) {
    var desc = data.description || 'sederhana tapi bikin penasaran';
    return text
      .replace(/\{name\}/g, data.name)
      .replace(/\{audience\}/g, data.audience)
      .replace(/\{desc\}/g, desc);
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
    return fill(pick(HOOKS[style], 'hook:' + style), data);
  }

  function buildParts(data, style) {
    var details = [];
    if (data.price) details.push('Harganya ' + data.price);
    if (data.commission) details.push('komisi ' + data.commission);
    var priceLine = details.length ? details.join(', ') + '. ' : '';

    var part1 = fill(pick(OPENERS[style], 'opener:' + style) + ' {desc}. ' + pick(TONES[style], 'tone1:' + style), data);
    var part2 = fill('Buat {audience}, ini pas banget dipakai pas butuh sesuatu yang nggak ribet. ' + pick(TONES[style], 'tone2:' + style), data);
    var part3 = priceLine + 'Isinya jujur, nggak ada yang dibesar-besarin.';
    var part4 = fill(pick(CLOSERS, 'closer'), data);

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
