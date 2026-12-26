/* ============================================================
   EBAD Bookkeeping & Tax — script.js
   ============================================================ */

const PROMO_STORAGE_KEY = 'ebad_promo_2027_seen';
const PROMO_EXPIRES_ON  = new Date('2027-02-01T00:00:00+11:00');
const PROMO_DELAY_MS    = 5000;

/* ---------- 1. THEME TOGGLE ---------- */
function toggleTheme() {
  const html = document.documentElement;
  const btn = document.getElementById('theme-toggle');
  const isDark = html.getAttribute('data-theme') === 'dark';

  if (isDark) {
    html.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
    if (btn) btn.textContent = '🌙 Dark';
  } else {
    html.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    if (btn) btn.textContent = '☀️ Light';
  }
}

(function applySavedTheme() {
  if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  window.addEventListener('DOMContentLoaded', function () {
    const btn = document.getElementById('theme-toggle');
    if (btn && localStorage.getItem('theme') === 'dark') {
      btn.textContent = '☀️ Light';
    }
  });
})();

/* ---------- 2. PROMO & LEAD MODALS ---------- */
function resetLeadStatus() {
  const statusEl = document.getElementById('formStatus');
  if (!statusEl) return;
  statusEl.textContent = '';
  statusEl.style.display = 'none';
}

function openPromoModal() {
  const promo = document.getElementById('promoModal');
  const lead  = document.getElementById('leadModal');
  if (!promo) return;
  if (new Date() >= PROMO_EXPIRES_ON) return;
  if (lead && lead.classList.contains('active')) return;
  if (sessionStorage.getItem(PROMO_STORAGE_KEY)) return;

  promo.classList.add('active');
  promo.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closePromoModal() {
  const promo = document.getElementById('promoModal');
  if (!promo) return;
  sessionStorage.setItem(PROMO_STORAGE_KEY, '1');
  promo.classList.remove('active');
  promo.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function claimPromoOffer() {
  const promo = document.getElementById('promoModal');
  if (promo) {
    sessionStorage.setItem(PROMO_STORAGE_KEY, '1');
    promo.classList.remove('active');
    promo.setAttribute('aria-hidden', 'true');
  }
  openLeadModal();
}

function openLeadModal() {
  const modal = document.getElementById('leadModal');
  if (!modal) return;
  resetLeadStatus();
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  const firstInput = document.getElementById('leadName');
  if (firstInput) setTimeout(function () { firstInput.focus(); }, 100);
}

function closeLeadModal() {
  const modal = document.getElementById('leadModal');
  if (!modal) return;
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  resetLeadStatus();
}

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    closeLeadModal();
    closePromoModal();
  }
});

window.addEventListener('DOMContentLoaded', function () {
  setTimeout(openPromoModal, PROMO_DELAY_MS);
});

/* ---------- 3. CALENDLY & ATO DEADLINE BANNER ---------- */
function openCalendlyBooking(event) {
  if (event) event.preventDefault();
  const bookingUrl = 'https://calendly.com/elitebusinessad';

  if (window.Calendly && typeof window.Calendly.initPopupWidget === 'function') {
    window.Calendly.initPopupWidget({ url: bookingUrl });
    return;
  }

  window.open(bookingUrl, '_blank', 'noopener,noreferrer');
}

function updateATOBanner() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadlines = [
    { name: 'Q1 BAS Lodgment & Payment (Electronic/Agent)', date: new Date('2026-11-25') },
    { name: 'Q2 Super Guarantee Contributions Due', date: new Date('2027-01-28') },
    { name: 'Q2 BAS Lodgment & Payment Due', date: new Date('2027-02-28') },
    { name: 'Q3 BAS Lodgment & Payment Due', date: new Date('2027-04-28') },
    { name: 'Tax Agent Individual & Company Tax Return Cutoff', date: new Date('2027-05-15') },
    { name: 'End of Financial Year (2026–27) Tax Planning', date: new Date('2027-06-30') }
  ];

  const upcoming = deadlines
    .map(function (d) {
      return {
        name: d.name,
        date: d.date,
        diffDays: Math.ceil((d.date - today) / (1000 * 60 * 60 * 24))
      };
    })
    .filter(function (d) { return d.diffDays >= 0; })
    .sort(function (a, b) { return a.diffDays - b.diffDays; });

  const bannerText = document.getElementById('ato-banner-text');
  if (!bannerText) return;

  if (upcoming.length > 0) {
    const next = upcoming[0];
    const dayStr = next.diffDays === 0
      ? 'today!'
      : 'in ' + next.diffDays + ' day' + (next.diffDays === 1 ? '' : 's');
    const dateFormatted = next.date.toLocaleDateString('en-AU', {
      day: 'numeric', month: 'short', year: 'numeric'
    });

    bannerText.innerHTML =
      '<strong>ATO Deadline Alert:</strong> ' +
      next.name +
      ' is due <strong>' + dayStr + '</strong> (' + dateFormatted + '). ' +
      '<a href="https://calendly.com/elitebusinessad" onclick="openCalendlyBooking(event);">Book your lodgment now</a>';
  } else {
    bannerText.innerHTML =
      'Need help with your Australian tax return or BAS? ' +
      '<a href="https://calendly.com/elitebusinessad" onclick="openCalendlyBooking(event);">Book an appointment today</a>';
  }
}
updateATOBanner();

