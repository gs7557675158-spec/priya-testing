(function () {
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });

  /* Enquiry form: validates, then emails the details to events@redknot.co.in */
  var f = document.getElementById('enq');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    f.querySelectorAll('[required]').forEach(function (i) {
      var bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value));
      i.classList.toggle('err', bad); if (bad) ok = false;
    });
    var thanks = f.querySelector('.thanks'), fail = f.querySelector('.form-error');
    thanks.hidden = true; if (fail) fail.hidden = true;
    if (!ok) return;
    if (f.querySelector('[name="_honey"]').value) { thanks.hidden = false; f.reset(); return; } /* spam bot */
    /* Fallback: if the mail service is unreachable, offer a ready-filled email so no enquiry is lost */
    function showFail(d) {
      if (!fail) return;
      var body = 'Name: ' + d.name + '\nEmail: ' + d.email + '\nPhone: ' + d.phone + '\nWedding date: ' + d.wedding_date + '\nLocation: ' + d.location + '\n\n' + d.message;
      var a = fail.querySelector('a');
      if (a) a.href = 'mailto:events@redknot.co.in?subject=' + encodeURIComponent('Wedding enquiry – ' + d.name) + '&body=' + encodeURIComponent(body);
      fail.hidden = false;
    }
    var btn = f.querySelector('button[type="submit"]'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'SENDING…';
    var data = {
      name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(),
      wedding_date: f.date.value.trim(), location: f.location.value.trim(), message: f.message.value.trim(),
            access_key: 'c6015407-563a-4033-8137-932b35355d75', subject: 'New wedding enquiry – ' + f.name.value.trim() + ' (Luxury Weddings by RedKnot website)',
      from_name: 'RedKnot Website', replyto: f.email.value.trim()
    };
    var fd = new FormData(); Object.keys(data).forEach(function (k) { fd.append(k, data[k]); });
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: fd /* FormData = simple request, no CORS preflight */
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && res.j.success === true) { thanks.hidden = false; f.reset(); }
        else showFail(data);
      })
      .catch(function () { showFail(data); })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });

  document.querySelectorAll('.faq').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) document.querySelectorAll('.faq').forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* About page ornaments: start the gold line-art animation when a section scrolls into view */
  (function () {
    var secs = document.querySelectorAll('.story, .drives');
    if (!secs.length) return;
    document.documentElement.classList.add('orn-js');
    if (!('IntersectionObserver' in window)) { secs.forEach(function (s) { s.classList.add('orn-on'); }); return; }
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('orn-on'); o.unobserve(e.target); } });
    }, { threshold: 0.2 });
    secs.forEach(function (s) { o.observe(s); });
  })();
})();
