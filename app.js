document.addEventListener('DOMContentLoaded', () => {
    // === UI 요소 선택 ===
    const mainMenu = document.getElementById('main-menu');
    const studyScreen = document.getElementById('study-screen');
    const quizScreen = document.getElementById('quiz-screen');

    const btnStudy = document.getElementById('btn-study');
    const btnQuiz = document.getElementById('btn-quiz');
    const backBtns = document.querySelectorAll('.back-to-home');
    
    // 학습 모드 관련 UI
    const numberGrid = document.getElementById('number-grid');
    const studyTable = document.getElementById('study-table');
    const studyTitle = document.getElementById('study-title');
    const studyList = document.getElementById('study-list');
    const btnBackToNumbers = document.getElementById('btn-back-to-numbers');

    // 퀴즈 모드 관련 UI
    const quizQuestion = document.getElementById('quiz-question');
    const quizOptions = document.getElementById('quiz-options');
    const quizFeedback = document.getElementById('quiz-feedback');
    const starCountEl = document.getElementById('star-count');

    // === 상태 변수 ===
    let currentQuizAnswer = 0; // 현재 퀴즈 정답
    let stars = 0; // 모은 별(점수)

    // === 화면 전환 유틸리티 ===
    function showScreen(screen) {
        // 모든 화면 숨김
        mainMenu.classList.replace('view-active', 'view-hidden');
        studyScreen.classList.replace('view-active', 'view-hidden');
        quizScreen.classList.replace('view-active', 'view-hidden');
        
        // 대상 화면 표시 (CSS 애니메이션 zoomIn 발동)
        screen.classList.replace('view-hidden', 'view-active');
    }

    // 메인메뉴 -> 학습모드 클릭
    btnStudy.addEventListener('click', () => {
        showScreen(studyScreen);
        initStudyGrid();
    });

    // 메인메뉴 -> 퀴즈모드 클릭
    btnQuiz.addEventListener('click', () => {
        showScreen(quizScreen);
        stars = 0; // 퀴즈 진입 시 별 초기화
        starCountEl.textContent = stars;
        generateQuiz();
    });

    // [처음으로] 버튼들
    backBtns.forEach(btn => {
        btn.addEventListener('click', () => showScreen(mainMenu));
    });

    // === 1. 구구단 학습 모드 로직 ===
    function initStudyGrid() {
        numberGrid.innerHTML = '';
        studyTable.classList.add('hidden');
        numberGrid.classList.remove('hidden');

        // 2단부터 9단까지 카드 버튼 동적 생성
        for (let i = 2; i <= 9; i++) {
            const btn = document.createElement('div');
            btn.className = 'num-btn';
            btn.textContent = `${i}단`;
            btn.addEventListener('click', () => showStudyTable(i));
            numberGrid.appendChild(btn);
        }
    }

    function showStudyTable(dan) {
        numberGrid.classList.add('hidden'); // 격자 버튼 숨기기
        studyTable.classList.remove('hidden'); // 학습 표 보여주기
        
        studyTitle.textContent = `⭐ ${dan}단 외우기 ⭐`;
        studyTitle.style.fontSize = '2.5rem';
        studyTitle.style.color = 'var(--primary-color)';
        studyTitle.style.marginBottom = '15px';
        
        studyList.innerHTML = ''; // 기존 목록 지우기
        
        // n x 1 부터 n x 9 까지 리스트 채우기
        for (let i = 1; i <= 9; i++) {
            const item = document.createElement('div');
            item.className = 'study-item';
            item.innerHTML = `
                <span style="color:var(--secondary-color)">${dan}</span> 
                <span style="font-size:1.2rem">x</span> 
                <span style="color:var(--danger-color)">${i}</span> 
                = <span style="font-weight:bold; color:var(--primary-color); font-size:2.2rem;">${dan * i}</span>
            `;
            studyList.appendChild(item);
        }
    }

    // 다른 단을 고르러 가는 버튼
    btnBackToNumbers.addEventListener('click', initStudyGrid);

    // === 2. 구구단 퀴즈 모드 로직 ===
    function generateQuiz() {
        // UI 초기화 세팅
        quizFeedback.textContent = '';
        quizFeedback.className = 'feedback-text';
        quizOptions.innerHTML = '';
        quizOptions.parentElement.classList.remove('shake-anim');

        // 랜덤 문제 생성 (2단 ~ 9단 범위)
        const num1 = Math.floor(Math.random() * 8) + 2; 
        const num2 = Math.floor(Math.random() * 9) + 1;
        currentQuizAnswer = num1 * num2;
        
        // 문제 텍스트 화면에 표기
        quizQuestion.textContent = `${num1} x ${num2} = ?`;

        // 4지선다 보기 배열 생성
        let options = [currentQuizAnswer];
        
        // 그럴싸한 오답 3개 추가 루프
        while (options.length < 4) {
            let fakeOffset = Math.floor(Math.random() * 5) + 1;
            let fakeAns = Math.random() > 0.5 ? currentQuizAnswer + fakeOffset : currentQuizAnswer - fakeOffset;
            
            // 30% 확률로 다른 구구단 정답같이 헷갈리는 오답 넣기
            if(Math.random() > 0.7) {
                 fakeAns = num1 * (Math.floor(Math.random() * 9) + 1);
            }

            // 음수 제거 및 중복 오답이 안 들어가게 방지
            if (fakeAns > 0 && !options.includes(fakeAns)) {
                options.push(fakeAns);
            }
        }

        // 배열 요소들 랜덤하게 섞기
        options.sort(() => Math.random() - 0.5);

        // 섞은 랜덤 보기 화면 버튼으로 만들기
        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = opt;
            btn.addEventListener('click', () => checkAnswer(opt, btn));
            quizOptions.appendChild(btn);
        });
    }

    function checkAnswer(selected, btnEl) {
        const optionBtns = document.querySelectorAll('.option-btn');
        // 애니메이션 도중 다른 버튼이 잘못 눌리지 않도록 모든 버튼 잠금
        optionBtns.forEach(b => b.style.pointerEvents = 'none'); 

        if (selected === currentQuizAnswer) {
            // ==== 정답일 경우 ====
            btnEl.classList.add('correct');
            quizFeedback.textContent = '🎉 초특급 천재! 정답이에요! 🎉';
            quizFeedback.style.color = 'var(--success-color)';
            
            stars += 1;
            starCountEl.textContent = stars;

            fireConfetti(); // 화면 폭죽 터뜨리기
            
            if(stars > 0 && stars % 5 === 0) {
                 setTimeout(() => alert('🌟우와! 별을 5개나 모았어요! 대단해!🌟'), 600);
            }

            // 1.5초 후 다음 문제 등장
            setTimeout(generateQuiz, 1500); 

        } else {
            // ==== 오답일 경우 ====
            btnEl.classList.add('wrong');
            quizFeedback.textContent = '😅 실수할 수 있죠! 다시 풀어볼까요?';
            quizFeedback.style.color = 'var(--danger-color)';
            
            // 컨테이너가 심하게 좌우로 흔들리는(도리도리) CSS 애니메이션 발동
            quizOptions.parentElement.classList.remove('shake-anim');
            void quizOptions.parentElement.offsetWidth; // 브라우저 리플로우 강제 트리거 (애니메이션 재시작 트릭)
            quizOptions.parentElement.classList.add('shake-anim');

            // 1.5초 후 다시 선택할 수 있게 복구
            setTimeout(() => {
                optionBtns.forEach(b => b.style.pointerEvents = 'auto');
                btnEl.classList.remove('wrong');
                quizFeedback.textContent = '';
            }, 1500);
        }
    }

    // === 외부 라이브러리(canvas-confetti)를 활용한 화려한 축하 이펙트 ===
    function fireConfetti() {
        if(typeof confetti === 'function') {
            confetti({
                particleCount: 150, // 종이조각 개수 풍성하게
                spread: 80, // 넓게 퍼지도록
                origin: { y: 0.6 },
                // 테마에 맞는 화려한 컬러코드 배열 지정
                colors: ['#ff477e', '#00b4d8', '#ff9f1c', '#2dc653', '#ffffff']
            });
        }
    }
});
