/* ==========================================================================
   MK Engineers — admin interactions
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------- sidebar -------------------------------- */

  const sidebar = document.querySelector('[data-admin-sidebar]');
  const menuToggle = document.querySelector('[data-admin-menu]');
  const scrim = document.querySelector('[data-admin-scrim]');

  function setMenu(open) {
    document.body.classList.toggle('admin-menu-open', open);
    if (sidebar) sidebar.classList.toggle('is-open', open);
    if (menuToggle) menuToggle.setAttribute('aria-expanded', String(open));
  }

  if (menuToggle) {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.addEventListener('click', () => {
      setMenu(!document.body.classList.contains('admin-menu-open'));
    });
  }
  if (scrim) scrim.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.classList.contains('admin-menu-open')) {
      setMenu(false);
    }
  });
  if (sidebar) {
    sidebar.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
  }

  /* ---------------------------- confirm actions --------------------------- */

  document.querySelectorAll('form[data-confirm]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      const message = form.getAttribute('data-confirm') || 'Are you sure?';
      if (!window.confirm(message)) event.preventDefault();
    });
  });

  /* -------------------------------- dialogs ------------------------------- */

  document.querySelectorAll('[data-open-dialog]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const dialog = document.getElementById(trigger.getAttribute('data-open-dialog'));
      if (!dialog) return;
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
  });

  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.querySelectorAll('[data-close-dialog]').forEach((button) => {
      button.addEventListener('click', () => dialog.close());
    });
    dialog.addEventListener('click', (event) => {
      const rect = dialog.getBoundingClientRect();
      const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;
      if (outside) dialog.close();
    });
  });

  /* ------------------------------ slug fields ----------------------------- */

  document.querySelectorAll('[data-slug-source]').forEach((source) => {
    const form = source.closest('form');
    const target = form ? form.querySelector('[data-slug-target]') : null;
    if (!target) return;

    let touched = Boolean(target.value.trim());
    target.addEventListener('input', () => {
      touched = target.value.trim() !== '';
    });

    const slugify = (value) =>
      value
        .toString()
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 90);

    source.addEventListener('input', () => {
      if (touched) return;
      target.value = slugify(source.value);
    });

    source.addEventListener('blur', () => {
      if (!target.value.trim()) target.value = slugify(source.value);
    });
  });

  /* ----------------------------- image previews --------------------------- */

  document.querySelectorAll('[data-image-input]').forEach((input) => {
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      if (!file || !file.type.startsWith('image/')) return;

      const scope =
        input.closest('.admin-image-field') ||
        input.closest('.admin-form-body') ||
        input.closest('.admin-card') ||
        document;
      const preview = scope.querySelector('[data-image-preview]');
      const upload = input.closest('.admin-upload');

      if (upload) {
        upload.classList.add('has-file');
        let chosen = upload.querySelector('.admin-upload-chosen');
        if (!chosen) {
          chosen = document.createElement('span');
          chosen.className = 'admin-upload-chosen';
          upload.appendChild(chosen);
        }
        chosen.textContent = file.name;
      }

      if (!preview) return;
      const url = URL.createObjectURL(file);
      preview.replaceChildren();
      const image = document.createElement('img');
      image.src = url;
      image.alt = '';
      image.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
      preview.appendChild(image);
    });
  });

  /* ------------------------------ dropzone -------------------------------- */

  document.querySelectorAll('[data-dropzone]').forEach((zone) => {
    const input = zone.querySelector('[data-dropzone-input]');
    const label = zone.querySelector('[data-dropzone-files]');
    if (!input) return;

    const describe = () => {
      const files = input.files ? Array.from(input.files) : [];
      if (!files.length) {
        if (label) label.textContent = 'No files selected';
        zone.classList.remove('has-files');
        return;
      }
      zone.classList.add('has-files');
      if (label) {
        label.textContent =
          files.length === 1
            ? files[0].name
            : `${files.length} images selected · ${files
                .slice(0, 2)
                .map((file) => file.name)
                .join(', ')}${files.length > 2 ? '…' : ''}`;
      }
    };

    input.addEventListener('change', describe);

    ['dragenter', 'dragover'].forEach((type) => {
      zone.addEventListener(type, (event) => {
        event.preventDefault();
        zone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'dragend'].forEach((type) => {
      zone.addEventListener(type, () => zone.classList.remove('is-dragover'));
    });
    zone.addEventListener('drop', (event) => {
      event.preventDefault();
      zone.classList.remove('is-dragover');
      if (!event.dataTransfer || !event.dataTransfer.files.length) return;
      try {
        input.files = event.dataTransfer.files;
        describe();
      } catch {
        /* Some browsers only allow files via the picker. */
      }
    });
  });

  /* ---------------------------- table filtering --------------------------- */

  document.querySelectorAll('[data-table-filter]').forEach((input) => {
    const targetId = input.getAttribute('data-table-filter');
    const container = document.getElementById(targetId);
    if (!container) return;
    const empty = document.querySelector(`[data-filter-empty="${targetId}"]`);
    const items = Array.from(container.querySelectorAll('[data-filter-text]'));

    const apply = () => {
      const needle = input.value.trim().toLowerCase();
      let visible = 0;
      items.forEach((item) => {
        const haystack = (item.getAttribute('data-filter-text') || item.textContent || '').toLowerCase();
        const match = !needle || haystack.includes(needle);
        item.hidden = !match;
        if (match) visible += 1;
      });
      if (empty) empty.hidden = visible !== 0;
    };

    input.addEventListener('input', apply);
    input.addEventListener('search', apply);
  });

  /* ---------------------------- password reveal --------------------------- */

  document.querySelectorAll('[data-password-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const wrap = button.closest('.password-wrap');
      const input = wrap ? wrap.querySelector('[data-password], input[type="password"], input[type="text"]') : null;
      if (!input) return;
      const reveal = input.type === 'password';
      input.type = reveal ? 'text' : 'password';
      button.setAttribute('aria-label', reveal ? 'Hide password' : 'Show password');
      button.classList.toggle('is-visible', reveal);
      input.focus({ preventScroll: true });
    });
  });

  /* ------------------------------- notices -------------------------------- */

  const notice = document.querySelector('.admin-alert');
  if (notice && !notice.classList.contains('admin-alert-error')) {
    window.setTimeout(() => {
      notice.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      notice.style.opacity = '0';
      notice.style.transform = 'translateY(-4px)';
      window.setTimeout(() => notice.remove(), 450);
    }, 7000);
  }
})();
