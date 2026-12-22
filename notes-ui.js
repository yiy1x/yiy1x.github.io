(() => {
  const isEn = document.documentElement.lang === 'en';
  const labels = isEn
    ? {
        copy: 'Copy',
        copied: 'Copied',
        copyFailed: 'Copy failed',
        close: 'Close',
        prev: 'Previous',
        next: 'Next',
        collapseAll: 'Collapse',
        expandAll: 'Expand',
        collapseAllTitle: 'Collapse all folders',
        expandAllTitle: 'Expand all folders',
      }
    : {
        copy: '复制',
        copied: '已复制',
        copyFailed: '复制失败',
        close: '关闭',
        prev: '上一张',
        next: '下一张',
        collapseAll: '全部收起',
        expandAll: '全部展开',
        collapseAllTitle: '收起全部文件夹',
        expandAllTitle: '展开全部文件夹',
      };

  const sidebar = document.getElementById('notes-sidebar');
  const backdrop = document.querySelector('.sidebar-backdrop');
  const openButtons = [...document.querySelectorAll('[data-sidebar-open]')];
  const closeButtons = [...document.querySelectorAll('[data-sidebar-close]')];
  const narrowQuery = window.matchMedia('(max-width: 780px)');
  const storageKey = 'notesSidebarCollapsed';

  function readSession(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeSession(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch {}
  }

  function removeSession(key) {
    try {
      sessionStorage.removeItem(key);
    } catch {}
  }

  function syncAria() {
    const isOpen = narrowQuery.matches
      ? document.body.classList.contains('drawer-open')
      : !document.body.classList.contains('sidebar-collapsed');
    openButtons.forEach(btn => btn.setAttribute('aria-expanded', String(isOpen)));
  }

  function setDrawer(open) {
    document.body.classList.toggle('drawer-open', open);
    if (backdrop) backdrop.hidden = !open;
    syncAria();
  }

  if (sidebar) {
    if (!narrowQuery.matches && readSession(storageKey) === '1') {
      document.body.classList.add('sidebar-collapsed');
    }
    syncAria();

    openButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (narrowQuery.matches) {
          setDrawer(true);
        } else {
          document.body.classList.remove('sidebar-collapsed');
          removeSession(storageKey);
          syncAria();
        }
      });
    });

    closeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (narrowQuery.matches) {
          setDrawer(false);
        } else {
          document.body.classList.add('sidebar-collapsed');
          writeSession(storageKey, '1');
          syncAria();
        }
      });
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && document.body.classList.contains('drawer-open')) {
        setDrawer(false);
      }
    });

    narrowQuery.addEventListener('change', () => {
      setDrawer(false);
      if (!narrowQuery.matches && readSession(storageKey) === '1') {
        document.body.classList.add('sidebar-collapsed');
      }
      syncAria();
    });

    const branches = [...sidebar.querySelectorAll('details.explorer-branch')];
    const topBranches = branches.filter(branch => !branch.parentElement?.closest('details.explorer-branch'));
    const treeToggle = sidebar.querySelector('[data-tree-toggle]');
    const treeStorageKey = 'notesExplorerCollapsed';

    function readCollapsedPaths() {
      try {
        const saved = JSON.parse(readSession(treeStorageKey) || '[]');
        return new Set(Array.isArray(saved) ? saved.filter(item => typeof item === 'string') : []);
      } catch {
        return new Set();
      }
    }

    function writeCollapsedPaths() {
      const collapsed = branches.filter(branch => !branch.open).map(branch => branch.dataset.folderPath).filter(Boolean);
      if (collapsed.length) {
        writeSession(treeStorageKey, JSON.stringify(collapsed));
      } else {
        removeSession(treeStorageKey);
      }
    }

    function hasVisibleOpenBranch() {
      return (topBranches.length ? topBranches : branches).some(branch => branch.open);
    }

    function syncTreeToggle() {
      if (!treeToggle || !branches.length) return;
      const anyOpen = hasVisibleOpenBranch();
      treeToggle.textContent = anyOpen ? labels.collapseAll : labels.expandAll;
      const title = anyOpen ? labels.collapseAllTitle : labels.expandAllTitle;
      treeToggle.setAttribute('aria-label', title);
      treeToggle.setAttribute('title', title);
    }

    if (branches.length) {
      const collapsedPaths = readCollapsedPaths();
      let batchUpdating = false;
      branches.forEach(branch => {
        const path = branch.dataset.folderPath;
        const containsActive = Boolean(branch.querySelector('li.is-active'));
        if (path && collapsedPaths.has(path) && !containsActive) {
          branch.open = false;
        }
        branch.addEventListener('toggle', () => {
          if (batchUpdating) return;
          writeCollapsedPaths();
          syncTreeToggle();
        });
      });
      syncTreeToggle();
      treeToggle?.addEventListener('click', () => {
        const nextOpen = !hasVisibleOpenBranch();
        batchUpdating = true;
        branches.forEach(branch => {
          branch.open = nextOpen;
        });
        writeCollapsedPaths();
        syncTreeToggle();
        setTimeout(() => {
          batchUpdating = false;
        }, 0);
      });
    }
  }

  document.querySelectorAll('.code-copy').forEach(button => {
    button.textContent = labels.copy;
    button.addEventListener('click', async () => {
      const code = button.closest('.code-block')?.querySelector('pre code')?.textContent;
      if (code == null) return;
      let copied = false;
      try {
        await navigator.clipboard.writeText(code);
        copied = true;
      } catch {
        const area = document.createElement('textarea');
        try {
          area.value = code;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          copied = document.execCommand('copy') === true;
        } catch {
          copied = false;
        } finally {
          area.remove();
        }
      }
      button.textContent = copied ? labels.copied : labels.copyFailed;
      button.classList.toggle('is-copied', copied);
      clearTimeout(button._copyTimer);
      button._copyTimer = setTimeout(() => {
        button.textContent = labels.copy;
        button.classList.remove('is-copied');
      }, 1600);
    });
  });

  const images = [...document.querySelectorAll('.markdown-body img')];
  if (images.length && typeof HTMLDialogElement !== 'undefined') {
    const dialog = document.createElement('dialog');
    dialog.className = 'note-lightbox';
    dialog.setAttribute('aria-label', isEn ? 'Image preview' : '图片预览');
    dialog.innerHTML = `<div class="lightbox-frame">
      <div class="lightbox-bar">
        <span class="lightbox-counter"></span>
        <div class="lightbox-actions">
          <button type="button" class="lightbox-prev">${labels.prev}</button>
          <button type="button" class="lightbox-next">${labels.next}</button>
          <button type="button" class="lightbox-close">${labels.close}</button>
        </div>
      </div>
      <div class="lightbox-stage"><img alt=""></div>
      <p class="lightbox-caption"></p>
    </div>`;
    document.body.appendChild(dialog);

    const previewImg = dialog.querySelector('.lightbox-stage img');
    const counter = dialog.querySelector('.lightbox-counter');
    const caption = dialog.querySelector('.lightbox-caption');
    const prevButton = dialog.querySelector('.lightbox-prev');
    const nextButton = dialog.querySelector('.lightbox-next');
    const closeButton = dialog.querySelector('.lightbox-close');
    let currentIndex = 0;

    function showImage(index) {
      currentIndex = (index + images.length) % images.length;
      const target = images[currentIndex];
      previewImg.src = target.currentSrc || target.src;
      const alt = (target.alt || '').trim();
      const cleanAlt = /^(?:在这里插入图片描述|img|image-\d+)$/i.test(alt) ? '' : alt;
      previewImg.alt = cleanAlt;
      caption.textContent = cleanAlt;
      caption.hidden = !cleanAlt;
      counter.textContent = `${currentIndex + 1} / ${images.length}`;
      prevButton.hidden = images.length <= 1;
      nextButton.hidden = images.length <= 1;
    }

    images.forEach((img, index) => {
      img.classList.add('is-zoomable');
      img.addEventListener('click', () => {
        showImage(index);
        dialog.showModal();
      });
    });

    prevButton.addEventListener('click', () => showImage(currentIndex - 1));
    nextButton.addEventListener('click', () => showImage(currentIndex + 1));
    closeButton.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', event => {
      if (images.length <= 1) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showImage(currentIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showImage(currentIndex + 1);
      }
    });
  }

  const tocNav = document.querySelector('.sidebar-toc');
  if (tocNav) {
    function decodeHash(hash) {
      try {
        return decodeURIComponent(hash.slice(1));
      } catch {
        return '';
      }
    }

    const links = [...tocNav.querySelectorAll('a.toc-link[href^="#"]')];
    const items = links
      .map(link => {
        const id = decodeHash(link.getAttribute('href'));
        const heading = document.getElementById(id);
        return heading ? { id, link, heading } : null;
      })
      .filter(Boolean);

    let activeItem = null;
    let ticking = false;

    function setActive(item, scrollSidebar = true) {
      if (!item || item === activeItem) return;
      activeItem?.link.classList.remove('is-active');
      activeItem?.link.removeAttribute('aria-current');
      item.link.classList.add('is-active');
      item.link.setAttribute('aria-current', 'location');
      activeItem = item;

      let ancestor = item.link.closest('details.toc-branch');
      while (ancestor) {
        ancestor.open = true;
        ancestor = ancestor.parentElement?.closest('details.toc-branch') || null;
      }
      if (scrollSidebar && sidebar && sidebar.offsetParent !== null) {
        const linkRect = item.link.getBoundingClientRect();
        const barRect = sidebar.getBoundingClientRect();
        if (linkRect.top < barRect.top + 36 || linkRect.bottom > barRect.bottom - 36) {
          item.link.scrollIntoView({ block: 'nearest' });
        }
      }
    }

    function computeActive() {
      if (!items.length) return;
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        setActive(items[items.length - 1]);
        return;
      }
      const offset = 128;
      let current = items[0];
      for (const item of items) {
        if (item.heading.getBoundingClientRect().top <= offset) {
          current = item;
        } else {
          break;
        }
      }
      setActive(current);
    }

    function scheduleUpdate() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        computeActive();
      });
    }

    if (items.length) {
      const hashId = decodeHash(location.hash);
      const matched = hashId ? items.find(item => item.id === hashId) : null;
      setActive(matched || items[0], false);
      if (!matched) computeActive();
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('hashchange', () => {
      const hashId = decodeHash(location.hash);
      const matched = items.find(item => item.id === hashId);
      if (matched) setActive(matched);
    });

    items.forEach(item => {
      item.link.addEventListener('click', () => {
        setActive(item, false);
        if (narrowQuery.matches && document.body.classList.contains('drawer-open')) {
          setDrawer(false);
        }
      });
    });
  }
})();
