(function (global) {
  'use strict';

  const NS = (global.AGYTutorial = global.AGYTutorial || {});

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function computeCameraTransform(camera) {
    const scale = clamp(Number(camera && camera.scale) || 1, 1, 4);
    const cx = clamp(Number(camera && camera.x) || 50, 0, 100);
    const cy = clamp(Number(camera && camera.y) || 50, 0, 100);
    const minT = 100 * (1 - scale);
    const tx = clamp(50 - cx * scale, minT, 0);
    const ty = clamp(50 - cy * scale, minT, 0);
    return { scale, tx, ty };
  }

  class TutorialEngine {
    constructor(opts) {
      this.els = opts.els;
      this.onStepComplete = opts.onStepComplete || function () {};
      this.onWrongClick = opts.onWrongClick || function () {};
      this.onImageSourceChange = opts.onImageSourceChange || function () {};
      this.currentStep = null;
      this.mode = 'practice'; // 'practice' | 'watch'
      this.forceFullView = false;
      this.wrongClicks = 0;
      this.localImageOverrides = new Map(); // stepId -> objectURL
      this.preloaded = new Set();

      this._bindStageMissClick();
    }

    _bindStageMissClick() {
      this.els.stageViewport.addEventListener('click', (e) => {
        if (!this.currentStep) return;
        if (this.mode !== 'practice') return;
        if (this.currentStep.action !== 'click') return;
        if (e.target.closest('.hotspot') || e.target.closest('.editor-overlay:not([hidden])')) return;
        if (document.getElementById('editorPanel') && !document.getElementById('editorPanel').hidden) return;

        this.wrongClicks += 1;
        this.onWrongClick(this.wrongClicks);
        if (this.wrongClicks >= 2) {
          this.showHint();
        }
      });
    }

    setLocalImageOverride(stepId, url) {
      this.localImageOverrides.set(stepId, url);
    }

    setMode(mode) {
      this.mode = mode === 'watch' ? 'watch' : 'practice';
      if (this.currentStep) {
        this._renderHotspot(this.currentStep);
      }
    }

    setFullView(enabled) {
      this.forceFullView = !!enabled;
      this.applyCamera();
    }

    renderStep(step, allSteps, index) {
      this.currentStep = step;
      this.wrongClicks = 0;
      this.els.hintLayer.innerHTML = '';

      this._loadImage(step);
      this._renderSpotlight(step.hotspot);
      this._renderHotspot(step);
      this.applyCamera();
      this._preloadUpcoming(allSteps, index);
    }

    _loadImage(step) {
      const img = this.els.screenImg;
      const override = this.localImageOverrides.get(step.id);

      const syncAspect = (w, h) => {
        if (w > 0 && h > 0) {
          this.els.stageViewport.style.setProperty('--img-w', String(w));
          this.els.stageViewport.style.setProperty('--img-h', String(h));
        }
      };

      const useMock = () => {
        const mockUri = NS.MockScreens ? NS.MockScreens.getDataUri(step.screenKey, step.image) : '';
        img.onerror = null;
        img.onload = () => syncAspect(16, 9);
        img.src = mockUri;
        img.alt = `${step.title} (모의 화면)`;
        syncAspect(16, 9);
        this.onImageSourceChange({ isMock: true, isLocal: false });
      };

      if (override) {
        img.onerror = useMock;
        img.onload = () => {
          syncAspect(img.naturalWidth || 16, img.naturalHeight || 9);
          this.onImageSourceChange({ isMock: false, isLocal: true });
        };
        img.src = override;
        img.alt = `${step.title} (미리보기 캡처)`;
        return;
      }

      if (!step.image) {
        useMock();
        return;
      }

      // 실제 이미지 로드 시도 -> 없으면 즉시 모의 화면(SVG)으로 전환
      img.onerror = useMock;
      img.onload = () => {
        if (!img.src.startsWith('data:image/svg+xml')) {
          syncAspect(img.naturalWidth || 16, img.naturalHeight || 9);
          this.onImageSourceChange({ isMock: false, isLocal: false });
        }
      };
      img.src = step.image;
      img.alt = `${step.title} 화면`;
    }

    _preloadUpcoming(allSteps, index) {
      if (!Array.isArray(allSteps)) return;
      for (let i = index + 1; i <= index + 2 && i < allSteps.length; i += 1) {
        const src = allSteps[i] && allSteps[i].image;
        if (src && !this.preloaded.has(src)) {
          this.preloaded.add(src);
          const pre = new Image();
          pre.src = src;
        }
      }
    }

    applyCamera(customCamera) {
      const step = this.currentStep;
      const cam = this.forceFullView
        ? { x: 50, y: 50, scale: 1 }
        : (customCamera || (step && step.camera) || { x: 50, y: 50, scale: 1 });

      const { scale, tx, ty } = computeCameraTransform(cam);
      this.els.cameraLayer.style.transform = `translate(${tx.toFixed(3)}%, ${ty.toFixed(3)}%) scale(${scale.toFixed(3)})`;
      if (this.els.zoomBadge) {
        this.els.zoomBadge.textContent = `${scale.toFixed(1)}×`;
      }
    }

    _renderSpotlight(hotspot) {
      const svg = this.els.spotlightSvg;
      const cutout = this.els.spotCutout;
      if (!hotspot || hotspot.w <= 0 || hotspot.h <= 0) {
        svg.classList.remove('active');
        cutout.setAttribute('width', '0');
        cutout.setAttribute('height', '0');
        return;
      }
      const padX = 0.6;
      const padY = 1.0;
      const x = clamp(hotspot.x - padX, 0, 100);
      const y = clamp(hotspot.y - padY, 0, 100);
      const w = clamp(hotspot.w + padX * 2, 0, 100 - x);
      const h = clamp(hotspot.h + padY * 2, 0, 100 - y);

      cutout.setAttribute('x', x.toFixed(2));
      cutout.setAttribute('y', y.toFixed(2));
      cutout.setAttribute('width', w.toFixed(2));
      cutout.setAttribute('height', h.toFixed(2));
      svg.classList.add('active');
    }

    _renderHotspot(step) {
      const layer = this.els.hotspotLayer;
      layer.innerHTML = '';

      const hs = step.hotspot;
      if (!hs || hs.w <= 0 || hs.h <= 0) return;

      const isWatch = this.mode === 'watch';
      const isInfo = step.action === 'info' || isWatch;

      // type 액션 (따라하기 모드)
      if (step.action === 'type' && !isWatch) {
        const box = document.createElement('div');
        box.className = 'type-overlay';
        box.style.left = `${hs.x}%`;
        box.style.top = `${hs.y}%`;
        box.style.width = `${hs.w}%`;
        box.style.minHeight = `${hs.h}%`;

        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = step.placeholder || '여기에 입력하거나 아래 [자동 채우기]를 누르세요';
        input.setAttribute('aria-label', step.instruction);
        input.id = 'inlineTypeInput';

        const submit = document.createElement('button');
        submit.type = 'button';
        submit.textContent = '입력 완료';

        const handleDone = () => {
          if (!input.value.trim() && step.sampleText) {
            input.value = step.sampleText;
          }
          this._spawnRipple(hs.x + hs.w / 2, hs.y + hs.h / 2);
          this.onStepComplete(step);
        };

        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            handleDone();
          }
        });
        submit.addEventListener('click', (e) => {
          e.stopPropagation();
          handleDone();
        });

        box.append(input, submit);
        layer.appendChild(box);
        return;
      }

      // click / drag / info 핫스팟
      const el = document.createElement(isInfo ? 'div' : 'button');
      if (!isInfo) el.type = 'button';
      el.className = 'hotspot' + (isInfo ? ' info-only' : '');
      el.style.left = `${hs.x}%`;
      el.style.top = `${hs.y}%`;
      el.style.width = `${hs.w}%`;
      el.style.height = `${hs.h}%`;
      el.setAttribute('aria-label', step.hotspotLabel || step.title);

      if (step.hotspotLabel) {
        const tag = document.createElement('span');
        tag.className = 'hotspot-tag' + (hs.y < 14 ? ' below' : '');
        tag.textContent = step.hotspotLabel;
        el.appendChild(tag);
      }

      if (!isInfo && step.action === 'click') {
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          this._spawnRipple(hs.x + hs.w / 2, hs.y + hs.h / 2);
          this.onStepComplete(step);
        });
      }

      if (!isInfo && step.action === 'drag') {
        el.addEventListener('dragover', (e) => {
          e.preventDefault();
          el.classList.add('drop-over');
        });
        el.addEventListener('dragleave', () => {
          el.classList.remove('drop-over');
        });
        el.addEventListener('drop', (e) => {
          e.preventDefault();
          el.classList.remove('drop-over');
          this._spawnRipple(hs.x + hs.w / 2, hs.y + hs.h / 2);
          this.onStepComplete(step);
        });
        // 접근성: 클릭으로도 첨부 가능
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          this._spawnRipple(hs.x + hs.w / 2, hs.y + hs.h / 2);
          this.onStepComplete(step);
        });
      }

      layer.appendChild(el);
    }

    refreshOverlayForEdit(step) {
      this._renderSpotlight(step.hotspot);
      this._renderHotspot(step);
    }

    showHint() {
      const step = this.currentStep;
      const hs = step && step.hotspot;
      this.els.hintLayer.innerHTML = '';
      if (!hs || hs.w <= 0 || hs.h <= 0) return;

      const below = hs.y < 16;
      const arrow = document.createElement('div');
      arrow.className = 'hint-arrow' + (below ? ' below' : '');
      arrow.textContent = step.action === 'drag' ? '여기에 놓으세요!' : '여기를 눌러보세요!';
      arrow.style.left = `${clamp(hs.x + hs.w / 2, 10, 90)}%`;
      arrow.style.top = `${below ? hs.y + hs.h + 2.2 : hs.y - 2.2}%`;
      this.els.hintLayer.appendChild(arrow);
    }

    _spawnRipple(xPct, yPct) {
      const ripple = document.createElement('div');
      ripple.className = 'success-ripple';
      ripple.style.left = `${xPct}%`;
      ripple.style.top = `${yPct}%`;
      this.els.hintLayer.appendChild(ripple);
      setTimeout(() => ripple.remove(), 520);
    }
  }

  NS.TutorialEngine = TutorialEngine;
  NS.computeCameraTransform = computeCameraTransform;
})(window);
