// ===== Tibyan — shared behaviors =====

document.addEventListener('DOMContentLoaded', () => {

  /* Reveal on scroll */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* Mobile nav toggle */
  const toggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  /* Dropdown works on tap for mobile/touch */
  document.querySelectorAll('.has-dropdown > .top-link').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 900) {
        e.preventDefault();
        link.parentElement.classList.toggle('open');
      }
    });
  });

  /* FAQ accordion */
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(el => {
        el.classList.remove('open');
        el.querySelector('.faq-a').style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* Forms -> real sending via Web3Forms */
  const W3KEY = 'f84b0936-8d97-47f4-b1bb-786b8942872a';
  document.querySelectorAll('form[data-preview-form]').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {};
      const add = (k, v) => { if (!v) return; data[k] = data[k] ? data[k] + '، ' + v : v; };
      const blocks = [...form.querySelectorAll('.child-block')];
      [...form.elements].forEach(el => {
        if (!el.tagName || el.tagName === 'BUTTON' || el.type === 'submit') return;
        if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
        const field = el.closest('.field');
        const lbl = field && field.querySelector(':scope > label');
        let key = (el.type === 'hidden' && el.name) ? el.name : (lbl ? lbl.childNodes[0].textContent.trim() : (el.name || 'حقل'));
        const b = el.closest('.child-block');
        if (b) key = 'الابن/الابنة ' + (blocks.indexOf(b) + 1) + ' — ' + key;
        let val = el.value;
        if (el.type === 'radio' || el.type === 'checkbox') {
          const opt = el.closest('label');
          if (!el.hasAttribute('value') && opt) val = opt.textContent.trim();
        }
        add(key, (val || '').trim());
      });
      if (!data.access_key) data.access_key = W3KEY;
      if (!data.subject) data.subject = form.dataset.subject || ('رسالة جديدة | موقع تبيان');
      if (!data.from_name) data.from_name = 'موقع تبيان';
      const btn = form.querySelector('[type="submit"]');
      const oldTxt = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'جارٍ الإرسال...'; }
      try {
        const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) });
        const out = await res.json();
        if (!out.success) throw new Error(out.message || 'failed');
        const card = form.closest('.form-card');
        const success = document.querySelector(form.dataset.successTarget);
        if (card) card.style.display = 'none';
        if (success) success.style.display = 'block';
        window.scrollTo({ top: success ? success.offsetTop - 100 : 0, behavior: 'smooth' });
      } catch (err) {
        if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
        let m = form.querySelector('.form-error');
        if (!m) { m = document.createElement('p'); m.className = 'form-error'; m.style.cssText = 'color:#b3261e;text-align:center;margin-top:12px;font-weight:600'; btn ? btn.after(m) : form.append(m); }
        m.textContent = 'تعذّر الإرسال، تأكّد من اتصالك بالإنترنت وحاول مرة أخرى، أو راسلنا على واتساب ‎+972 59-719-8376';
      }
    });
  });

  /* Dynamic "add another child" for parent registration form */
  const addChildBtn = document.getElementById('add-child-btn');
  const childrenWrap = document.getElementById('children-wrap');
  if (addChildBtn && childrenWrap) {
    let childCount = childrenWrap.querySelectorAll('.child-block').length;
    addChildBtn.addEventListener('click', () => {
      childCount++;
      const template = childrenWrap.querySelector('.child-block');
      const clone = template.cloneNode(true);
      clone.querySelector('.child-title span').textContent = 'الابن/الابنة رقم ' + childCount;
      clone.querySelectorAll('input, select').forEach(el => { el.value = ''; });
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-child';
      removeBtn.textContent = 'إزالة';
      removeBtn.addEventListener('click', () => clone.remove());
      const titleRow = clone.querySelector('.child-title');
      const existingRemove = titleRow.querySelector('.remove-child');
      if (existingRemove) existingRemove.remove();
      titleRow.appendChild(removeBtn);
      childrenWrap.appendChild(clone);
    });
  }

});
