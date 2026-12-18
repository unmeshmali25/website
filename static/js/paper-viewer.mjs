import * as pdfjsLib from '/vendor/pdfjs/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';

const ZOOM_MIN = 0.75;
const ZOOM_MAX = 1.65;
const ZOOM_STEP = 0.15;

async function initPaperViewer(root) {
  const pdfUrl = root.dataset.pdfUrl;
  if (!pdfUrl) return;

  const stage = root.querySelector('[data-pdf-stage]');
  const pagesEl = root.querySelector('[data-pdf-pages]');
  const statusEl = root.querySelector('[data-pdf-status]');
  const currentEl = root.querySelector('[data-pdf-current]');
  const totalEl = root.querySelector('[data-pdf-total]');
  const zoomOutBtn = root.querySelector('[data-pdf-zoom-out]');
  const zoomInBtn = root.querySelector('[data-pdf-zoom-in]');
  const zoomResetBtn = root.querySelector('[data-pdf-zoom-reset]');
  const zoomLabelEl = root.querySelector('[data-pdf-zoom-label]');

  let pdfDoc = null;
  let zoomMultiplier = 1.0;
  let lastContainerWidth = 0;
  const pageStates = new Map();

  function getTargetCssWidth() {
    const style = window.getComputedStyle(stage);
    const padX = parseFloat(style.paddingLeft || '0') + parseFloat(style.paddingRight || '0');
    const available = Math.max(260, stage.clientWidth - padX);
    return Math.min(available, 960) * zoomMultiplier;
  }

  function updateZoomUI() {
    const pct = Math.round(zoomMultiplier * 100);
    if (zoomLabelEl) {
      zoomLabelEl.textContent = pct === 100 ? 'Fit' : `${pct}%`;
    }
    if (zoomOutBtn) zoomOutBtn.disabled = zoomMultiplier <= ZOOM_MIN + 0.001;
    if (zoomInBtn) zoomInBtn.disabled = zoomMultiplier >= ZOOM_MAX - 0.001;
    stage.classList.toggle('is-zoomed', zoomMultiplier > 1.01);
  }

  function showFallback(message) {
    statusEl.hidden = true;
    pagesEl.innerHTML = `
      <div class="paper-fallback">
        <p>${message}</p>
        <div class="paper-fallback-actions">
          <a href="${pdfUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Open Full PDF ↗</a>
          <a href="${pdfUrl}" download class="btn btn-secondary">Download PDF</a>
        </div>
        <object data="${pdfUrl}" type="application/pdf" class="paper-fallback-object" aria-label="Embedded PDF paper">
          <p>Your browser cannot preview PDFs inline. Use the buttons above to open or download the paper.</p>
        </object>
      </div>
    `;
  }

  async function renderPage(pageNum) {
    const state = pageStates.get(pageNum);
    if (!state || !pdfDoc) return;

    const targetWidth = getTargetCssWidth();
    if (state.renderedWidth && Math.abs(state.renderedWidth - targetWidth) < 2 && !state.dirty) {
      return;
    }

    if (state.renderTask) {
      try {
        state.renderTask.cancel();
      } catch (_) {
        // ignore cancel errors
      }
      state.renderTask = null;
    }

    state.dirty = false;
    state.frame.classList.add('is-rendering');

    try {
      const page = state.page || (await pdfDoc.getPage(pageNum));
      state.page = page;

      const baseViewport = page.getViewport({ scale: 1 });
      state.aspectRatio = baseViewport.height / baseViewport.width;
      const cssScale = targetWidth / baseViewport.width;
      const cssWidth = Math.floor(baseViewport.width * cssScale);
      const cssHeight = Math.floor(baseViewport.height * cssScale);

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const renderViewport = page.getViewport({ scale: cssScale * dpr });

      const canvas = state.canvas;
      canvas.width = Math.floor(renderViewport.width);
      canvas.height = Math.floor(renderViewport.height);
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      state.frame.style.width = `${cssWidth}px`;
      state.frame.style.minHeight = `${cssHeight}px`;

      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const task = page.render({ canvasContext: ctx, viewport: renderViewport });
      state.renderTask = task;
      await task.promise;

      state.renderTask = null;
      state.renderedWidth = targetWidth;
      state.frame.classList.remove('is-rendering');
      state.frame.classList.add('is-rendered');
    } catch (err) {
      if (err && err.name === 'RenderingCancelledException') {
        return;
      }
      state.frame.classList.remove('is-rendering');
      console.error(`Failed to render PDF page ${pageNum}:`, err);
    }
  }

  function resizePlaceholdersAndRerenderVisible() {
    const targetWidth = getTargetCssWidth();
    for (const [pageNum, state] of pageStates.entries()) {
      const estHeight = Math.floor(targetWidth * state.aspectRatio);
      state.frame.style.width = `${Math.floor(targetWidth)}px`;
      state.frame.style.minHeight = `${estHeight}px`;
      state.dirty = true;
      if (state.isNearViewport) {
        renderPage(pageNum);
      }
    }
  }

  try {
    const loadingTask = pdfjsLib.getDocument({
      url: pdfUrl,
      disableAutoFetch: false,
      disableStream: false,
    });
    pdfDoc = await loadingTask.promise;

    const numPages = pdfDoc.numPages;
    if (totalEl) totalEl.textContent = String(numPages);

    const firstPage = await pdfDoc.getPage(1);
    const firstViewport = firstPage.getViewport({ scale: 1 });
    const defaultAspect = firstViewport.height / firstViewport.width;
    const initialWidth = getTargetCssWidth();
    lastContainerWidth = stage.clientWidth;

    const fragment = document.createDocumentFragment();
    for (let i = 1; i <= numPages; i++) {
      const frame = document.createElement('div');
      frame.className = 'paper-page-frame';
      frame.dataset.pageNumber = String(i);
      frame.style.width = `${Math.floor(initialWidth)}px`;
      frame.style.minHeight = `${Math.floor(initialWidth * defaultAspect)}px`;

      const canvas = document.createElement('canvas');
      canvas.className = 'paper-page-canvas';
      canvas.setAttribute('aria-label', `Paper page ${i} of ${numPages}`);

      const badge = document.createElement('span');
      badge.className = 'paper-page-number';
      badge.textContent = `${i} / ${numPages}`;

      frame.appendChild(canvas);
      frame.appendChild(badge);
      fragment.appendChild(frame);

      pageStates.set(i, {
        frame,
        canvas,
        page: i === 1 ? firstPage : null,
        aspectRatio: defaultAspect,
        renderedWidth: 0,
        renderTask: null,
        dirty: true,
        isNearViewport: i <= 2,
      });
    }

    pagesEl.innerHTML = '';
    pagesEl.appendChild(fragment);
    statusEl.hidden = true;
    updateZoomUI();

    // Render page 1 immediately for fast first paint, then render remaining pages sequentially in background
    await renderPage(1);

    // Lazy-render pages as they approach viewport (prioritizes scrolled-to pages)
    const renderObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const num = Number(entry.target.dataset.pageNumber);
          const state = pageStates.get(num);
          if (!state) continue;
          state.isNearViewport = entry.isIntersecting;
          if (entry.isIntersecting) {
            renderPage(num);
          }
        }
      },
      { rootMargin: '900px 0px' }
    );

    // Background pre-render for short reports (<= 12 pages) so scrolling never flashes blank pages
    if (numPages > 1 && numPages <= 12) {
      (async () => {
        for (let p = 2; p <= numPages; p++) {
          await renderPage(p);
        }
      })();
    }

    // Track most-visible page for the sticky page indicator
    const visibilityRatios = new Map();
    const activePageObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const num = Number(entry.target.dataset.pageNumber);
          visibilityRatios.set(num, entry.intersectionRatio);
        }
        let bestPage = 1;
        let bestRatio = -1;
        for (const [num, ratio] of visibilityRatios.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestPage = num;
          }
        }
        if (bestRatio > 0 && currentEl) {
          currentEl.textContent = String(bestPage);
        }
      },
      { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1.0] }
    );

    for (const state of pageStates.values()) {
      renderObserver.observe(state.frame);
      activePageObserver.observe(state.frame);
    }

    // Zoom button handlers
    zoomOutBtn?.addEventListener('click', () => {
      zoomMultiplier = Math.max(ZOOM_MIN, Number((zoomMultiplier - ZOOM_STEP).toFixed(2)));
      updateZoomUI();
      resizePlaceholdersAndRerenderVisible();
    });

    zoomInBtn?.addEventListener('click', () => {
      zoomMultiplier = Math.min(ZOOM_MAX, Number((zoomMultiplier + ZOOM_STEP).toFixed(2)));
      updateZoomUI();
      resizePlaceholdersAndRerenderVisible();
    });

    zoomResetBtn?.addEventListener('click', () => {
      zoomMultiplier = 1.0;
      updateZoomUI();
      resizePlaceholdersAndRerenderVisible();
    });

    // Re-fit smoothly on container width change (ignores mobile vertical URL-bar resizes)
    let resizeTimer = null;
    if (typeof ResizeObserver !== 'undefined') {
      const resizeObserver = new ResizeObserver(() => {
        const currentWidth = stage.clientWidth;
        if (Math.abs(currentWidth - lastContainerWidth) < 12) return;
        lastContainerWidth = currentWidth;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          resizePlaceholdersAndRerenderVisible();
        }, 120);
      });
      resizeObserver.observe(stage);
    }
  } catch (err) {
    console.error('PDF.js failed to load paper:', err);
    showFallback('Inline preview could not be initialized. You can open or download the PDF below.');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const viewer = document.getElementById('paper-viewer');
  if (viewer) {
    initPaperViewer(viewer);
  }
});