/* ---------- 4. TAX REFUND ESTIMATOR ---------- */
function calculateAustralianTax() {
  const year     = document.getElementById('taxYear').value;
  const gross    = Math.max(0, parseFloat(document.getElementById('grossIncome').value) || 0);
  const deductions = Math.max(0, parseFloat(document.getElementById('deductions').value) || 0);
  const withheld = Math.max(0, parseFloat(document.getElementById('taxWithheld').value) || 0);

  const taxableIncome = Math.max(0, gross - deductions);

  const rate2    = (year === '2026-27') ? 0.15 : 0.16;
  const maxTax2  = (45000 - 18200) * rate2;

  let baseTax = 0;
  if (taxableIncome > 190000) {
    baseTax = maxTax2
      + (135000 - 45000) * 0.30
      + (190000 - 135000) * 0.37
      + (taxableIncome - 190000) * 0.45;
  } else if (taxableIncome > 135000) {
    baseTax = maxTax2
      + (135000 - 45000) * 0.30
      + (taxableIncome - 135000) * 0.37;
  } else if (taxableIncome > 45000) {
    baseTax = maxTax2 + (taxableIncome - 45000) * 0.30;
  } else if (taxableIncome > 18200) {
    baseTax = (taxableIncome - 18200) * rate2;
  }

  let lito = 0;
  if (taxableIncome <= 37500)       lito = 700;
  else if (taxableIncome <= 45000)  lito = 700 - (taxableIncome - 37500) * 0.05;
  else if (taxableIncome < 66667)   lito = 325 - (taxableIncome - 45000) * 0.015;

  const netIncomeTax = Math.max(0, baseTax - Math.max(0, lito));

  let medicareLevy = 0;
  if (taxableIncome > 35013)      medicareLevy = taxableIncome * 0.02;
  else if (taxableIncome > 28011) medicareLevy = (taxableIncome - 28011) * 0.10;

  const totalTax = netIncomeTax + medicareLevy;
  const diff     = withheld - totalTax;
  const fmt      = function (n) { return '$' + Math.round(n).toLocaleString('en-AU'); };

  document.getElementById('resTaxable').textContent   = fmt(taxableIncome);
  document.getElementById('resIncomeTax').textContent = fmt(netIncomeTax);
  document.getElementById('resMedicare').textContent  = fmt(medicareLevy);
  document.getElementById('resTotalTax').textContent  = fmt(totalTax);
  document.getElementById('resWithheld').textContent  = fmt(withheld);

  const headline = document.getElementById('resultHeadline');
  if (diff >= 0) {
    headline.style.color = '#1e3a5f';
    headline.textContent = 'Estimated Refund: ' + fmt(diff);
  } else {
    headline.style.color = '#b91c1c';
    headline.textContent = 'Estimated Tax Payable: ' + fmt(Math.abs(diff));
  }

  document.getElementById('taxResultBox').style.display = 'block';
}

/* ---------- 5. LEAD FORM SUBMISSION (WEB3FORMS) ---------- */
async function handleLeadSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const statusEl = document.getElementById('formStatus');
  const submitBtn = form.querySelector('button[type="submit"]');

  const name    = document.getElementById('leadName').value.trim();
  const phone   = document.getElementById('leadPhone').value.trim();
  const service = document.getElementById('leadService').value;
  const time    = document.getElementById('leadTime').value;

  const accessKeyInput = form.querySelector('input[name="access_key"]');
  const botcheckInput  = form.querySelector('input[name="botcheck"]');

  if (botcheckInput && botcheckInput.checked) {
    return;
  }

  const accessKey = accessKeyInput ? accessKeyInput.value.trim() : '';
  if (!accessKey) {
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.textContent = 'Form configuration error: missing access key.';
    }
    return;
  }

  if (submitBtn) submitBtn.disabled = true;
  if (statusEl) {
    statusEl.style.display = 'block';
    statusEl.textContent = 'Sending your request...';
  }

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: 'New Books Review Request - EBAD (ebad.com.au)',
        from_name: 'EBAD Website Lead Modal',
        name: name,
        phone: phone,
        service: service,
        preferred_time: time,
        source: 'ebad.com.au'
      })
    });

    const json = await res.json();

    if (res.ok && json.success) {
      form.reset();
      if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.textContent =
          'Thanks, ' + name + '! We’ve received your request for ' + service +
          ' and will text ' + phone + ' within one business day to confirm your free review.';
      }
    } else {
      throw new Error(json.message || 'Submission failed');
    }
  } catch (err) {
    console.error('Web3Forms error:', err);
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.textContent =
        'Could not send right now. Please try again or book via Calendly.';
    }
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

window.sendToWeb3Forms = handleLeadSubmit;
