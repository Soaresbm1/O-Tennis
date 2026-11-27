// O'Tennis - Restaurant Buvette chez Kryste
// Menu mobile, contacts et animations au défilement

document.addEventListener('DOMContentLoaded', function () {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');

  if (toggle && nav) {
    function closeNavigation() {
      nav.classList.remove('ouvert');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Ouvrir le menu de navigation');
    }

    toggle.addEventListener('click', function (event) {
      const ouvert = nav.classList.toggle('ouvert');
      toggle.setAttribute('aria-expanded', ouvert);
      toggle.setAttribute('aria-label', ouvert ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation');
      // L’ouverture au clavier place le focus sur le premier lien.
      if (ouvert && event.detail === 0) nav.querySelector('a')?.focus();
    });

    nav.querySelectorAll('a').forEach(function (lien) {
      lien.addEventListener('click', closeNavigation);
    });

    toggle.closest('.site-header').addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !nav.classList.contains('ouvert')) return;
      closeNavigation();
      toggle.focus();
    });
  }

  const anneeEl = document.getElementById('annee-courante');
  if (anneeEl) {
    anneeEl.textContent = new Date().getFullYear();
  }

  const photoTerrasse = document.getElementById('photo-terrasse');
  if (photoTerrasse) {
    photoTerrasse.addEventListener('error', function () {
      this.removeAttribute('src');
      this.alt = 'Photo du lieu à venir';
      this.classList.add('photo-manquante');
    }, { once: true });
  }

  // Assemble l’adresse e-mail à partir des deux parties stockées dans le HTML.
  document.querySelectorAll('[data-email-user]').forEach(function (el) {
    const adresse = el.getAttribute('data-email-user') + '@' + el.getAttribute('data-email-domaine');
    el.href = 'mailto:' + adresse;
    el.textContent = adresse;
  });

  // Le contenu reste visible sans animation ou sans IntersectionObserver.
  if (!window.IntersectionObserver || !window.matchMedia) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealed = new WeakSet();
  let scrollObserver;
  const scrollTargets = [
    '.presentation-texte', '.presentation-image',
    'section:not(#presentation) .section-soustitre',
    'section:not(#presentation) .section-titre',
    '#menu > .container > p:not(.section-soustitre)',
    '#menu > .container > div:not(.categorie-menu)',
    '.menu-nav', '.categorie-menu', '.contact-grille > div', '.footer-col'
  ].join(', ');

  function prepareScrollAnimations() {
    if (scrollObserver) scrollObserver.disconnect();
    if (reducedMotion.matches) return;
    scrollObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        revealed.add(entry.target);
        // Un élément qui contient le focus reste stable pendant la navigation au clavier.
        if (!entry.target.contains(document.activeElement)) {
          entry.target.classList.add('scroll-reveal');
        }
        scrollObserver.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -32px 0px' });
    document.querySelectorAll(scrollTargets).forEach(function (element) {
      if (!revealed.has(element)) scrollObserver.observe(element);
    });
  }

  document.addEventListener('animationend', function (event) {
    if (event.animationName === 'scroll-reveal') event.target.classList.remove('scroll-reveal');
  });
  // Après le chargement depuis le CMS, observer les nouveaux blocs de la carte.
  document.addEventListener('otennis:content-ready', prepareScrollAnimations);
  reducedMotion.addEventListener('change', function () {
    document.querySelectorAll('.scroll-reveal').forEach(function (element) {
      element.classList.remove('scroll-reveal');
    });
    prepareScrollAnimations();
  });
  prepareScrollAnimations();
});
