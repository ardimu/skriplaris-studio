(function () {
  var THEME_KEY = 'skriplaris_theme';
  var PREVIEW_KEY = 'skriplaris_preview_settings';
  var QUOTA_KEY = 'skriplaris_style_quota';
  var SHOT_DURATIONS = [3000, 3000, 5000, 4000];
  var shotDurations = SHOT_DURATIONS.slice();
  var DEFAULT_PREVIEW = { textPosition: 'bawah', textSize: 'sedang', motion: 'geser' };
  var STYLES = ['Chill', 'Ngegas', 'Kepo', 'Fomo', 'Receh', 'Roasting'];
  var STYLE_QUOTA = 3;
  var HISTORY_LIMIT = 5;
  var ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  var form = document.getElementById('scriptForm');
  var styleInputs = Array.prototype.slice.call(document.querySelectorAll('#styleChips input[type="radio"]'));
  var styleQuotaLabel = document.getElementById('styleQuota');
  var directionCard = document.getElementById('directionCard');
  var directionGuide = document.getElementById('directionGuide');
  var photoInput = document.getElementById('productPhoto');
  var photoDropzone = document.getElementById('photoDropzone');
  var uploadFeedback = document.getElementById('uploadFeedback');
  var previewCard = document.getElementById('previewCard');
  var previewMedia = document.getElementById('previewMedia');
  var previewImage = document.getElementById('previewImage');
  var previewPlaceholder = document.getElementById('previewPlaceholder');
  var previewSettingsRoot = document.getElementById('previewSettings');
  var stageTimecode = document.getElementById('stageTimecode');
  var playBtn = document.getElementById('playBtn');
  var playLabel = playBtn.querySelector('.play-label');
  var playGlyph = playBtn.querySelector('.play-glyph');
  var shotButtons = Array.prototype.slice.call(document.querySelectorAll('#shotList .shot-btn'));
  var shotStatus = document.getElementById('shotStatus');
  var shuffleBtn = document.getElementById('shuffleBtn');
  var copyBtn = document.getElementById('copyBtn');
  var resetBtn = document.getElementById('resetBtn');
  var copyStatus = document.getElementById('copyStatus');
  var formStatus = document.getElementById('formStatus');
  var historyCount = document.getElementById('historyCount');
  var clearHistoryBtn = document.getElementById('clearHistoryBtn');
  var historyList = document.getElementById('historyList');
  var historyEmpty = document.getElementById('historyEmpty');
  var themeBtn = document.getElementById('themeBtn');
  var themeLabel = document.getElementById('themeLabel');

  var previewSettings = loadPreviewSettings();
  var styleQuota = loadStyleQuota();
  var currentShot = 0;
  var isPlaying = false;
  var isPaused = false;
  var playbackRemaining = 0;
  var playbackStartedAt = 0;
  var playTimers = [];

  function readTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY);
    } catch (err) {
      return null;
    }
  }

  function writeTheme(theme) {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (err) {}
  }

  function applyTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    themeLabel.textContent = next === 'dark' ? 'Terang' : 'Gelap';
    themeBtn.setAttribute('aria-label', next === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
    themeBtn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
    themeBtn.setAttribute('title', next === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
  }

  function initTheme() {
    var saved = readTheme();
    applyTheme(saved === 'dark' || saved === 'light' ? saved : 'light');
  }

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function loadPreviewSettings() {
    try {
      var raw = window.localStorage.getItem(PREVIEW_KEY);
      if (!raw) return Object.assign({}, DEFAULT_PREVIEW);
      var parsed = JSON.parse(raw);
      return {
        textPosition: ['atas', 'tengah', 'bawah'].indexOf(parsed.textPosition) !== -1 ? parsed.textPosition : DEFAULT_PREVIEW.textPosition,
        textSize: ['kecil', 'sedang', 'besar'].indexOf(parsed.textSize) !== -1 ? parsed.textSize : DEFAULT_PREVIEW.textSize,
        motion: ['zoom', 'geser', 'fokus'].indexOf(parsed.motion) !== -1 ? parsed.motion : DEFAULT_PREVIEW.motion
      };
    } catch (err) {
      return Object.assign({}, DEFAULT_PREVIEW);
    }
  }

  function savePreviewSettings() {
    try {
      window.localStorage.setItem(PREVIEW_KEY, JSON.stringify(previewSettings));
    } catch (err) {}
  }

  function applyPreviewSettings() {
    previewCard.setAttribute('data-text-position', previewSettings.textPosition);
    previewCard.setAttribute('data-text-size', previewSettings.textSize);
    Array.prototype.forEach.call(previewSettingsRoot.querySelectorAll('.segmented'), function (group) {
      var key = group.getAttribute('data-key');
      Array.prototype.forEach.call(group.querySelectorAll('button'), function (button) {
        var active = button.getAttribute('data-value') === previewSettings[key];
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });
  }

  function loadStyleQuota() {
    try {
      var raw = window.localStorage.getItem(QUOTA_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (value, index, list) {
        return STYLES.indexOf(value) !== -1 && list.indexOf(value) === index;
      }).slice(0, STYLE_QUOTA);
    } catch (err) {
      return [];
    }
  }

  function saveStyleQuota() {
    try {
      window.localStorage.setItem(QUOTA_KEY, JSON.stringify(styleQuota));
    } catch (err) {}
  }

  function updateStyleQuota() {
    var sisa = STYLE_QUOTA - styleQuota.length;
    styleQuotaLabel.textContent = 'Sisa kuota: ' + sisa + ' gaya';
  }

  function registerStyle(style) {
    if (STYLES.indexOf(style) === -1) return false;
    if (styleQuota.indexOf(style) !== -1) return true;
    if (styleQuota.length >= STYLE_QUOTA) return false;
    styleQuota.push(style);
    saveStyleQuota();
    updateStyleQuota();
    return true;
  }

  function formatClock(milliseconds) {
    var seconds = Math.max(0, Math.round(milliseconds / 1000));
    var minutes = Math.floor(seconds / 60);
    var rest = seconds % 60;
    return (minutes < 10 ? '0' : '') + minutes + ':' + (rest < 10 ? '0' : '') + rest;
  }

  function formatSeconds(milliseconds) {
    return Math.max(0, Math.round(milliseconds / 1000));
  }

  function formatRange(index) {
    var start = shotDurations.slice(0, index).reduce(function (a, b) { return a + b; }, 0);
    return formatSeconds(start) + '–' + formatSeconds(start + shotDurations[index]);
  }

  function updateShotLabels() {
    shotButtons.forEach(function (button, index) {
      var time = button.querySelector('.shot-time');
      if (time) time.textContent = formatRange(index);
      button.setAttribute('aria-label', 'Lompat ke shot ' + (index + 1) + ', ' + formatRange(index) + ' detik');
    });
  }

  function updateTimecode(index) {
    var elapsed = shotDurations.slice(0, index).reduce(function (a, b) { return a + b; }, 0);
    var total = shotDurations.reduce(function (a, b) { return a + b; }, 0);
    stageTimecode.textContent = formatClock(elapsed) + ' / ' + formatClock(total);
  }

  function setPlayButton() {
    playLabel.textContent = isPlaying ? 'Jeda' : 'Putar';
    playGlyph.textContent = isPlaying ? '❚❚' : '▶';
    playBtn.setAttribute('aria-label', isPlaying ? 'Jeda pratinjau' : (isPaused ? 'Lanjutkan pratinjau' : 'Putar pratinjau'));
    playBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    playBtn.classList.toggle('is-playing', isPlaying);
    playBtn.classList.toggle('is-paused', isPaused && !isPlaying);
  }

  function clearPlayTimer() {
    playTimers.forEach(function (timer) { window.clearTimeout(timer); });
    playTimers = [];
  }

  function clearMotion() {
    previewMedia.classList.remove('motion-zoom', 'motion-geser', 'motion-fokus', 'is-paused');
    previewMedia.style.removeProperty('--motion-duration');
    previewMedia.style.removeProperty('animation-play-state');
  }

  function startMotion(duration) {
    clearMotion();
    void previewMedia.offsetWidth;
    previewMedia.style.setProperty('--motion-duration', (duration / 1000) + 's');
    previewMedia.classList.add('motion-' + previewSettings.motion);
  }

  function scheduleAdvance(index, delay) {
    clearPlayTimer();
    playTimers.push(window.setTimeout(function () {
      if (!isPlaying) return;
      if (index < shotDurations.length - 1) {
        setShot(index + 1, true, true);
      } else {
        stopPlayback();
      }
    }, delay));
  }

  function setShot(index, autoAdvance, withMotion) {
    clearPlayTimer();
    currentShot = index;
    playbackRemaining = shotDurations[index];
    playbackStartedAt = Date.now();
    if (withMotion !== false) startMotion(shotDurations[index]);
    shotButtons.forEach(function (button, i) {
      var active = i === index;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    shotStatus.textContent = 'Shot ' + (index + 1) + '/4 · ' + formatRange(index) + ' detik · ' + (shotDurations[index] / 1000).toFixed(1).replace('.', ',') + ' dtk';
    updateTimecode(index);
    if (autoAdvance && isPlaying) scheduleAdvance(index, shotDurations[index]);
  }

  function stopPlayback() {
    isPlaying = false;
    isPaused = false;
    playbackRemaining = 0;
    clearPlayTimer();
    clearMotion();
    setPlayButton();
  }

  function togglePlayback() {
    if (isPlaying) {
      playbackRemaining = Math.max(0, shotDurations[currentShot] - (Date.now() - playbackStartedAt));
      isPlaying = false;
      isPaused = true;
      clearPlayTimer();
      previewMedia.classList.add('is-paused');
      setPlayButton();
      return;
    }
    isPlaying = true;
    if (isPaused) {
      isPaused = false;
      playbackStartedAt = Date.now() - (shotDurations[currentShot] - playbackRemaining);
      previewMedia.classList.remove('is-paused');
      previewMedia.style.animationPlayState = 'running';
      scheduleAdvance(currentShot, playbackRemaining || shotDurations[currentShot]);
    } else {
      setShot(0, true, true);
    }
    setPlayButton();
  }

  function selectedStyle() {
    var checked = styleInputs.filter(function (input) { return input.checked; });
    return checked.length ? checked[0].value : null;
  }

  function setImage(src) {
    if (src) {
      previewImage.src = src;
      previewImage.hidden = false;
      previewPlaceholder.hidden = true;
    } else {
      previewImage.removeAttribute('src');
      previewImage.hidden = true;
      previewPlaceholder.hidden = false;
    }
  }

  function showUploadFeedback(message, isError) {
    uploadFeedback.textContent = message;
    uploadFeedback.classList.toggle('is-error', !!isError);
  }

  function clearUploadFeedback() {
    uploadFeedback.textContent = '';
    uploadFeedback.classList.remove('is-error');
  }

  function handlePhotoFile(file) {
    if (!file) return;
    if (ALLOWED_PHOTO_TYPES.indexOf(file.type) === -1) {
      showUploadFeedback('Format belum didukung. Pakai JPG, PNG, atau WEBP ya.', true);
      return;
    }
    var reader = new FileReader();
    reader.onload = function (event) {
      setImage(event.target.result);
      Storage.saveForm(collectData());
      showUploadFeedback('Foto siap dipreview.');
    };
    reader.onerror = function () {
      showUploadFeedback('Gagal membaca foto. Coba lagi ya.', true);
    };
    reader.readAsDataURL(file);
  }

  function preventDefaults(event) {
    event.preventDefault();
    event.stopPropagation();
  }

  function parseDirections(action) {
    if (typeof Generator !== 'undefined' && Generator.parseDirections) {
      return Generator.parseDirections(action);
    }
    return String(action || '')
      .split(/\n+|;|,/)
      .map(function (text) { return text.trim(); })
      .filter(Boolean)
      .slice(0, 4);
  }

  function showDirections(directions) {
    var list = Array.isArray(directions) ? directions : [];
    directionGuide.textContent = list.length
      ? list.join(' · ')
      : 'Panduan adegan muncul di sini. Tidak ditampilkan di dalam layar 9:16.';
    directionCard.classList.toggle('is-filled', list.length > 0);
    shotButtons.forEach(function (button, index) {
      if (list[index]) button.title = list[index];
      else button.removeAttribute('title');
    });
  }

  function updatePreviewStyles() {
    var wrap = document.getElementById('previewStyles');
    wrap.innerHTML = '';
    var style = selectedStyle();
    if (!style) return;
    var span = document.createElement('span');
    span.textContent = style;
    wrap.appendChild(span);
  }

  function updatePreview() {
    document.getElementById('previewName').textContent = document.getElementById('productName').value || 'Nama produk';
    document.getElementById('previewAudience').textContent = document.getElementById('audience').value || 'Audiens';
    var price = document.getElementById('productPrice').value;
    var commission = document.getElementById('productCommission').value;
    document.getElementById('previewMeta').textContent = [price, commission].filter(Boolean).join(' • ') || 'Harga • Komisi';
    showDirections(parseDirections(document.getElementById('productAction').value));
    updatePreviewStyles();
  }

  function collectData() {
    return {
      name: document.getElementById('productName').value.trim(),
      price: document.getElementById('productPrice').value.trim(),
      commission: document.getElementById('productCommission').value.trim(),
      description: document.getElementById('productDescription').value.trim(),
      action: document.getElementById('productAction').value.trim(),
      audience: document.getElementById('audience').value.trim(),
      photo: previewImage.src || null,
      style: selectedStyle()
    };
  }

  function applyForm(data) {
    document.getElementById('productName').value = data.name || '';
    document.getElementById('productPrice').value = data.price || '';
    document.getElementById('productCommission').value = data.commission || '';
    document.getElementById('productDescription').value = data.description || '';
    document.getElementById('productAction').value = data.action || '';
    document.getElementById('audience').value = data.audience || '';
    var style = data.style || (data.styles || [])[0] || null;
    styleInputs.forEach(function (input) {
      input.checked = input.value === style;
    });
    if (style && !registerStyle(style)) {
      styleInputs.forEach(function (input) { input.checked = false; });
    }
    setImage(data.photo || null);
    updatePreview();
    if (Array.isArray(data.directions)) showDirections(data.directions);
  }

  function showResult(result) {
    document.getElementById('hookResult').textContent = result.hook || 'Hook akan muncul di sini setelah generate.';
    document.getElementById('scriptResult').textContent = result.script || 'Skrip akan muncul di sini setelah generate.';
  }

  var statusTimer = null;

  function flashStatus(message) {
    var nodes = [copyStatus, formStatus];
    nodes.forEach(function (node) { if (node) node.textContent = message; });
    if (statusTimer) window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(function () {
      nodes.forEach(function (node) { if (node) node.textContent = ''; });
      statusTimer = null;
    }, 2000);
  }

  function focusField(id) {
    var field = document.getElementById(id);
    if (field && field.focus) field.focus();
  }

  function writeHistory(list) {
    var safe = Array.isArray(list) ? list.slice(0, HISTORY_LIMIT) : [];
    try {
      window.localStorage.setItem(Storage.keys.history, JSON.stringify(safe));
    } catch (err) {}
    return safe;
  }

  function loadHistory() {
    var list = Storage.loadHistory();
    var safe = Array.isArray(list) ? list.slice(0, HISTORY_LIMIT) : [];
    if (!Array.isArray(list) || list.length !== safe.length) writeHistory(safe);
    return safe;
  }

  function clearCurrentResult() {
    try {
      window.localStorage.removeItem(Storage.keys.form);
      window.localStorage.removeItem(Storage.keys.last);
    } catch (err) {}
  }

  function historyText(item, key, fallback) {
    return item && item[key] ? String(item[key]) : fallback;
  }

  function makeHistoryNode(tag, className, text) {
    var node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  function renderHistory() {
    var items = loadHistory();
    historyList.innerHTML = '';
    historyEmpty.hidden = items.length > 0;
    historyCount.textContent = items.length + '/' + HISTORY_LIMIT;

    items.forEach(function (item, index) {
      var card = document.createElement('article');
      card.className = 'history-item';

      var top = document.createElement('div');
      top.className = 'history-item-top';
      var identity = document.createElement('div');
      identity.appendChild(makeHistoryNode('strong', 'history-title', historyText(item, 'name', 'Produk tanpa nama')));
      var context = [item.audience, item.price, item.commission].filter(Boolean).join(' · ');
      identity.appendChild(makeHistoryNode('span', 'history-meta', context || 'Tanpa konteks tambahan'));
      top.appendChild(identity);
      top.appendChild(makeHistoryNode('span', 'history-style', historyText(item, 'style', 'Chill')));
      card.appendChild(top);

      card.appendChild(makeHistoryNode('p', 'history-hook', historyText(item, 'hook', 'Hook belum tersedia.')));
      var directions = Array.isArray(item.directions) ? item.directions.join(' · ') : '';
      card.appendChild(makeHistoryNode('p', 'history-action', 'Arah video: ' + (historyText(item, 'action', directions) || 'tidak diisi')));
      card.appendChild(makeHistoryNode('pre', 'history-script', historyText(item, 'script', 'Skrip belum tersedia.')));

      var actions = document.createElement('div');
      actions.className = 'history-actions';
      ['load', 'delete'].forEach(function (action) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = action === 'delete' ? 'history-btn danger-btn' : 'history-btn';
        button.setAttribute('data-history-action', action);
        button.setAttribute('data-index', String(index));
        button.textContent = action === 'delete' ? 'Hapus' : 'Muat';
        actions.appendChild(button);
      });
      card.appendChild(actions);
      historyList.appendChild(card);
    });
  }

  function loadHistoryItem(index) {
    var item = loadHistory()[index];
    if (!item) return;
    applyForm(item);
    if (Array.isArray(item.durations) && item.durations.length === shotDurations.length) {
      shotDurations = item.durations.slice();
      updateShotLabels();
      updateTimecode(currentShot);
    }
    if (item.hook || item.script) showResult(item);
    if (Array.isArray(item.directions)) showDirections(item.directions);
    Storage.saveForm(collectData());
    flashStatus('Riwayat dimuat');
  }

  function deleteHistoryItem(index) {
    var items = loadHistory();
    if (index < 0 || index >= items.length) return;
    items.splice(index, 1);
    writeHistory(items);
    renderHistory();
    flashStatus('Riwayat dihapus');
  }

  function clearHistoryAll() {
    writeHistory([]);
    renderHistory();
    flashStatus('Riwayat dikosongkan');
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      flashStatus('Tersalin');
    } catch (err) {
      flashStatus('Gagal menyalin');
    }
    document.body.removeChild(area);
  }

  function copyText() {
    var hook = document.getElementById('hookResult').textContent;
    var script = document.getElementById('scriptResult').textContent;
    if (script.indexOf('akan muncul') !== -1) {
      flashStatus('Generate dulu ya');
      return;
    }
    var text = 'Hook:\n' + hook + '\n\nSkrip 15 Detik:\n' + script;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        flashStatus('Tersalin');
      }, function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function generateResult() {
    var data = collectData();
    if (!data.name) {
      flashStatus('Isi nama produk dulu ya.');
      focusField('productName');
      return;
    }
    if (!data.audience) {
      flashStatus('Audiensnya belum diisi, ya.');
      focusField('audience');
      return;
    }
    if (!data.photo) {
      flashStatus('Foto produknya belum diunggah.');
      focusField('productPhoto');
      return;
    }
    if (!data.style) {
      flashStatus('Pilih satu gaya bahasa dulu ya.');
      return;
    }
    if (!registerStyle(data.style)) {
      flashStatus('Kuota 3 gaya tercapai: ' + data.style + ' belum bisa dipakai.');
      return;
    }
    var generated = Generator.generate(data);
    if (Array.isArray(generated.durations) && generated.durations.length === shotDurations.length) {
      shotDurations = generated.durations.slice();
      updateShotLabels();
      updateTimecode(currentShot);
      if (isPlaying) scheduleAdvance(currentShot, playbackRemaining || shotDurations[currentShot]);
    }
    var result = Object.assign({}, data, generated, { createdAt: new Date().toISOString() });
    showResult(result);
    showDirections(generated.directions);
    Storage.saveForm(data);
    Storage.saveResult(result);
    loadHistory();
    renderHistory();
    return result;
  }

  function resetData() {
    form.reset();
    setImage(null);
    clearUploadFeedback();
    styleInputs.forEach(function (input) { input.checked = false; });
    shotDurations = SHOT_DURATIONS.slice();
    updateShotLabels();
    showResult({});
    showDirections([]);
    clearCurrentResult();
    stopPlayback();
    setShot(0, false, false);
    updatePreview();
    flashStatus('Form & hasil dihapus');
  }

  initTheme();

  themeBtn.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    writeTheme(next);
  });

  Array.prototype.forEach.call(previewSettingsRoot.querySelectorAll('.segmented'), function (group) {
    group.addEventListener('click', function (event) {
      var target = event.target;
      while (target && target !== group && !(target.getAttribute && target.getAttribute('data-value'))) {
        target = target.parentNode;
      }
      if (!target || target === group) return;
      var key = group.getAttribute('data-key');
      var value = target.getAttribute('data-value');
      if (!key || !value || previewSettings[key] === value) return;
      previewSettings[key] = value;
      applyPreviewSettings();
      savePreviewSettings();
      if (key === 'motion') setShot(currentShot, false, true);
    });
  });

  playBtn.addEventListener('click', togglePlayback);

  shotButtons.forEach(function (button, index) {
    button.addEventListener('click', function () {
      var wasPlaying = isPlaying;
      var wasPaused = isPaused;
      setShot(index, wasPlaying, true);
      if (wasPaused && !wasPlaying) previewMedia.classList.add('is-paused');
      setPlayButton();
    });
  });

  styleInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      updatePreviewStyles();
    });
  });

  photoInput.addEventListener('change', function () {
    handlePhotoFile(photoInput.files[0]);
    photoInput.value = '';
  });

  ['dragenter', 'dragover'].forEach(function (type) {
    photoDropzone.addEventListener(type, function (event) {
      preventDefaults(event);
      photoDropzone.classList.add('is-dragging');
    });
  });

  photoDropzone.addEventListener('dragleave', function (event) {
    preventDefaults(event);
    if (photoDropzone.contains(event.relatedTarget)) return;
    photoDropzone.classList.remove('is-dragging');
  });

  photoDropzone.addEventListener('drop', function (event) {
    preventDefaults(event);
    photoDropzone.classList.remove('is-dragging');
    var files = event.dataTransfer && event.dataTransfer.files;
    if (!files || !files.length) return;
    handlePhotoFile(files[0]);
  });

  photoDropzone.addEventListener('keydown', function (event) {
    if (event.target === photoInput) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      photoInput.click();
    }
  });

  window.addEventListener('dragover', function (event) { event.preventDefault(); });
  window.addEventListener('drop', function (event) { event.preventDefault(); });

  ['productName', 'audience', 'productPrice', 'productCommission', 'productAction'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', updatePreview);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    generateResult();
  });

  shuffleBtn.addEventListener('click', function () {
    var result = generateResult();
    if (result) flashStatus('Variasi diperbarui');
  });

  copyBtn.addEventListener('click', copyText);
  resetBtn.addEventListener('click', resetData);
  clearHistoryBtn.addEventListener('click', clearHistoryAll);

  historyList.addEventListener('click', function (event) {
    var target = event.target;
    while (target && target !== historyList && !(target.getAttribute && target.getAttribute('data-history-action'))) {
      target = target.parentNode;
    }
    if (!target || target === historyList) return;
    var index = parseInt(target.getAttribute('data-index'), 10);
    if (isNaN(index)) return;
    if (target.getAttribute('data-history-action') === 'delete') deleteHistoryItem(index);
    else loadHistoryItem(index);
  });

  window.addEventListener('DOMContentLoaded', function () {
    applyPreviewSettings();
    updateStyleQuota();
    updateShotLabels();
    setPlayButton();
    setShot(0, false, false);
    var saved = Storage.loadLast() || Storage.loadForm();
    if (saved) {
      applyForm(saved);
      if (Array.isArray(saved.durations) && saved.durations.length === shotDurations.length) {
        shotDurations = saved.durations.slice();
        updateShotLabels();
        updateTimecode(currentShot);
      }
      if (saved.hook || saved.script) showResult(saved);
    } else {
      updatePreview();
    }
    renderHistory();
  });
})();
