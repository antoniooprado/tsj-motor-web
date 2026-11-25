/* Formularios de TSJ Motor.
   Por defecto, al enviar se abre WhatsApp con el mensaje redactado (no necesita servidor).
   Para recibirlos por email, añade al <form> el atributo data-endpoint con la URL de
   Formspree, Web3Forms o similar: data-endpoint="https://formspree.io/f/XXXXXXX" */
(function () {
  'use strict';
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function fieldOf(el) { return el.closest('.field'); }
  function setError(el, on) { var f = fieldOf(el); if (!f) return; f.classList.toggle('is-error', on); var input = f.querySelector('.input, input'); if (input) input.setAttribute('aria-invalid', String(on)); }

  function validate(form) {
    var bad = [];
    $$('[required]', form).forEach(function (el) {
      var ok;
      if (el.type === 'checkbox') ok = el.checked;
      else if (el.type === 'radio') ok = !!form.querySelector('input[name="' + el.name + '"]:checked');
      else if (el.type === 'tel') ok = el.value.replace(/\D/g, '').length >= 9;
      else ok = el.value.trim() !== '' && el.checkValidity();
      setError(el, !ok);
      if (!ok && bad.indexOf(fieldOf(el)) === -1) bad.push(fieldOf(el));
    });
    return bad;
  }

  function message(form) {
    var lines = [form.dataset.title || 'Hola, os escribo desde la web.'];
    $$('[data-label]', form).forEach(function (el) {
      var v;
      if (el.type === 'radio') { if (!el.checked) return; v = el.value; }
      else if (el.type === 'checkbox' || el.type === 'file') return;
      else v = el.value.trim();
      if (v) lines.push(el.dataset.label + ': ' + v);
    });
    var files = form.querySelector('input[type="file"]');
    if (files && files.files.length) lines.push('(Os envío las fotos a continuación en este chat.)');
    return lines.join('\n');
  }

  $$('form[data-form]').forEach(function (form) {
    form.setAttribute('novalidate', '');
    form.addEventListener('input', function (e) { if (fieldOf(e.target) && fieldOf(e.target).classList.contains('is-error')) setError(e.target, false); });
    form.addEventListener('change', function (e) { if (e.target.type === 'radio' || e.target.type === 'checkbox') setError(e.target, false); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validate(form);
      var summary = form.querySelector('.form__summary');
      if (bad.length) {
        if (summary) { summary.textContent = bad.length === 1 ? 'Revisa el campo marcado.' : 'Revisa los ' + bad.length + ' campos marcados.'; summary.hidden = false; }
        var first = bad[0].querySelector('input, textarea, select'); if (first) first.focus();
        return;
      }
      if (summary) summary.hidden = true;
      var btn = form.querySelector('[type="submit"]');
      var text = message(form);
      var done = function () { form.classList.add('is-sent'); var ok = form.querySelector('.form__ok'); if (ok) { ok.setAttribute('tabindex', '-1'); ok.focus(); } };

      if (form.dataset.endpoint) {
        btn.disabled = true; var label = btn.querySelector('span'); var prev = label.textContent; label.textContent = 'Enviando…';
        fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error(); done(); })
          .catch(function () { btn.disabled = false; label.textContent = prev; if (summary) { summary.textContent = 'No se ha podido enviar. Inténtalo de nuevo o escríbenos por WhatsApp al 666 68 50 39.'; summary.hidden = false; } });
      } else {
        var url = window.TSJ.wa(text);
        var a = form.querySelector('.form__ok a[data-wa]'); if (a) a.href = url;
        window.open(url, '_blank', 'noopener');
        done();
      }
    });
  });

  // Zona para soltar archivos
  $$('.drop').forEach(function (drop) {
    var input = drop.querySelector('input[type="file"]'), out = drop.querySelector('.drop__files');
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove('is-over'); }); });
    input.addEventListener('change', function () {
      var n = input.files.length;
      out.textContent = n ? (n === 1 ? input.files[0].name : n + ' archivos seleccionados') : '';
    });
  });

  // Fecha mínima: hoy
  $$('input[type="date"]').forEach(function (d) { d.min = new Date().toISOString().slice(0, 10); });
})();
