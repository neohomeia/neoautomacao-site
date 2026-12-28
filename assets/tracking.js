/* NeoHome analytics: GTM is loaded only after an explicit analytics choice. */
(() => {
  'use strict';

  const containerId = 'GTM-NW8PWQ5Z';
  const storageKey = 'neohome-analytics-consent-v1';
  const denied = {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  };
  const dataLayer = window.dataLayer = window.dataLayer || [];

  // These are consent commands only. GA4 configuration and events live in GTM.
  function consentCommand(action, settings) {
    dataLayer.push((function () { return arguments; })('consent', action, settings));
  }

  consentCommand('default', denied);

  function savedChoice() {
    try {
      return localStorage.getItem(storageKey);
    } catch (_) {
      return null;
    }
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(storageKey, choice);
    } catch (_) {
      // Without storage, ask again on the next visit.
    }
  }

  let choice = savedChoice();
  let gtmLoaded = false;

  function loadGtm() {
    if (gtmLoaded) return;
    gtmLoaded = true;
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + containerId;
    document.head.appendChild(script);
  }

  if (choice === 'granted') {
    consentCommand('update', { ...denied, analytics_storage: 'granted' });
    loadGtm();
  }

  function contactClick(method) {
    if (choice !== 'granted') return;
    // Do not send the number, WhatsApp message, form values or link URL.
    dataLayer.push({ event: 'neo_contact_click', contact_method: method });
  }

  function clearAnalyticsCookies() {
    if (!document.cookie) return;
    for (const entry of document.cookie.split(';')) {
      const name = entry.split('=')[0].trim();
      if (!/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name)) continue;
      const expired = name + '=; Max-Age=0; path=/';
      document.cookie = expired;
      document.cookie = expired + '; domain=' + location.hostname;
    }
  }

  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    const link = target && target.closest('a[href]');
    if (link) {
      try {
        const url = new URL(link.href, location.href);
        if (url.protocol === 'tel:') {
          contactClick('phone');
        } else if (['wa.me', 'api.whatsapp.com', 'web.whatsapp.com', 'whatsapp.com', 'www.whatsapp.com'].includes(url.hostname)) {
          contactClick('whatsapp');
        }
      } catch (_) {
        // Ignore malformed links.
      }
      return;
    }

    // HomeIA opens this WhatsApp contact with window.open instead of an <a>.
    if (target && target.closest('#quoteWhatsapp') && document.querySelector('#quoteDetails')?.value.trim()) {
      contactClick('whatsapp');
    }
  }, true);

  function showPreferences() {
    if (document.querySelector('#neo-analytics-choice')) return;
    const panel = document.createElement('div');
    panel.id = 'neo-analytics-choice';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Preferências de privacidade');
    panel.innerHTML = '<p>Podemos usar o Google Analytics para medir visitas e cliques de contato? Nenhum dado do formulário ou mensagem do WhatsApp será enviado por este rastreamento.</p><div><button type="button" data-choice="denied">Recusar</button><button type="button" data-choice="granted">Aceitar análise</button></div>';
    panel.addEventListener('click', event => {
      const button = event.target.closest('button[data-choice]');
      if (!button) return;
      const nextChoice = button.dataset.choice;
      const wasGranted = choice === 'granted';
      choice = nextChoice;
      saveChoice(choice);
      panel.remove();
      if (nextChoice === 'granted') {
        consentCommand('update', { ...denied, analytics_storage: 'granted' });
        loadGtm();
      } else if (wasGranted) {
        consentCommand('update', denied);
        clearAnalyticsCookies();
        // A reload unloads any Google script already present on this page.
        location.reload();
      }
    });
    document.body.appendChild(panel);
  }

  function addPreferencesControl() {
    const style = document.createElement('style');
    style.textContent = '#neo-analytics-choice{position:fixed;z-index:2147483647;left:16px;right:16px;bottom:16px;max-width:640px;margin:auto;padding:16px 18px;background:#fff;color:#142b3d;border:1px solid #d5dfe3;border-radius:8px;box-shadow:0 12px 36px #0004;font:14px/1.45 Arial,sans-serif}#neo-analytics-choice p{margin:0 0 12px}#neo-analytics-choice>div{display:flex;gap:10px;flex-wrap:wrap}#neo-analytics-choice button{padding:8px 12px;border:1px solid #167d8d;border-radius:4px;background:#fff;color:#135668;font:inherit;cursor:pointer}#neo-analytics-choice button[data-choice="granted"]{background:#167d8d;color:#fff}#neo-analytics-choice button:focus-visible,#neo-analytics-manage:focus-visible{outline:2px solid #167d8d;outline-offset:2px}#neo-analytics-manage{display:inline-block;margin:0 0 0 12px;padding:0;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer}';
    document.head.appendChild(style);
    function attachManageButton() {
      if (document.querySelector('#neo-analytics-manage')) return true;
      const footer = document.querySelector('footer');
      if (!footer) return false;
      const manage = document.createElement('button');
      manage.id = 'neo-analytics-manage';
      manage.type = 'button';
      manage.textContent = 'Preferências de privacidade';
      manage.addEventListener('click', showPreferences);
      footer.appendChild(manage);
      return true;
    }
    if (!attachManageButton()) {
      // The React home page renders its footer after DOMContentLoaded.
      const observer = new MutationObserver(() => {
        if (attachManageButton()) observer.disconnect();
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
    if (choice !== 'granted' && choice !== 'denied') showPreferences();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addPreferencesControl, { once: true });
  } else {
    addPreferencesControl();
  }
})();
