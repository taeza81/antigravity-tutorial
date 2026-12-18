(function (global) {
  'use strict';

  const NS = (global.AGYTutorial = global.AGYTutorial || {});
  const cache = new Map();

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function appFrame(inner, opts) {
    const o = opts || {};
    const activeNav = o.activeNav || '';
    const projectLabel = o.projectLabel || '프로젝트 없음';
    const fileName = o.fileName || '';
    const showAux = !!o.showAux;
    const chatRight = showAux ? 1420 : 1920;

    const navItem = (y, icon, label, key) => {
      const isAct = activeNav === key;
      return `
        <rect x="18" y="${y}" width="244" height="46" rx="10" fill="${isAct ? '#26314a' : 'transparent'}"/>
        <text x="42" y="${y + 30}" font-size="20" fill="${isAct ? '#ffffff' : '#9aa4b8'}">${icon}</text>
        <text x="76" y="${y + 29}" font-size="18" font-weight="${isAct ? '700' : '500'}" fill="${isAct ? '#ffffff' : '#b8c0d0'}">${label}</text>
      `;
    };

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080" font-family="Noto Sans KR, Malgun Gothic, system-ui, sans-serif">
        <!-- 배경 -->
        <rect width="1920" height="1080" fill="#0f1219"/>

        <!-- 상단 타이틀 바 -->
        <rect width="1920" height="48" fill="#141822"/>
        <line x1="0" y1="48" x2="1920" y2="48" stroke="#242b3d" stroke-width="1.5"/>
        <circle cx="28" cy="24" r="8" fill="#ff5f57"/>
        <circle cx="54" cy="24" r="8" fill="#febc2e"/>
        <circle cx="80" cy="24" r="8" fill="#28c840"/>
        <text x="120" y="30" font-size="17" font-weight="700" fill="#e6eaf2">Antigravity</text>
        <rect x="230" y="12" width="176" height="24" rx="12" fill="#1e2433" stroke="#2f384e"/>
        <text x="318" y="29" text-anchor="middle" font-size="13" fill="#9aa4b8">📁 ${esc(projectLabel)}</text>

        <!-- 좌측 사이드바 -->
        <rect x="0" y="48" width="280" height="1032" fill="#151924"/>
        <line x1="280" y1="48" x2="280" y2="1080" stroke="#242b3d" stroke-width="1.5"/>

        <!-- New Conversation 버튼 -->
        <rect x="18" y="76" width="244" height="50" rx="12" fill="${activeNav === 'new' ? '#3b66f5' : '#1f45f0'}"/>
        <text x="140" y="108" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">＋ New Conversation</text>

        ${navItem(152, '📁', 'Projects', 'projects')}
        ${navItem(204, '⏰', 'Scheduled Tasks', 'tasks')}
        ${navItem(256, '🧩', 'Plugins', 'plugins')}

        <text x="30" y="348" font-size="13" font-weight="700" fill="#68738a">RECENT</text>
        <text x="30" y="384" font-size="15" fill="#7c879e">• 첫 번째 테스트 대화</text>

        <line x1="18" y1="980" x2="262" y2="980" stroke="#242b3d" stroke-width="1.5"/>
        ${navItem(996, '⚙️', 'Settings', 'settings')}

        <!-- 메인 컨텐츠 -->
        <g data-chat-right="${chatRight}">
          ${inner}
        </g>
      </svg>
    `;
  }

  function chatInputBox(opts) {
    const o = opts || {};
    const left = o.left || 480;
    const width = o.width || 1240;
    const text = o.text || '만들고 싶은 앱이나 궁금한 점을 편하게 적어 보세요...';
    const isPlaceholder = !o.text;
    const chip = o.chip || '';
    const model = o.model || 'Gemini 4 Neon';
    const sendX = left + width - 74;

    return `
      <rect x="${left}" y="838" width="${width}" height="176" rx="20" fill="#181d29" stroke="#303a52" stroke-width="2"/>
      ${chip ? `
        <rect x="${left + 22}" y="854" width="248" height="32" rx="8" fill="#25314d" stroke="#5c82ff"/>
        <text x="${left + 38}" y="875" font-size="15" font-weight="700" fill="#dce5ff">📄 ${esc(chip)}  ✕</text>
      ` : ''}
      <text x="${left + 24}" y="${chip ? 918 : 886}" font-size="20" fill="${isPlaceholder ? '#6c778f' : '#eef2fa'}">${esc(text.slice(0, 62))}</text>
      ${text.length > 62 ? `<text x="${left + 24}" y="${chip ? 948 : 918}" font-size="20" fill="#eef2fa">${esc(text.slice(62, 128))}</text>` : ''}
      <!-- 하단 툴바 -->
      <rect x="${left + 20}" y="958" width="230" height="40" rx="12" fill="#22293a" stroke="#35405a"/>
      <text x="${left + 135}" y="984" text-anchor="middle" font-size="16" font-weight="700" fill="#d9e0f0">✨ ${esc(model)} ▾</text>
      <rect x="${left + 266}" y="958" width="118" height="40" rx="12" fill="#202636"/>
      <text x="${left + 325}" y="984" text-anchor="middle" font-size="15" fill="#9aa4b8">📎 파일 첨부</text>
      <rect x="${left + 398}" y="958" width="90" height="40" rx="12" fill="#202636"/>
      <text x="${left + 443}" y="984" text-anchor="middle" font-size="15" fill="#9aa4b8">/ 명령</text>
      <!-- 전송 버튼 -->
      <rect x="${sendX}" y="948" width="56" height="52" rx="14" fill="${isPlaceholder ? '#2d364d' : '#ffd43b'}"/>
      <text x="${sendX + 28}" y="982" text-anchor="middle" font-size="24" font-weight="700" fill="${isPlaceholder ? '#7d88a1' : '#1b1a14'}">↑</text>
    `;
  }

  function auxFilesPane() {
    const files = [
      ['📄', 'index.html', '+142', '#5fd3ad'],
      ['🎨', 'style.css', '+218', '#5fd3ad'],
      ['⚡', 'app.js', '+196', '#5fd3ad'],
      ['🖼️', 'images/apple.png', 'AI 생성', '#ffd43b'],
      ['🖼️', 'images/banana.png', 'AI 생성', '#ffd43b'],
      ['🖼️', 'images/strawberry.png', 'AI 생성', '#ffd43b'],
      ['🖼️', 'images/grape.png', 'AI 생성', '#ffd43b'],
      ['🖼️', 'images/squirrel.png', 'AI 생성', '#ffd43b'],
    ];
    return `
      <rect x="1420" y="48" width="500" height="1032" fill="#131722"/>
      <line x1="1420" y1="48" x2="1420" y2="1080" stroke="#242b3d" stroke-width="1.5"/>
      <rect x="1442" y="70" width="146" height="36" rx="8" fill="#242d42"/>
      <text x="1515" y="94" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">Files Changed (8)</text>
      <text x="1636" y="94" font-size="15" fill="#7c879e">Artifacts</text>
      <text x="1742" y="94" font-size="15" fill="#7c879e">Terminals</text>
      <line x1="1442" y1="120" x2="1898" y2="120" stroke="#242b3d"/>
      ${files.map((f, i) => `
        <rect x="1442" y="${140 + i * 58}" width="456" height="48" rx="10" fill="${i === 0 ? '#1f2940' : '#181d2a'}"/>
        <text x="1464" y="${171 + i * 58}" font-size="20">${f[0]}</text>
        <text x="1500" y="${170 + i * 58}" font-size="17" font-weight="600" fill="#e5eaf5">${f[1]}</text>
        <text x="1876" y="${170 + i * 58}" text-anchor="end" font-size="14" font-weight="700" fill="${f[3]}">${f[2]}</text>
      `).join('')}
      <!-- AI 이미지 썸네일 미리보기 -->
      <rect x="1442" y="636" width="456" height="210" rx="14" fill="#181d2a" stroke="#2b344a"/>
      <text x="1466" y="670" font-size="15" font-weight="700" fill="#b8c0d0">생성된 AI 이미지 미리보기</text>
      <rect x="1466" y="690" width="94" height="94" rx="12" fill="#fff3e6"/><text x="1513" y="752" text-anchor="middle" font-size="48">🍎</text>
      <rect x="1572" y="690" width="94" height="94" rx="12" fill="#fffbe6"/><text x="1619" y="752" text-anchor="middle" font-size="48">🍌</text>
      <rect x="1678" y="690" width="94" height="94" rx="12" fill="#ffeef2"/><text x="1725" y="752" text-anchor="middle" font-size="48">🍓</text>
      <rect x="1784" y="690" width="94" height="94" rx="12" fill="#f3eeff"/><text x="1831" y="752" text-anchor="middle" font-size="48">🍇</text>
      <text x="1670" y="818" text-anchor="middle" font-size="13.5" fill="#7c879e">동화풍 화풍으로 통일된 5개 이미지 저장 완료</text>
    `;
  }

  const BUILDERS = {
    login(fileName) {
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080" font-family="Noto Sans KR, Malgun Gothic, system-ui, sans-serif">
          <rect width="1920" height="1080" fill="#0d1017"/>
          <circle cx="960" cy="360" r="360" fill="#1f45f0" opacity="0.12"/>
          <rect x="640" y="210" width="640" height="620" rx="28" fill="#161b26" stroke="#2a3347" stroke-width="2"/>
          <circle cx="960" cy="330" r="54" fill="#ffd43b"/>
          <text x="960" y="348" text-anchor="middle" font-size="44" font-weight="700" fill="#1b1a14">A</text>
          <text x="960" y="438" text-anchor="middle" font-size="38" font-weight="700" fill="#ffffff">Google Antigravity</text>
          <text x="960" y="484" text-anchor="middle" font-size="20" fill="#9aa4b8">말로 설명하면 함께 앱을 만들어 주는 AI 작업실</text>

          <!-- Sign in with Google -->
          <rect x="760" y="540" width="400" height="76" rx="16" fill="#ffffff"/>
          <text x="960" y="586" text-anchor="middle" font-size="22" font-weight="700" fill="#17161a">G  Google 계정으로 로그인</text>

          <text x="960" y="668" text-anchor="middle" font-size="16" fill="#7c879e">개인 Google 계정 및 학교(Google Workspace) 계정 모두 지원</text>
          <rect x="710" y="704" width="500" height="70" rx="12" fill="#1c2333" stroke="#2e3952"/>
          <text x="960" y="736" text-anchor="middle" font-size="15" fill="#cbd3e3">💡 처음 실행하면 브라우저 창이 열리며 로그인을 진행합니다.</text>
          <text x="960" y="758" text-anchor="middle" font-size="14" fill="#8b96ad">로그인 후 자동으로 Antigravity App으로 돌아와요.</text>
        </svg>
      `;
    },

    home(fileName) {
      return appFrame(`
        <text x="1100" y="390" text-anchor="middle" font-size="48" font-weight="700" fill="#ffffff">무엇을 함께 만들어 볼까요?</text>
        <text x="1100" y="444" text-anchor="middle" font-size="22" fill="#8f9ab0">왼쪽에서 폴더(Projects)를 열고 아래 대화창에 요청을 입력해 보세요.</text>
        ${chatInputBox({})}
      `, { fileName });
    },

    projects(fileName) {
      return appFrame(`
        <text x="360" y="152" font-size="38" font-weight="700" fill="#ffffff">Projects (내 작업 폴더)</text>
        <text x="360" y="194" font-size="19" fill="#8f9ab0">앱마다 전용 폴더를 열어두면 파일과 이미지가 깔끔하게 정리됩니다.</text>

        <rect x="1480" y="116" width="220" height="54" rx="12" fill="#ffd43b"/>
        <text x="1590" y="150" text-anchor="middle" font-size="19" font-weight="700" fill="#1b1a14">＋ Open Folder</text>

        <rect x="360" y="256" width="420" height="170" rx="18" fill="#171c28" stroke="#283147" stroke-width="2"/>
        <text x="392" y="314" font-size="28">📁</text>
        <text x="392" y="356" font-size="22" font-weight="700" fill="#e6eaf2">sample-quiz</text>
        <text x="392" y="390" font-size="15" fill="#7c879e">예시 폴더 · 3일 전</text>
      `, { activeNav: 'projects', fileName });
    },

    folderDialog(fileName) {
      return appFrame(`
        <rect x="280" y="48" width="1640" height="1032" fill="rgba(0,0,0,0.45)"/>
        <!-- Windows 폴더 선택 창 -->
        <rect x="520" y="210" width="880" height="630" rx="16" fill="#20242c" stroke="#454e61" stroke-width="2"/>
        <text x="556" y="258" font-size="20" font-weight="700" fill="#ffffff">폴더 선택</text>
        <rect x="556" y="284" width="808" height="44" rx="8" fill="#171a21" stroke="#363e4f"/>
        <text x="576" y="312" font-size="16" fill="#b8c0d0">내 PC  ›  바탕 화면  ›  수업앱</text>

        <!-- 폴더 목록 -->
        <rect x="556" y="354" width="808" height="58" rx="10" fill="#293a5e" stroke="#5c82ff" stroke-width="2"/>
        <text x="582" y="390" font-size="22">📁</text>
        <text x="622" y="390" font-size="19" font-weight="700" fill="#ffffff">fruit-shop-app</text>
        <text x="1334" y="389" text-anchor="end" font-size="14" fill="#b8d0ff">새 폴더</text>

        <rect x="556" y="424" width="808" height="54" rx="10" fill="transparent"/>
        <text x="582" y="458" font-size="22">📁</text>
        <text x="622" y="458" font-size="18" fill="#9aa4b8">기존-자료-보관</text>

        <!-- 하단 버튼 -->
        <rect x="556" y="760" width="440" height="48" rx="8" fill="#171a21" stroke="#363e4f"/>
        <text x="576" y="790" font-size="16" fill="#e6eaf2">폴더: fruit-shop-app</text>
        <rect x="1020" y="760" width="150" height="48" rx="10" fill="#2e3442"/>
        <text x="1095" y="790" text-anchor="middle" font-size="17" fill="#d0d6e2">취소</text>
        <rect x="1190" y="760" width="160" height="48" rx="10" fill="#1f45f0"/>
        <text x="1270" y="790" text-anchor="middle" font-size="17" font-weight="700" fill="#ffffff">폴더 선택</text>
      `, { activeNav: 'projects', fileName });
    },

    chatEmpty(fileName) {
      return appFrame(`
        <rect x="860" y="290" width="480" height="46" rx="23" fill="#172338" stroke="#36599c"/>
        <text x="1100" y="320" text-anchor="middle" font-size="17" font-weight="700" fill="#9ec0ff">📁 fruit-shop-app 폴더가 연결되었습니다</text>
        <text x="1100" y="406" text-anchor="middle" font-size="44" font-weight="700" fill="#ffffff">새 대화를 시작해 보세요</text>
        <text x="1100" y="454" text-anchor="middle" font-size="20" fill="#8f9ab0">아래 대화창에 만들고 싶은 수업 앱을 설명하거나 계획서(.md)를 올려주세요.</text>
        ${chatInputBox({})}
      `, { projectLabel: 'fruit-shop-app', activeNav: 'new', fileName });
    },

    chatAttached(fileName) {
      return appFrame(`
        <text x="1100" y="406" text-anchor="middle" font-size="40" font-weight="700" fill="#ffffff">계획서 파일이 첨부되었어요!</text>
        <text x="1100" y="454" text-anchor="middle" font-size="20" fill="#8f9ab0">이제 간단한 한 줄 요청을 적거나 바로 예시 문장을 입력해 보세요.</text>
        ${chatInputBox({ chip: '과일가게_계획서.md' })}
      `, { projectLabel: 'fruit-shop-app', activeNav: 'new', fileName });
    },

    chatTyped(fileName) {
      return appFrame(`
        <text x="1100" y="406" text-anchor="middle" font-size="40" font-weight="700" fill="#ffffff">요청 준비 완료!</text>
        <text x="1100" y="454" text-anchor="middle" font-size="20" fill="#8f9ab0">오른쪽 아래 노란색 전송 버튼(↑)을 누르면 Antigravity가 작업을 시작합니다.</text>
        ${chatInputBox({
          chip: '과일가게_계획서.md',
          text: '동화풍 AI 이미지(과일 4종·다람쥐)를 직접 만들고, 클릭·드래그·음성(TTS)·칭찬 효과가 있는 「우리 반 과일 가게 놀이」 웹앱을 만들어 줘!'
        })}
      `, { projectLabel: 'fruit-shop-app', activeNav: 'new', fileName });
    },

    working(fileName) {
      return appFrame(`
        <!-- 사용자 말풍선 -->
        <rect x="640" y="120" width="960" height="104" rx="18" fill="#1e2a45"/>
        <text x="676" y="164" font-size="19" fill="#eef2fa">동화풍 AI 이미지를 직접 만들고, 클릭·드래그·음성(TTS)이 있는</text>
        <text x="676" y="196" font-size="19" fill="#eef2fa">「우리 반 과일 가게 놀이」 웹앱을 만들어 줘!</text>

        <!-- AI 진행 카드 -->
        <rect x="440" y="270" width="980" height="440" rx="20" fill="#171c28" stroke="#2c364d" stroke-width="2"/>
        <text x="480" y="324" font-size="22" font-weight="700" fill="#ffd43b">⚡ Antigravity가 열심히 만들고 있어요...</text>

        <rect x="480" y="362" width="900" height="62" rx="12" fill="#1d2433"/>
        <text x="510" y="400" font-size="19" fill="#5fd3ad">✅ 1. 화면 구조 설계 완료 (index.html · style.css · app.js)</text>

        <rect x="480" y="442" width="900" height="62" rx="12" fill="#1d2433"/>
        <text x="510" y="480" font-size="19" fill="#5fd3ad">✅ 2. AI 이미지 생성 완료 (사과 · 바나나 · 딸기 · 포도 · 다람쥐)</text>

        <rect x="480" y="522" width="900" height="62" rx="12" fill="#232c42" stroke="#5c82ff"/>
        <text x="510" y="560" font-size="19" font-weight="700" fill="#ffffff">🔄 3. 터치·드래그·TTS 음성 인터랙션 코드 작성 중...</text>

        <rect x="480" y="616" width="900" height="16" rx="8" fill="#252e42"/>
        <rect x="480" y="616" width="660" height="16" rx="8" fill="#ffd43b"/>
        <text x="930" y="666" text-anchor="middle" font-size="16" fill="#8f9ab0">잠시 기다리시면 1~2분 안에 완성됩니다.</text>

        ${chatInputBox({})}
      `, { projectLabel: 'fruit-shop-app', fileName });
    },

    permission(fileName) {
      return appFrame(`
        <rect x="280" y="48" width="1640" height="1032" fill="rgba(0,0,0,0.45)"/>
        <rect x="640" y="340" width="640" height="350" rx="22" fill="#1a202e" stroke="#ffd43b" stroke-width="2.5"/>
        <text x="684" y="400" font-size="24" font-weight="700" fill="#ffd43b">🛡️ 실행 권한 확인 (Permission)</text>
        <text x="684" y="450" font-size="19" fill="#e6eaf2">Antigravity가 아래 작업을 실행하려고 합니다.</text>
        <rect x="684" y="478" width="552" height="72" rx="12" fill="#11151f" stroke="#2d374e"/>
        <text x="708" y="520" font-size="17" font-family="Consolas, monospace" fill="#9ec0ff">images/ 폴더 생성 및 결과 파일 저장</text>

        <rect x="820" y="590" width="160" height="54" rx="12" fill="#2a3142"/>
        <text x="900" y="624" text-anchor="middle" font-size="18" fill="#cbd3e3">Reject (거절)</text>
        <rect x="1000" y="590" width="190" height="54" rx="12" fill="#0a8f6a"/>
        <text x="1095" y="624" text-anchor="middle" font-size="18" font-weight="700" fill="#ffffff">Allow (허용)</text>
      `, { projectLabel: 'fruit-shop-app', fileName });
    },

    doneFiles(fileName) {
      return appFrame(`
        <!-- 완료 말풍선 -->
        <rect x="340" y="130" width="1020" height="390" rx="20" fill="#171c28" stroke="#0a8f6a" stroke-width="2"/>
        <text x="380" y="186" font-size="26" font-weight="700" fill="#5fd3ad">🎉 「우리 반 과일 가게 놀이」가 완성되었어요!</text>
        <text x="380" y="240" font-size="20" fill="#e6eaf2">• 동화풍 AI 이미지 5장을 images/ 폴더에 저장했습니다.</text>
        <text x="380" y="282" font-size="20" fill="#e6eaf2">• 과일을 누르면 이름이 표시되고 음성(TTS)으로 읽어줍니다.</text>
        <text x="380" y="324" font-size="20" fill="#e6eaf2">• 주문한 과일을 장바구니로 드래그(또는 클릭)해 담을 수 있어요.</text>
        <text x="380" y="366" font-size="20" fill="#e6eaf2">• 오른쪽 Files Changed에서 생성된 파일을 확인하거나,</text>
        <text x="380" y="400" font-size="20" fill="#e6eaf2">  폴더 안의 index.html을 더블 클릭해 바로 실행해 보세요!</text>
        <rect x="380" y="438" width="260" height="48" rx="12" fill="#1f45f0"/>
        <text x="510" y="469" text-anchor="middle" font-size="17" font-weight="700" fill="#ffffff">🌐 브라우저로 미리보기</text>

        ${auxFilesPane()}
        ${chatInputBox({ left: 340, width: 1020 })}
      `, { projectLabel: 'fruit-shop-app', showAux: true, fileName });
    },

    previewApp(fileName, improved) {
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080" font-family="Noto Sans KR, Malgun Gothic, system-ui, sans-serif">
          <!-- 브라우저 틀 -->
          <rect width="1920" height="1080" fill="#fffaf0"/>
          <rect width="1920" height="68" fill="#e9ecef"/>
          <circle cx="32" cy="34" r="9" fill="#ff5f57"/>
          <circle cx="62" cy="34" r="9" fill="#febc2e"/>
          <circle cx="92" cy="34" r="9" fill="#28c840"/>
          <rect x="160" y="14" width="1100" height="40" rx="20" fill="#ffffff" stroke="#ced4da"/>
          <text x="190" y="40" font-size="16" fill="#495057">🔒  fruit-shop-app / index.html — 우리 반 과일 가게 놀이</text>

          <!-- 앱 상단 배너 -->
          <rect x="0" y="68" width="1920" height="128" fill="#ffd43b"/>
          <text x="960" y="146" text-anchor="middle" font-size="${improved ? 56 : 44}" font-weight="700" fill="#1b1a14">🐿️ 우리 반 과일 가게 놀이</text>

          <!-- 다람쥐 주문 말풍선 -->
          <rect x="240" y="240" width="1440" height="126" rx="28" fill="#ffffff" stroke="#1b1a14" stroke-width="3.5"/>
          <text x="310" y="320" font-size="64">🐿️</text>
          <text x="410" y="314" font-size="${improved ? 36 : 28}" font-weight="700" fill="#1b1a14">“빨간 사과를 장바구니에 담아 주세요!”</text>
          <rect x="1480" y="274" width="160" height="58" rx="16" fill="#1f45f0"/>
          <text x="1560" y="311" text-anchor="middle" font-size="22" font-weight="700" fill="#ffffff">🔊 듣기</text>

          <!-- AI 생성 과일 카드 4종 -->
          ${[
            ['🍎', '사과', '#fff1e6', 240],
            ['🍌', '바나나', '#fffbe6', 610],
            ['🍓', '딸기', '#ffeef2', 980],
            ['🍇', '포도', '#f3eeff', 1350],
          ].map((c) => `
            <rect x="${c[3]}" y="416" width="330" height="310" rx="28" fill="${c[2]}" stroke="#1b1a14" stroke-width="3.5"/>
            <text x="${c[3] + 165}" y="576" text-anchor="middle" font-size="132">${c[0]}</text>
            <text x="${c[3] + 165}" y="672" text-anchor="middle" font-size="${improved ? 44 : 28}" font-weight="700" fill="#1b1a14">${c[1]}</text>
          `).join('')}

          <!-- 장바구니 드롭존 -->
          <rect x="520" y="786" width="880" height="220" rx="30" fill="#ffffff" stroke="#0a8f6a" stroke-width="4" stroke-dasharray="14 10"/>
          <text x="960" y="886" text-anchor="middle" font-size="68">🧺</text>
          <text x="960" y="952" text-anchor="middle" font-size="28" font-weight="700" fill="#0a8f6a">
            ${improved ? '✨ 참 잘했어요! 사과를 담았어요! ✨' : '과일을 여기로 끌어다 놓으세요 (또는 클릭)'}
          </text>

          ${improved ? `
            <text x="200" y="250" font-size="64">✨</text>
            <text x="1690" y="260" font-size="64">🎉</text>
            <text x="470" y="830" font-size="56">⭐</text>
            <text x="1420" y="830" font-size="56">🎊</text>
          ` : ''}
        </svg>
      `;
    },

    revisionChat(fileName) {
      return appFrame(`
        <rect x="440" y="240" width="1120" height="220" rx="20" fill="#171c28" stroke="#2c364d" stroke-width="2"/>
        <text x="480" y="300" font-size="24" font-weight="700" fill="#ffffff">마음에 안 드는 부분이 있나요?</text>
        <text x="480" y="348" font-size="20" fill="#9aa4b8">코드를 직접 고칠 필요 없이, 동료에게 부탁하듯 대화창에 적으면 됩니다.</text>
        <text x="480" y="392" font-size="19" fill="#ffd43b">예) “과일 이름 글자를 더 크게 키우고, 정답 시 별 폭죽 효과와 칭찬 음성을 넣어 줘!”</text>
        ${chatInputBox({
          text: '과일 이름 글자를 더 크게 키우고, 정답 시 별 폭죽 효과와 칭찬 음성을 넣어 줘!'
        })}
      `, { projectLabel: 'fruit-shop-app', fileName });
    },

    revisionDone(fileName) {
      return BUILDERS.previewApp(fileName, true);
    },

    explorer(fileName) {
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080" font-family="Noto Sans KR, Malgun Gothic, system-ui, sans-serif">
          <rect width="1920" height="1080" fill="#191c24"/>
          <rect x="260" y="130" width="1400" height="820" rx="18" fill="#20242e" stroke="#3c4559" stroke-width="2"/>
          <text x="304" y="184" font-size="22" font-weight="700" fill="#ffffff">📁 파일 탐색기 — fruit-shop-app</text>
          <rect x="304" y="212" width="1312" height="44" rx="8" fill="#151820" stroke="#323a4c"/>
          <text x="328" y="240" font-size="16" fill="#b8c0d0">내 PC  ›  바탕 화면  ›  수업앱  ›  fruit-shop-app</text>

          <rect x="340" y="290" width="1240" height="42" fill="transparent"/>
          <text x="364" y="318" font-size="15" font-weight="700" fill="#8b96ad">이름</text>
          <text x="980" y="318" font-size="15" font-weight="700" fill="#8b96ad">유형</text>
          <line x1="340" y1="332" x2="1580" y2="332" stroke="#323a4c"/>

          <rect x="340" y="344" width="1240" height="58" rx="10" fill="#293a5e" stroke="#ffd43b" stroke-width="2"/>
          <text x="368" y="382" font-size="24">🌐</text>
          <text x="412" y="381" font-size="20" font-weight="700" fill="#ffffff">index.html</text>
          <text x="980" y="381" font-size="17" fill="#cbd3e3">Chrome / Edge HTML 문서 (더블 클릭!)</text>

          ${[
            ['📁', 'images', 'AI 생성 이미지 폴더 (5개)', 416],
            ['🎨', 'style.css', '디자인 파일', 480],
            ['⚡', 'app.js', '동작 코드 파일', 544],
          ].map((r) => `
            <text x="368" y="${r[3] + 36}" font-size="22">${r[0]}</text>
            <text x="412" y="${r[3] + 36}" font-size="19" fill="#cbd3e3">${r[1]}</text>
            <text x="980" y="${r[3] + 36}" font-size="16" fill="#8b96ad">${r[2]}</text>
          `).join('')}
        </svg>
      `;
    },

    share(fileName) {
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080" font-family="Noto Sans KR, Malgun Gothic, system-ui, sans-serif">
          <rect width="1920" height="1080" fill="#0f1219"/>
          <text x="960" y="210" text-anchor="middle" font-size="48" font-weight="700" fill="#ffffff">완성한 웹앱, 수업에서 이렇게 활용해요!</text>
          <text x="960" y="264" text-anchor="middle" font-size="22" fill="#9aa4b8">상황에 맞게 두 가지 방법 중 편한 것을 고르세요.</text>

          <rect x="260" y="340" width="640" height="460" rx="28" fill="#171c28" stroke="#ffd43b" stroke-width="3"/>
          <text x="580" y="438" text-anchor="middle" font-size="76">💻</text>
          <text x="580" y="514" text-anchor="middle" font-size="32" font-weight="700" fill="#ffd43b">방법 1. 내 컴퓨터·전자칠판</text>
          <text x="580" y="576" text-anchor="middle" font-size="21" fill="#e6eaf2">폴더째 USB에 복사해서</text>
          <text x="580" y="614" text-anchor="middle" font-size="21" fill="#e6eaf2">index.html만 더블 클릭!</text>
          <text x="580" y="684" text-anchor="middle" font-size="18" fill="#5fd3ad">✓ 인터넷 없이도 100% 작동</text>
          <text x="580" y="720" text-anchor="middle" font-size="18" fill="#5fd3ad">✓ 별도 가입·업로드 불필요</text>

          <rect x="1020" y="340" width="640" height="460" rx="28" fill="#171c28" stroke="#5c82ff" stroke-width="3"/>
          <text x="1340" y="438" text-anchor="middle" font-size="76">🌐</text>
          <text x="1340" y="514" text-anchor="middle" font-size="32" font-weight="700" fill="#9ec0ff">방법 2. 링크로 공유 (GitHub Pages)</text>
          <text x="1340" y="576" text-anchor="middle" font-size="21" fill="#e6eaf2">GitHub에 무료로 올리면</text>
          <text x="1340" y="614" text-anchor="middle" font-size="21" fill="#e6eaf2">인터넷 주소(URL)가 생겨요!</text>
          <text x="1340" y="684" text-anchor="middle" font-size="18" fill="#9ec0ff">✓ 학생 태블릿·스마트폰 QR 접속</text>
          <text x="1340" y="720" text-anchor="middle" font-size="18" fill="#9ec0ff">✓ 동료 교사와 링크 하나로 공유</text>
        </svg>
      `;
    },
  };

  NS.MockScreens = {
    getDataUri(key, imagePath) {
      const fileName = (imagePath || '').split('/').pop() || `${key}.webp`;
      const cacheKey = `${key}|${fileName}`;
      if (cache.has(cacheKey)) return cache.get(cacheKey);
      const fn = BUILDERS[key] || BUILDERS.home;
      const svg = fn(fileName);
      const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      cache.set(cacheKey, uri);
      return uri;
    },
  };
})(window);
