(() => {
  if (window.__mlTranslatorLoaded) {
    return;
  }
  window.__mlTranslatorLoaded = true;

  const POPUP_ID = 'ml-tr-popup';

  const POS_LABELS = {
    n: 'noun',
    v: 'verb',
    a: 'adj',
    adv: 'adv',
    prep: 'prep',
    conj: 'conj',
    pron: 'pron',
    interj: 'interj',
    idm: 'idiom',
    phrv: 'phrasal verb',
    abbr: 'abbr',
    propn: 'proper noun',
    auxv: 'aux verb',
    pfx: 'prefix',
    sfx: 'suffix'
  };

  let activeCard = null;
  let cleanupListeners = null;

  function removePopup() {
    if (cleanupListeners) {
      cleanupListeners();
      cleanupListeners = null;
    }
    if (activeCard && activeCard.parentNode) {
      activeCard.parentNode.removeChild(activeCard);
    }
    activeCard = null;
  }

  function getSelectionRect() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      return null;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      return null;
    }
    return rect;
  }

  function positionCard(card, rect) {
    const margin = 14;
    const gap = 10;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (!rect) {
      card.style.top = `${margin}px`;
      card.style.right = `${margin}px`;
      card.style.left = 'auto';
      return;
    }

    // Measure card dimensions after insertion
    const cardRect = card.getBoundingClientRect();
    const cardWidth = cardRect.width || 340;
    const cardHeight = cardRect.height || 200;

    let left = rect.left;
    if (left + cardWidth > vw - margin) {
      left = vw - cardWidth - margin;
    }
    if (left < margin) {
      left = margin;
    }

    let top = rect.bottom + gap;
    if (top + cardHeight > vh - margin) {
      const aboveTop = rect.top - cardHeight - gap;
      if (aboveTop >= margin) {
        top = aboveTop;
      } else {
        top = Math.max(margin, vh - cardHeight - margin);
      }
    }

    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
    card.style.right = 'auto';
  }

  function createPopup(payload) {
    removePopup();

    const card = document.createElement('div');
    card.id = POPUP_ID;
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Malayalam Translation');

    // Header
    const header = document.createElement('div');
    header.className = 'ml-tr-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'ml-tr-title-wrap';

    const wordEl = document.createElement('div');
    wordEl.className = 'ml-tr-word';
    wordEl.textContent = payload.query || 'Selection';
    titleWrap.appendChild(wordEl);

    if (
      payload.found &&
      payload.matchedWord &&
      payload.query &&
      payload.matchedWord !== payload.query.toLowerCase()
    ) {
      const rootBadge = document.createElement('span');
      rootBadge.className = 'ml-tr-root-badge';
      rootBadge.textContent = `Root: ${payload.matchedWord}`;
      titleWrap.appendChild(rootBadge);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ml-tr-close';
    closeBtn.setAttribute('aria-label', 'Close translation');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removePopup();
    });

    header.appendChild(titleWrap);
    header.appendChild(closeBtn);
    card.appendChild(header);

    // Body
    const body = document.createElement('div');
    body.className = 'ml-tr-body';

    if (!payload.found || !payload.entries) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'ml-tr-empty';
      emptyEl.textContent = `No Malayalam meaning found for “${payload.query || ''}”.`;

      const hintEl = document.createElement('div');
      hintEl.className = 'ml-tr-hint';
      hintEl.textContent = 'Try selecting a single English word or base form.';

      body.appendChild(emptyEl);
      body.appendChild(hintEl);
    } else {
      const posKeys = Object.keys(payload.entries);
      for (const pos of posKeys) {
        const meanings = payload.entries[pos];
        if (!Array.isArray(meanings) || meanings.length === 0) {
          continue;
        }

        const group = document.createElement('div');
        group.className = 'ml-tr-group';

        if (pos) {
          const posBadge = document.createElement('div');
          posBadge.className = 'ml-tr-pos';
          posBadge.textContent = Object.prototype.hasOwnProperty.call(POS_LABELS, pos)
            ? POS_LABELS[pos]
            : pos;
          group.appendChild(posBadge);
        }

        const list = document.createElement('ul');
        list.className = 'ml-tr-list';

        for (const meaning of meanings) {
          const item = document.createElement('li');
          item.className = 'ml-tr-item';
          item.textContent = meaning;
          list.appendChild(item);
        }

        group.appendChild(list);
        body.appendChild(group);
      }
    }

    card.appendChild(body);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'ml-tr-footer';
    footer.textContent = 'Olam Offline Dictionary';
    card.appendChild(footer);

    // Capture selection rect before modifying the DOM
    const selectionRect = getSelectionRect();

    // Hide briefly during positioning to avoid visual jump
    card.style.visibility = 'hidden';
    (document.body || document.documentElement).appendChild(card);
    positionCard(card, selectionRect);
    card.style.visibility = 'visible';

    activeCard = card;

    const handleOutsideClick = (event) => {
      if (activeCard && !activeCard.contains(event.target)) {
        removePopup();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        removePopup();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick, true);
    document.addEventListener('keydown', handleKeyDown, true);

    cleanupListeners = () => {
      document.removeEventListener('mousedown', handleOutsideClick, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }

  chrome.runtime.onMessage.addListener((message, sender) => {
    if (
      sender &&
      sender.id === chrome.runtime.id &&
      message &&
      message.type === 'SHOW_TRANSLATION' &&
      message.payload &&
      typeof message.payload === 'object'
    ) {
      createPopup(message.payload);
    }
  });
})();
