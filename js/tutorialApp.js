(function (global) {
  'use strict';

  const NS = (global.AGYTutorial = global.AGYTutorial || {});
  const STORAGE_KEY = 'agy_tutorial_state_v1';

  const ACTION_LABELS = {
    info: '안내',
    click: '클릭하기',
    type: '입력하기',
    drag: '끌어다 놓기',
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // 시크릿 모드 등 저장 불가 환경 무시
    }
  }

  function init() {
    const data = NS.DATA;
    if (!data) return;

    const chapters = data.chapters;
    const steps = data.steps;
    const chapMap = new Map(chapters.map((c) => [c.id, c]));
    const params = new URLSearchParams(location.search);
    const isEditParam = params.get('edit') === '1';

    const saved = loadState();
    const state = {
      currentIndex: 0,
      largeText: !!saved.largeText,
      reduceMotion: !!saved.reduceMotion,
    };

    let toastTimer = null;

    const el = {
      viewIntro: document.getElementById('viewIntro'),
      viewPlayer: document.getElementById('viewPlayer'),
      viewComplete: document.getElementById('viewComplete'),
      btnStart: document.getElementById('btnStart'),
      chapterGrid: document.getElementById('chapterGrid'),

      btnHome: document.getElementById('btnHome'),
      btnDrawer: document.getElementById('btnDrawer'),
      tbChapter: document.getElementById('tbChapter'),
      tbStepTitle: document.getElementById('tbStepTitle'),
      tbCount: document.getElementById('tbCount'),
      tbProgressFill: document.getElementById('tbProgressFill'),
      btnZoomOut: document.getElementById('btnZoomOut'),
      btnLargeText: document.getElementById('btnLargeText'),
      btnReduceMotion: document.getElementById('btnReduceMotion'),
      btnToggleEditor: document.getElementById('btnToggleEditor'),

      stageViewport: document.getElementById('stageViewport'),
      cameraLayer: document.getElementById('cameraLayer'),
      screenImg: document.getElementById('screenImg'),
      spotlightSvg: document.getElementById('spotlightSvg'),
      spotCutout: document.getElementById('spotCutout'),
      hotspotLayer: document.getElementById('hotspotLayer'),
      hintLayer: document.getElementById('hintLayer'),

      dockPill: document.getElementById('dockPill'),
      dockInstruction: document.getElementById('dockInstruction'),
      dockHelper: document.getElementById('dockHelper'),
      dockExtra: document.getElementById('dockExtra'),
      dockWhy: document.getElementById('dockWhy'),
      dockTip: document.getElementById('dockTip'),
      btnWhyToggle: document.getElementById('btnWhyToggle'),
      btnCopyPrompt: document.getElementById('btnCopyPrompt'),
      btnPrev: document.getElementById('btnPrev'),
      btnHint: document.getElementById('btnHint'),
      btnNext: document.getElementById('btnNext'),

      starterPromptText: document.getElementById('starterPromptText'),
      btnCopyStarter: document.getElementById('btnCopyStarter'),
      btnRestart: document.getElementById('btnRestart'),
      btnBackHome: document.getElementById('btnBackHome'),

      drawer: document.getElementById('drawer'),
      drawerBackdrop: document.getElementById('drawerBackdrop'),
      drawerBody: document.getElementById('drawerBody'),
      btnDrawerClose: document.getElementById('btnDrawerClose'),
      toast: document.getElementById('toast'),
    };

    function toast(msg) {
      el.toast.textContent = msg;
      el.toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2200);
    }

    function persist() {
      saveState({
        largeText: state.largeText,
        reduceMotion: state.reduceMotion,
      });
    }

    function copyText(text, msg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => toast(msg)).catch(() => fallbackCopy(text, msg));
      } else {
        fallbackCopy(text, msg);
      }
    }

    function fallbackCopy(text, msg) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast(msg);
    }

    const engine = new NS.TutorialEngine({
      els: {
        stageViewport: el.stageViewport,
        cameraLayer: el.cameraLayer,
        screenImg: el.screenImg,
        spotlightSvg: el.spotlightSvg,
        spotCutout: el.spotCutout,
        hotspotLayer: el.hotspotLayer,
        hintLayer: el.hintLayer,
      },
      onStepComplete: () => {
        setTimeout(() => {
          if (state.currentIndex < steps.length - 1) {
            goToStep(state.currentIndex + 1);
          } else {
            showView('complete');
          }
        }, 320);
      },
      onWrongClick: (count) => {
        if (count === 1) toast('노란색으로 반짝이는 영역을 눌러보세요!');
        else toast('화살표가 가리키는 곳을 눌러보세요!');
      },
    });

    const editor = new NS.EditorMode({
      engine,
      getSteps: () => steps,
      getCurrentStep: () => steps[state.currentIndex],
      onNotify: toast,
      onClose: () => {
        el.btnToggleEditor.setAttribute('aria-pressed', 'false');
      },
    });

    if (isEditParam) {
      el.btnToggleEditor.hidden = false;
    }

    function applyPrefs() {
      document.body.classList.toggle('large-text', state.largeText);
      document.body.classList.toggle('reduce-motion', state.reduceMotion);
      el.btnLargeText.setAttribute('aria-pressed', String(state.largeText));
      el.btnReduceMotion.setAttribute('aria-pressed', String(state.reduceMotion));
      el.btnReduceMotion.textContent = state.reduceMotion ? '⏸ 줌 고정' : '✨ 부드럽게';
    }

    function showView(name) {
      el.viewIntro.hidden = name !== 'intro';
      el.viewPlayer.hidden = name !== 'player';
      el.viewComplete.hidden = name !== 'complete';
      if (name === 'intro') renderIntro();
      if (name === 'player') {
        goToStep(state.currentIndex);
      }
      window.scrollTo(0, 0);
    }

    function renderIntro() {
      el.chapterGrid.innerHTML = '';
      chapters.forEach((chap) => {
        const firstIdx = steps.findIndex((s) => s.chapter === chap.id);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chap-card';
        btn.innerHTML = `
          <div class="chap-top">
            <span class="chap-num">${chap.code}</span>
          </div>
          <h3>${chap.title}</h3>
          <p>${chap.desc}</p>
        `;
        btn.addEventListener('click', () => {
          state.currentIndex = Math.max(0, firstIdx);
          showView('player');
        });
        el.chapterGrid.appendChild(btn);
      });
    }

    function renderDock(step) {
      const chap = chapMap.get(step.chapter);
      const actionLabel = ACTION_LABELS[step.action] || '안내';

      el.tbChapter.textContent = chap ? `${chap.code} · ${chap.title}` : '';
      el.tbStepTitle.textContent = step.title;
      el.tbCount.textContent = `${state.currentIndex + 1} / ${steps.length}`;
      el.tbProgressFill.style.width = `${Math.round(((state.currentIndex + 1) / steps.length) * 100)}%`;

      el.dockPill.textContent = `${state.currentIndex + 1}단계 · ${actionLabel}`;
      el.dockInstruction.textContent = step.instruction;

      // 왜 하나요 / 팁
      const hasExtra = !!(step.why || step.tip);
      el.btnWhyToggle.hidden = !hasExtra;
      el.dockExtra.hidden = true;
      el.btnWhyToggle.setAttribute('aria-expanded', 'false');
      el.dockWhy.hidden = !step.why;
      el.dockWhy.querySelector('span').textContent = step.why || '';
      el.dockTip.hidden = !step.tip;
      el.dockTip.querySelector('span').textContent = step.tip || '';

      // 예시 프롬프트 복사 버튼
      el.btnCopyPrompt.hidden = !step.copyPrompt;

      // 액션 보조 영역
      el.dockHelper.innerHTML = '';
      el.dockHelper.hidden = true;
      if (step.action === 'type' && step.sampleText) {
        el.dockHelper.hidden = false;
        const fillBtn = document.createElement('button');
        fillBtn.type = 'button';
        fillBtn.className = 'btn sm pri';
        fillBtn.textContent = '✨ 예시 문장 바로 채우기';
        fillBtn.addEventListener('click', () => {
          const inp = document.getElementById('inlineTypeInput');
          if (inp) {
            inp.value = step.sampleText;
            inp.focus();
            toast('예시 문장을 채웠어요! [입력 완료]를 눌러 진행하세요.');
          }
        });
        el.dockHelper.appendChild(fillBtn);
      } else if (step.action === 'drag') {
        el.dockHelper.hidden = false;
        const chip = document.createElement('div');
        chip.className = 'drag-chip';
        chip.draggable = true;
        chip.textContent = `📄 ${step.dragLabel || '과일가게_계획서.md'}`;
        chip.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', step.dragLabel || 'file');
        });
        const altBtn = document.createElement('button');
        altBtn.type = 'button';
        altBtn.className = 'btn sm';
        altBtn.textContent = '클릭해서 바로 첨부하기';
        altBtn.addEventListener('click', () => {
          toast('파일이 첨부되었습니다!');
          goToStep(state.currentIndex + 1);
        });
        el.dockHelper.append(chip, altBtn);
      }

      // 네비게이션 버튼 상태
      el.btnPrev.disabled = state.currentIndex === 0;
      const needsAction = (step.action === 'click' || step.action === 'type' || step.action === 'drag') && !step.hotspot?.disabled;
      el.btnHint.hidden = !needsAction;
      el.btnNext.textContent = state.currentIndex === steps.length - 1
        ? '완료하기 🎉'
        : (needsAction ? '건너뛰기 →' : '다음 →');
      el.btnNext.classList.toggle('pri', !needsAction);
    }

    function goToStep(idx) {
      if (idx < 0) idx = 0;
      if (idx >= steps.length) {
        showView('complete');
        return;
      }
      state.currentIndex = idx;
      const step = steps[idx];

      // 전체 보기 해제
      el.btnZoomOut.setAttribute('aria-pressed', 'false');
      el.btnZoomOut.textContent = '🔍 전체';
      engine.forceFullView = false;

      engine.renderStep(step, steps, idx);
      renderDock(step);

      if (editor.active) {
        editor.syncFromStep();
      }
      persist();
    }

    function renderDrawer() {
      el.drawerBody.innerHTML = '';
      chapters.forEach((chap) => {
        const group = document.createElement('div');
        const title = document.createElement('p');
        title.className = 'dw-chap-title';
        title.textContent = `${chap.code} · ${chap.title}`;
        const ul = document.createElement('ul');
        ul.className = 'dw-list';

        steps.forEach((s, idx) => {
          if (s.chapter !== chap.id) return;
          const li = document.createElement('li');
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dw-item' + (idx === state.currentIndex ? ' current' : '');
          btn.innerHTML = `<span class="dw-dot">${idx + 1}</span><span>${s.title}</span>`;
          btn.addEventListener('click', () => {
            closeDrawer();
            goToStep(idx);
          });
          li.appendChild(btn);
          ul.appendChild(li);
        });
        group.append(title, ul);
        el.drawerBody.appendChild(group);
      });
    }

    function openDrawer() {
      renderDrawer();
      el.drawer.hidden = false;
      el.drawerBackdrop.hidden = false;
    }

    function closeDrawer() {
      el.drawer.hidden = true;
      el.drawerBackdrop.hidden = true;
    }

    // ---------- 이벤트 바인딩 ----------
    el.btnStart.addEventListener('click', () => {
      state.currentIndex = 0;
      showView('player');
    });
    el.btnHome.addEventListener('click', () => showView('intro'));
    el.btnDrawer.addEventListener('click', openDrawer);
    el.btnDrawerClose.addEventListener('click', closeDrawer);
    el.drawerBackdrop.addEventListener('click', closeDrawer);

    el.btnZoomOut.addEventListener('click', () => {
      const next = el.btnZoomOut.getAttribute('aria-pressed') !== 'true';
      el.btnZoomOut.setAttribute('aria-pressed', String(next));
      el.btnZoomOut.textContent = next ? '🔍 확대' : '🔍 전체';
      engine.setFullView(next);
    });

    el.btnLargeText.addEventListener('click', () => {
      state.largeText = !state.largeText;
      applyPrefs();
      persist();
    });
    el.btnReduceMotion.addEventListener('click', () => {
      state.reduceMotion = !state.reduceMotion;
      applyPrefs();
      persist();
    });
    el.btnToggleEditor.addEventListener('click', () => {
      editor.toggle();
      el.btnToggleEditor.setAttribute('aria-pressed', String(editor.active));
    });

    el.btnWhyToggle.addEventListener('click', () => {
      const open = el.dockExtra.hidden;
      el.dockExtra.hidden = !open;
      el.btnWhyToggle.setAttribute('aria-expanded', String(open));
    });

    el.btnCopyPrompt.addEventListener('click', () => {
      const step = steps[state.currentIndex];
      if (step && step.copyPrompt) {
        copyText(step.copyPrompt, '예시 요청문을 복사했습니다!');
      }
    });

    el.btnPrev.addEventListener('click', () => goToStep(state.currentIndex - 1));
    el.btnHint.addEventListener('click', () => {
      engine.showHint();
      toast('화살표 위치를 눌러보세요!');
    });
    el.btnNext.addEventListener('click', () => {
      goToStep(state.currentIndex + 1);
    });

    el.starterPromptText.textContent = data.starterPrompt;
    el.btnCopyStarter.addEventListener('click', () => {
      copyText(data.starterPrompt, '실습용 예시 프롬프트를 복사했습니다!');
    });
    el.btnRestart.addEventListener('click', () => {
      state.currentIndex = 0;
      showView('player');
    });
    el.btnBackHome.addEventListener('click', () => showView('intro'));

    // 키보드 단축키
    document.addEventListener('keydown', (e) => {
      if (el.viewPlayer.hidden) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); el.btnNext.click(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); el.btnPrev.click(); }
      else if (e.key === 'z' || e.key === 'Z') { e.preventDefault(); el.btnZoomOut.click(); }
      else if (e.key === 'Escape') {
        if (!el.drawer.hidden) closeDrawer();
      }
    });

    // 초기 진입
    applyPrefs();
    renderIntro();

    // ?edit=1 로 접속하면 바로 플레이어 + 편집기 열기
    if (isEditParam) {
      showView('player');
      editor.open();
      el.btnToggleEditor.setAttribute('aria-pressed', 'true');
      toast('좌표 편집기 모드로 열렸습니다. 이미지 위에서 드래그해 보세요!');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
