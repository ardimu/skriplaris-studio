window.Storage = (function () {
  var KEYS = {
    form: 'skriplaris_form',
    last: 'skriplaris_last',
    history: 'skriplaris_history'
  };

  function read(key) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (err) {
      return null;
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (err) {}
  }

  return {
    keys: KEYS,
    saveForm: function (data) {
      return write(KEYS.form, data);
    },
    loadForm: function () {
      return read(KEYS.form);
    },
    saveResult: function (result) {
      var history = read(KEYS.history);
      if (!Array.isArray(history)) history = [];
      history.unshift(result);
      write(KEYS.history, history.slice(0, 20));
      return write(KEYS.last, result);
    },
    loadLast: function () {
      return read(KEYS.last);
    },
    loadHistory: function () {
      var history = read(KEYS.history);
      return Array.isArray(history) ? history : [];
    },
    clearAll: function () {
      remove(KEYS.form);
      remove(KEYS.last);
      remove(KEYS.history);
    }
  };
})();
