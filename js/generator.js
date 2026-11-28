window.Generator = (function () {
  var TIME_LABELS = ['0–3 detik', '3–6 detik', '6–11 detik', '11–15 detik'];

  var HOOKS = {
    Chill: [
      'Buat {audience} yang lagi cari sesuatu yang enak tanpa ribet... {name} patut kamu coba.',
      'Kerjaan bisa ditunda sebentar. {name} nimpa mood kamu duluan.'
    ],
    Ngegas: [
      '{audience}, jangan bilang belum coba {name}. Ini bukan sekadar produk, ini kebutuhan.',
      'Serius deh, {name} itu game changer buat {audience}. Jangan sampai ketinggalan.'
    ],
    Kepo: [
      'Penasaran kenapa {audience} pada bicarin {name}? Ada yang menarik di sini.',
      'Aku juga awalnya cuma iseng. Tapi {name} bikin aku penasaran terus.'
    ],
    Fomo: [
      '{name} lagi rame banget. {audience} lain sudah lebih dulu, kamu kapan?',
      'Masih belum coba {name}? Yang lain sudah pada ambil dua kali.'
    ],
    Receh: [
      '{audience}, denger dong. {name} itu receh, tapi bikin nagih.',
      'Jangan remehin {name}. Kelihatannya biasa, ujung-ujungnya ketagihan.'
    ],
    Roasting: [
      '{audience} masih pakai yang lama? {name} datang buat ngubah kebiasaanmu.',
      'Masih setia sama cara lama? {name} bakal bikin kamu sadar sendiri.'
    ]
  };

  var OPENERS = {
    Chill: 'Oke, ambil napas dulu. {name} itu',
    Ngegas: '{audience}, ini penting. {name} itu',
    Kepo: 'Aku coba sendiri, dan {name} ternyata',
    Fomo: 'Karena {audience} pada ngerekomendasin, aku coba {name}. Ternyata',
    Receh: 'Dengerin dong, {name} itu',
    Roasting: 'Jangan salahkan aku kalau nanti kamu ketagihan. {name} itu'
  };

  var TONES = {
    Chill: 'Nggak perlu buru-buru, nikmatin aja.',
    Ngegas: 'Jangan tunda-tunda, langsung gas.',
    Kepo: 'Aku sendiri sampai penasaran banget.',
    Fomo: 'Yang lain sudah duluan, jangan jadi yang terakhir.',
    Receh: 'Harganya receh, senangnya dapet banget.',
    Roasting: 'Kalau masih pakai yang lama, yuk sadar sekarang.'
  };

  var CLOSERS = [
    '{action}. Coba sekarang, nggak perlu mikir panjang.',
    '{action}. Serius, ini worth it buat dicoba.',
    '{action}. Yuk, langsung saja sebelum kehabisan.'
  ];

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function fill(text, data) {
    var desc = data.description || 'sederhana tapi bikin penasaran';
    return text
      .replace(/\{name\}/g, data.name)
      .replace(/\{audience\}/g, data.audience)
      .replace(/\{desc\}/g, desc)
      .replace(/\{action\}/g, data.action || 'langsung cek saja');
  }

  function buildHook(data, styles) {
    var style = styles[0] || 'Chill';
    return fill(pick(HOOKS[style]), data);
  }

  function buildParts(data, styles) {
    var s0 = styles[0] || 'Chill';
    var s1 = styles[1] || null;
    var s2 = styles[2] || null;

    var details = [];
    if (data.price) details.push('Harganya ' + data.price);
    if (data.commission) details.push('komisi ' + data.commission);
    var priceLine = details.length ? details.join(', ') + '. ' : '';

    var part1 = fill(pick(OPENERS[s0]) + ' {desc}. ' + pick(TONES[s0]), data);
    var part2 = fill('Buat {audience}, ini pas banget dipakai pas butuh sesuatu yang nggak ribet.', data);
    if (s1) part2 += ' ' + pick(TONES[s1]);
    var part3 = priceLine + 'Isinya jujur, nggak ada yang dibesar-besarin.';
    if (s2) part3 += ' ' + pick(TONES[s2]);
    var part4 = fill(pick(CLOSERS), data);

    return [part1, part2, part3, part4];
  }

  function generate(data) {
    var styles = (data.styles || []).slice(0, 3);
    var hook = buildHook(data, styles);
    var parts = buildParts(data, styles);
    var script = parts.map(function (text, index) {
      return '[' + TIME_LABELS[index] + '] ' + text;
    }).join('\n');
    return { hook: hook, script: script, parts: parts };
  }

  return { generate: generate, timeLabels: TIME_LABELS };
})();
