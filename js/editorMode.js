(function (global) {
  'use strict';

  const NS = (global.AGYTutorial = global.AGYTutorial || {});
  const round1 = (n) => Math.round(n * 10) / 10;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  class EditorMode {
    constructor(opts) {
      this.engine = opts.engine;
      this.getSteps = opts.getSteps;
      this.getCurrentStep = opts.getCurrentStep;
      this.onNotify = opts.onNotify || function () {};
      this.onClose = opts.onClose || function () {};

      this.active = false;
      this.tool = 'hotspot'; // 'hotspot' | 'camera'
      this.previewZoom = false;
      this.dragging = false;
      this.startPt = null;
      this.originals = new Map();

      this.el = {
        panel: document.getElementById('editorPanel'),
        overlay: document.getElementById('editorOverlay'),
        rect: document.getElementById('editorRect'),
        camPin: document.getElementById('editorCamPin'),
        stepId: document.getElementById('epStepId'),
        fileName: document.getElementById('epFileName'),
        toolHotspot: document.getElementById('epToolHotspot'),
        toolCamera: document.getElementById('epToolCamera'),
        previewZoom: document.getElementById('epPreviewZoom'),
        hx: document.getElementById('epHx'),
        hy: document.getElementById('epHy'),
        hw: document.getElementById('epHw'),
        hh: document.getElementById('epHh'),
        cx: document.getElementById('epCx'),
        cy: document.getElementById('epCy'),
        cs: document.getElementById('epCs'),
        csRange: document.getElementById('epCsRange'),
        syncCam: document.getElementById('epSyncCam'),
        localFile: document.getElementById('epLocalFile'),
        copyStep: document.getElementById('epCopyStep'),
        copyAll: document.getElementById('epCopyAll'),
        resetStep: document.getElementById('epResetStep'),
        close: document.getElementById('epClose'),
      };

      this._bind();
    }

    _ensureOriginal(step) {
      if (!this.originals.has(step.id)) {
        this.originals.set(step.id, {
          hotspot: step.hotspot ? { ...step.hotspot } : null,
          camera: step.camera ? { ...step.camera } : { x: 50, y: 50, scale: 1 },
        });
      }
    }

    open() {
      this.active = true;
      this.el.panel.hidden = false;
      this.el.overlay.hidden = false;
      this.syncFromStep();
    }

    close() {
      this.active = false;
      this.el.panel.hidden = true;
      this.el.overlay.hidden = true;
      this.engine.setFullView(false);
      this.onClose();
    }

    toggle() {
      if (this.active) this.close();
      else this.open();
    }

    syncFromStep() {
      const step = this.getCurrentStep();
      if (!step) return;
      this._ensureOriginal(step);

      this.el.stepId.textContent = step.id;
      this.el.fileName.textContent = step.image || '(없음)';
      this.el.fileName.title = step.image || '';

      const hs = step.hotspot || { x: 0, y: 0, w: 0, h: 0 };
      const cam = step.camera || { x: 50, y: 50, scale: 1 };

      this.el.hx.value = hs.x;
      this.el.hy.value = hs.y;
      this.el.hw.value = hs.w;
      this.el.hh.value = hs.h;

      this.el.cx.value = cam.x;
      this.el.cy.value = cam.y;
      this.el.cs.value = cam.scale;
      this.el.csRange.value = cam.scale;

      this._drawGuides(step);
      this._applyZoomPreview();
    }

    _drawGuides(step) {
      const hs = step.hotspot;
      if (hs && hs.w > 0 && hs.h > 0) {
        this.el.rect.hidden = false;
        this.el.rect.style.left = `${hs.x}%`;
        this.el.rect.style.top = `${hs.y}%`;
        this.el.rect.style.width = `${hs.w}%`;
        this.el.rect.style.height = `${hs.h}%`;
      } else {
        this.el.rect.hidden = true;
      }

      const cam = step.camera || { x: 50, y: 50, scale: 1 };
      this.el.camPin.hidden = false;
      this.el.camPin.style.left = `${cam.x}%`;
      this.el.camPin.style.top = `${cam.y}%`;
    }

    _applyZoomPreview() {
      if (!this.active) return;
      const step = this.getCurrentStep();
      if (!step) return;
      if (this.previewZoom) {
        this.engine.forceFullView = false;
        this.engine.applyCamera(step.camera);
      } else {
        this.engine.forceFullView = true;
        this.engine.applyCamera({ x: 50, y: 50, scale: 1 });
      }
    }

    _clientToPct(e) {
      const rect = this.el.overlay.getBoundingClientRect();
      return {
        x: clamp(round1(((e.clientX - rect.left) / rect.width) * 100), 0, 100),
        y: clamp(round1(((e.clientY - rect.top) / rect.height) * 100), 0, 100),
      };
    }

    _bind() {
      this.el.close.addEventListener('click', () => this.close());

      this.el.toolHotspot.addEventListener('click', () => {
        this.tool = 'hotspot';
        this.el.toolHotspot.setAttribute('aria-pressed', 'true');
        this.el.toolCamera.setAttribute('aria-pressed', 'false');
      });
      this.el.toolCamera.addEventListener('click', () => {
        this.tool = 'camera';
        this.el.toolHotspot.setAttribute('aria-pressed', 'false');
        this.el.toolCamera.setAttribute('aria-pressed', 'true');
      });

      this.el.previewZoom.addEventListener('change', () => {
        this.previewZoom = this.el.previewZoom.checked;
        this._applyZoomPreview();
      });

      // 숫자 입력 변경 반영
      const onHotspotInput = () => {
        const step = this.getCurrentStep();
        if (!step) return;
        step.hotspot = {
          x: clamp(round1(Number(this.el.hx.value) || 0), 0, 100),
          y: clamp(round1(Number(this.el.hy.value) || 0), 0, 100),
          w: clamp(round1(Number(this.el.hw.value) || 0), 0, 100),
          h: clamp(round1(Number(this.el.hh.value) || 0), 0, 100),
        };
        this._drawGuides(step);
        this.engine.refreshOverlayForEdit(step);
      };
      [this.el.hx, this.el.hy, this.el.hw, this.el.hh].forEach((inp) =>
        inp.addEventListener('input', onHotspotInput)
      );

      const onCamInput = (fromRange) => {
        const step = this.getCurrentStep();
        if (!step) return;
        const scale = clamp(round1(Number(fromRange ? this.el.csRange.value : this.el.cs.value) || 1), 1, 3.5);
        this.el.cs.value = scale;
        this.el.csRange.value = clamp(scale, 1, 3);
        step.camera = {
          x: clamp(round1(Number(this.el.cx.value) || 50), 0, 100),
          y: clamp(round1(Number(this.el.cy.value) || 50), 0, 100),
          scale,
        };
        this._drawGuides(step);
        this._applyZoomPreview();
      };
      [this.el.cx, this.el.cy, this.el.cs].forEach((inp) =>
        inp.addEventListener('input', () => onCamInput(false))
      );
      this.el.csRange.addEventListener('input', () => onCamInput(true));

      // 핫스팟 중앙으로 줌 맞추기
      this.el.syncCam.addEventListener('click', () => {
        const step = this.getCurrentStep();
        if (!step || !step.hotspot || step.hotspot.w <= 0) {
          this.onNotify('먼저 핫스팟 영역을 그려주세요.');
          return;
        }
        const cx = round1(step.hotspot.x + step.hotspot.w / 2);
        const cy = round1(step.hotspot.y + step.hotspot.h / 2);
        const scale = (step.camera && step.camera.scale > 1) ? step.camera.scale : 2.0;
        step.camera = { x: cx, y: cy, scale };
        this.syncFromStep();
        this.onNotify(`줌 중심을 (${cx}%, ${cy}%)로 맞췄습니다.`);
      });

      // 마우스/포인터 드래그
      this.el.overlay.addEventListener('pointerdown', (e) => {
        if (!this.active) return;
        e.preventDefault();
        const pt = this._clientToPct(e);
        const step = this.getCurrentStep();
        if (!step) return;

        if (this.tool === 'camera') {
          const scale = (step.camera && step.camera.scale) || 1.8;
          step.camera = { x: pt.x, y: pt.y, scale };
          this.syncFromStep();
          return;
        }

        this.dragging = true;
        this.startPt = pt;
        this.el.overlay.setPointerCapture(e.pointerId);
        step.hotspot = { x: pt.x, y: pt.y, w: 0, h: 0 };
        this._drawGuides(step);
      });

      this.el.overlay.addEventListener('pointermove', (e) => {
        if (!this.dragging || !this.startPt) return;
        const pt = this._clientToPct(e);
        const step = this.getCurrentStep();
        if (!step) return;
        step.hotspot = {
          x: round1(Math.min(this.startPt.x, pt.x)),
          y: round1(Math.min(this.startPt.y, pt.y)),
          w: round1(Math.abs(pt.x - this.startPt.x)),
          h: round1(Math.abs(pt.y - this.startPt.y)),
        };
        this._drawGuides(step);
        this.el.hx.value = step.hotspot.x;
        this.el.hy.value = step.hotspot.y;
        this.el.hw.value = step.hotspot.w;
        this.el.hh.value = step.hotspot.h;
      });

      this.el.overlay.addEventListener('pointerup', () => {
        if (!this.dragging) return;
        this.dragging = false;
        const step = this.getCurrentStep();
        if (step) {
          this.engine.refreshOverlayForEdit(step);
        }
      });

      // 로컬 이미지 임시 미리보기
      this.el.localFile.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        const step = this.getCurrentStep();
        if (!file || !step) return;
        const url = URL.createObjectURL(file);
        this.engine.setLocalImageOverride(step.id, url);
        this.engine.renderStep(step, this.getSteps(), 0);
        this.syncFromStep();
        this.onNotify(`'${file.name}'을(를) 임시 미리보기로 불러왔습니다.`);
        e.target.value = '';
      });

      // JSON 복사
      this.el.copyStep.addEventListener('click', () => {
        const step = this.getCurrentStep();
        if (!step) return;
        const snippet = JSON.stringify({
          id: step.id,
          image: step.image,
          hotspot: step.hotspot,
          camera: step.camera,
        }, null, 2);
        this._copy(snippet, `${step.id} 좌표를 복사했습니다.`);
      });

      this.el.copyAll.addEventListener('click', () => {
        const all = this.getSteps().map((s) => ({
          id: s.id,
          image: s.image,
          hotspot: s.hotspot,
          camera: s.camera,
        }));
        this._copy(JSON.stringify(all, null, 2), '전체 스텝 좌표를 복사했습니다.');
      });

      this.el.resetStep.addEventListener('click', () => {
        const step = this.getCurrentStep();
        if (!step || !this.originals.has(step.id)) return;
        const orig = this.originals.get(step.id);
        step.hotspot = orig.hotspot ? { ...orig.hotspot } : null;
        step.camera = { ...orig.camera };
        this.syncFromStep();
        this.engine.refreshOverlayForEdit(step);
        this.onNotify('이 스텝의 좌표를 원래대로 되돌렸습니다.');
      });
    }

    _copy(text, msg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => this.onNotify(msg)).catch(() => this._fallbackCopy(text, msg));
      } else {
        this._fallbackCopy(text, msg);
      }
    }

    _fallbackCopy(text, msg) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      this.onNotify(msg);
    }
  }

  NS.EditorMode = EditorMode;
})(window);
