(function () {
  var form = document.getElementById('scriptForm');
  var styleInputs = Array.prototype.slice.call(document.querySelectorAll('#styleChips input[type="checkbox"]'));
  var photoInput = document.getElementById('productPhoto');
  var previewImage = document.getElementById('previewImage');
  var previewPlaceholder = document.getElementById('previewPlaceholder');
  var copyBtn = document.getElementById('copyBtn');
  var resetBtn = document.getElementById('resetBtn');
  var copyStatus = document.getElementById('copyStatus');
  var MAX_STYLES = 3;

  function selectedStyles() {
    return styleInputs.filter(function (input) { return input.checked; }).map(function (input) { return input.value; });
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

  function updatePreviewStyles() {
    var wrap = document.getElementById('previewStyles');
    wrap.innerHTML = '';
    selectedStyles().forEach(function (value) {
      var span = document.createElement('span');
      span.textContent = value;
      wrap.appendChild(span);
    });
  }

  function updatePreview() {
    document.getElementById('previewName').textContent = document.getElementById('productName').value || 'Nama produk';
    document.getElementById('previewAudience').textContent = document.getElementById('audience').value || 'Audiens';
    var price = document.getElementById('productPrice').value;
    var commission = document.getElementById('productCommission').value;
    document.getElementById('previewMeta').textContent = [price, commission].filter(Boolean).join(' • ') || 'Harga • Komisi';
    document.getElementById('previewAction').textContent = document.getElementById('productAction').value || 'Saran aksi';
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
      styles: selectedStyles()
    };
  }

  function applyForm(data) {
    document.getElementById('productName').value = data.name || '';
    document.getElementById('productPrice').value = data.price || '';
    document.getElementById('productCommission').value = data.commission || '';
    document.getElementById('productDescription').value = data.description || '';
    document.getElementById('productAction').value = data.action || '';
    document.getElementById('audience').value = data.audience || '';
    styleInputs.forEach(function (input) {
      input.checked = (data.styles || []).indexOf(input.value) !== -1;
    });
    setImage(data.photo || null);
    updatePreview();
  }

  function showResult(result) {
    document.getElementById('hookResult').textContent = result.hook || 'Hook akan muncul di sini setelah generate.';
    document.getElementById('scriptResult').textContent = result.script || 'Skrip akan muncul di sini setelah generate.';
  }

  function flashStatus(message) {
    copyStatus.textContent = message;
    window.setTimeout(function () { copyStatus.textContent = ''; }, 2000);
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

  function resetData() {
    form.reset();
    setImage(null);
    styleInputs.forEach(function (input) { input.checked = false; });
    showResult({});
    Storage.clearAll();
    updatePreview();
    flashStatus('Data dihapus');
  }

  styleInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      if (selectedStyles().length > MAX_STYLES) {
        input.checked = false;
        flashStatus('Maksimal 3 gaya');
        return;
      }
      updatePreviewStyles();
    });
  });

  photoInput.addEventListener('change', function () {
    var file = photoInput.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (event) { setImage(event.target.result); };
    reader.readAsDataURL(file);
  });

  ['productName', 'audience', 'productPrice', 'productCommission', 'productAction'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', updatePreview);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var data = collectData();
    if (!data.name || !data.audience) return;
    var generated = Generator.generate(data);
    var result = Object.assign({}, data, generated, { createdAt: new Date().toISOString() });
    showResult(result);
    Storage.saveForm(data);
    Storage.saveResult(result);
  });

  copyBtn.addEventListener('click', copyText);
  resetBtn.addEventListener('click', resetData);

  window.addEventListener('DOMContentLoaded', function () {
    var saved = Storage.loadLast() || Storage.loadForm();
    if (saved) {
      applyForm(saved);
      if (saved.hook || saved.script) showResult(saved);
    } else {
      updatePreview();
    }
  });
})();
