'use client';

import { useState, useRef, useEffect } from 'react';

const BOOKLET_LABELS = {
  he: {
    introTitle: '📜 סיפור הפתיחה',
    stationsTitle: '🔐 תחנות חדר הבריחה',
    stationWord: 'תחנה',
    leadMember: 'בהובלת',
    emergencyHint: 'רמז חירום:',
    finalCodeLine: 'הקוד הסופי שלנו: ______________________',
    worksheetsTitle: '✏️ דפי עבודה ומשימות אישיות',
    worksheetFor: 'דף אישי עבור',
    ageWord: 'גיל',
    hostKeyTitle: '🔑 דף פתרונות למנחה המשחק (לתלוש לפני שמתחילים!)',
    stationAnswersTitle: 'פתרונות תחנות חדר הבריחה:',
    finalCodeLabel: 'הקוד הסופי:',
    worksheetAnswersTitle: 'פתרונות דפי העבודה:',
    onlineTab: '🎮 שחקו אונליין',
    printTab: '🖨️ חוברת להדפסה',
    printBtn: '🖨️ הדפס / PDF',
    soundOn: '🔊 צלילים',
    soundOff: '🔇 מושתק',
    startMission: '🚀 מתחילים במשימה!',
    progressLabel: 'הקוד שנאסף עד כה:',
    stationOf: 'מתוך',
    needHint: '💡 צריכים רמז?',
    hideHint: 'הסתר רמז',
    enterAnswerPlaceholder: 'הקלידו תשובה (מילה או ספרה)...',
    checkAnswer: 'בדוק תשובה ✓',
    wrongAnswer: 'כמעט! נסו שוב או לחצו על הרמז 😉',
    revealAnswer: 'נתקעתם? הצץ בפתרון (למנחה)',
    correctTitle: 'כל הכבוד! פיצחתם את התחנה! 🎉',
    collectedDigitLabel: 'הספרה שנאספה:',
    nextStation: 'לתחנה הבאה ⬅️',
    goToFinalLock: 'למנעול הסופי 🏆',
    finalLockPlaceholder: 'הקלידו את הקוד בן 4 הספרות',
    unlockVault: '🔓 פצח את הקוד!',
    wrongFinalCode: 'הקוד לא מדויק — בדקו שוב את הספרות שאספתם למעלה!',
    victoryTitle: '🏆 ניצחתם! פיצחתם את קוד החנוכה!',
    crackedCodeLabel: 'הקוד הסופי שפוצח:',
    playAgain: '🔄 שחקו שוב מהתחלה',
    viewWorksheetsBtn: '✏️ עבור לדפי העבודה / הדפסה',
  },
  en: {
    introTitle: '📜 Opening Story',
    stationsTitle: '🔐 Escape Room Stations',
    stationWord: 'Station',
    leadMember: 'Led by',
    emergencyHint: 'Emergency Hint:',
    finalCodeLine: 'Our Final Code: ______________________',
    worksheetsTitle: '✏️ Personal Worksheets & Activities',
    worksheetFor: 'Personal Worksheet for',
    ageWord: 'Age',
    hostKeyTitle: '🔑 Host Answer Key (Tear off before starting!)',
    stationAnswersTitle: 'Escape Room Station Answers:',
    finalCodeLabel: 'Final Code:',
    worksheetAnswersTitle: 'Worksheet Answers:',
    onlineTab: '🎮 Play Online',
    printTab: '🖨️ Print Booklet',
    printBtn: '🖨️ Print / PDF',
    soundOn: '🔊 Sound',
    soundOff: '🔇 Muted',
    startMission: '🚀 Start the Mission!',
    progressLabel: 'Collected Code:',
    stationOf: 'of',
    needHint: '💡 Need a Hint?',
    hideHint: 'Hide Hint',
    enterAnswerPlaceholder: 'Type your answer (word or digit)...'
    checkAnswer: 'Check Answer ✓',
    wrongAnswer: 'Not quite! Try again or check the hint 😉',
    revealAnswer: 'Stuck? Reveal Answer (Host)',
    correctTitle: 'Awesome! Station Cracked! 🎉',
    collectedDigitLabel: 'Digit Collected:',
    nextStation: 'Next Station ➡️',
    goToFinalLock: 'Go to Final Lock 🏆',
    finalLockPlaceholder: 'Enter the 4-digit code',
    unlockVault: '🔓 Unlock the Code!',
    wrongFinalCode: 'Not quite right — check the digits you collected above!',
    victoryTitle: '🏆 Victory! You Cracked the Hanukkah Code!',
    crackedCodeLabel: 'Final Code Cracked:',
    playAgain: '🔄 Play Again',
    viewWorksheetsBtn: '✏️ View Worksheets / Print Booklet',
  },
};

function getAgeBadge(age) {
  const num = Number(age);
  if (!age || isNaN(num) || num <= 0) return null;
  if (num <= 6) {
    return { label: '🧸 גיל הרך', classes: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40' };
  }
  if (num <= 12) {
    return { label: '🧩 יסודי', classes: 'bg-sky-500/20 text-sky-200 border-sky-400/40' };
  }
  return { label: '🧠 נוער ומבוגרים', classes: 'bg-purple-500/20 text-purple-200 border-purple-400/40' };
}

function MenorahIllustration() {
  const branches = [-48, -36, -24, -12, 0, 12, 24, 36, 48];
  return (
    <svg viewBox="0 0 140 75" className="w-32 h-20 mx-auto drop-shadow-[0_0_18px_rgba(251,191,36,0.85)]">
      <rect x="52" y="66" width="36" height="5" rx="2.5" fill="#FBBF24" />
      <rect x="67" y="24" width="6" height="44" rx="2" fill="#F59E0B" />
      {branches.map((offset, idx) => {
        const isShamash = offset === 0;
        const x = 70 + offset;
        const topY = isShamash ? 18 : 26;
        return (
          <g key={idx}>
            {!isShamash && (
              <path
                d={`M 70 52 Q ${70 + offset * 0.5} 52 ${x} ${topY + 8} L ${x} ${topY}`}
                fill="none"
                stroke="#FBBF24"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            )}
            <rect x={x - 3} y={topY - 2} width="6" height="4" rx="1" fill="#FDE68A" />
            <path
              d={`M ${x} ${topY - 13} C ${x + 4.5} ${topY - 7}, ${x + 3.5} ${topY - 3}, ${x} ${topY - 3} C ${x - 3.5} ${topY - 3}, ${x - 4.5} ${topY - 7}, ${x} ${topY - 13} Z`}
              fill="#FEF08A"
              className={idx % 2 === 0 ? 'candle-flame' : 'candle-flame-delay'}
            />
          </g>
        );
      })}
    </svg>
  );
}

function DreidelIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 80 100" className={`w-16 h-20 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)] ${className}`}>
      <rect x="36" y="6" width="8" height="16" rx="3" fill="#F59E0B" />
      <path d="M 16 22 L 64 22 L 64 58 L 40 88 L 16 58 Z" fill="url(#dreidelGrad)" stroke="#FDE68A" strokeWidth="2.5" />
      <defs>
        <linearGradient id="dreidelGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
      </defs>
      <text x="40" y="52" textAnchor="middle" fill="#FDE047" fontSize="24" fontWeight="900">
        נ
      </text>
    </svg>
  );
}

function MaccabeeShieldIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 80 90" className={`w-16 h-20 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)] ${className}`}>
      <path
        d="M 40 6 L 70 18 L 66 54 C 63 70 40 84 40 84 C 40 84 17 70 14 54 L 10 18 Z"
        fill="url(#shieldGrad)"
        stroke="#FCD34D"
        strokeWidth="3"
      />
      <defs>
        <linearGradient id="shieldGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
      </defs>
      <polygon points="40,24 52,46 28,46" fill="none" stroke="#FEF08A" strokeWidth="2.5" />
      <polygon points="40,54 52,32 28,32" fill="none" stroke="#FEF08A" strokeWidth="2.5" />
    </svg>
  );
}

export default function Home() {
  const [familyName, setFamilyName] = useState('');
  const [members, setMembers] = useState([
    { name: '', age: '', gender: 'male' },
    { name: '', age: '', gender: 'female' },
  ]);
  const [activityType, setActivityType] = useState('both');
  const [style, setStyle] = useState('funny');
  const [language, setLanguage] = useState('he');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  // מצבי משחק אינטראקטיבי אונליין
  const [viewMode, setViewMode] = useState('online');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [gameStep, setGameStep] = useState(0);
  const [answerInput, setAnswerInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [stationSolved, setStationSolved] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [revealedAnswer, setRevealedAnswer] = useState(false);
  const [collectedDigits, setCollectedDigits] = useState({});
  const [finalCodeInput, setFinalCodeInput] = useState('');
  const [finalError, setFinalError] = useState('');

  const resultRef = useRef(null);
  const audioCtxRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const confettiParticlesRef = useRef([]);
  const confettiFrameRef = useRef(null);

  // ניקוי אנימציות וסאונד בעזיבת הדף
  useEffect(() => {
    return () => {
      if (confettiFrameRef.current) cancelAnimationFrame(confettiFrameRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // מנוע צלילים מובנה (ללא קבצי שמע חיצוניים)
  const playSound = (type) => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;

      const playTone = (freq, startOffset, duration, waveType = 'sine', volume = 0.14) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = waveType;
        osc.frequency.setValueAtTime(freq, now + startOffset);

        gain.gain.setValueAtTime(0.001, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(volume, now + startOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + duration + 0.02);
      };

      if (type === 'start') {
        playTone(440, 0, 0.12, 'triangle', 0.12);
        playTone(659.25, 0.1, 0.22, 'triangle', 0.14);
      } else if (type === 'correct') {
        playTone(523.25, 0, 0.14, 'triangle', 0.14);
        playTone(659.25, 0.09, 0.14, 'triangle', 0.14);
        playTone(783.99, 0.18, 0.28, 'sine', 0.16);
      } else if (type === 'wrong') {
        playTone(230, 0, 0.14, 'triangle', 0.12);
        playTone(175, 0.12, 0.22, 'triangle', 0.12);
      } else if (type === 'victory') {
        // מנגינת ניצחון חגיגית + אקורד סיום
        const fanfare = [
          { f: 523.25, t: 0.0, d: 0.15 },
          { f: 659.25, t: 0.12, d: 0.15 },
          { f: 783.99, t: 0.24, d: 0.15 },
          { f: 1046.5, t: 0.36, d: 0.28 },
          { f: 783.99, t: 0.56, d: 0.14 },
          { f: 1046.5, t: 0.68, d: 0.65 },
        ];
        fanfare.forEach((n) => playTone(n.f, n.t, n.d, 'triangle', 0.15));
        // אקורד ליווי בסוף
        playTone(523.25, 0.68, 0.65, 'sine', 0.09);
        playTone(659.25, 0.68, 0.65, 'sine', 0.09);
      }
    } catch {
      // התעלם בשקט אם הדפדפן חוסם שמע
    }
  };

  // מנוע קונפטי חגיגי על Canvas
  const triggerConfetti = (intensity = 'small') => {
    if (typeof window === 'undefined') return;
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors = ['#FBBF24', '#FDE047', '#38BDF8', '#34D399', '#F472B6', '#FFFFFF', '#F59E0B'];

    const spawnBurst = (count, originX, originY, spread) => {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * spread;
        const speed = 7 + Math.random() * 11;
        confettiParticlesRef.current.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 3,
          size: 6 + Math.random() * 7,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 14,
          shape: Math.random() > 0.35 ? 'rect' : 'circle',
          gravity: 0.24 + Math.random() * 0.12,
          drag: 0.985,
          opacity: 1,
        });
      }
    };

    if (intensity === 'big') {
      spawnBurst(90, canvas.width * 0.5, canvas.height * 0.55, Math.PI * 1.1);
      spawnBurst(55, canvas.width * 0.18, canvas.height * 0.65, Math.PI * 0.8);
      spawnBurst(55, canvas.width * 0.82, canvas.height * 0.65, Math.PI * 0.8);

      setTimeout(() => {
        if (!confettiCanvasRef.current) return;
        spawnBurst(80, canvas.width * 0.35, canvas.height * 0.45, Math.PI * 1.2);
        spawnBurst(80, canvas.width * 0.65, canvas.height * 0.45, Math.PI * 1.2);
      }, 380);
    } else {
      spawnBurst(55, canvas.width * 0.5, canvas.height * 0.55, Math.PI * 0.9);
    }

    if (confettiFrameRef.current) return;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      confettiParticlesRef.current = confettiParticlesRef.current.filter((p) => {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        if (p.y > canvas.height * 0.85) {
          p.opacity -= 0.03;
        }

        if (p.opacity <= 0 || p.y > canvas.height + 40) return false;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return true;
      });

      if (confettiParticlesRef.current.length > 0) {
        confettiFrameRef.current = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiFrameRef.current = null;
      }
    };

    confettiFrameRef.current = requestAnimationFrame(animate);
  };

  const resetOnlineGame = () => {
    setGameStep(0);
    setAnswerInput('');
    setShowHint(false);
    setStationSolved(false);
    setFeedbackError('');
    setWrongAttempts(0);
    setRevealedAnswer(false);
    setCollectedDigits({});
    setFinalCodeInput('');
    setFinalError('');
  };

  const addMember = () => {
    if (members.length < 10) {
      setMembers([...members, { name: '', age: '', gender: 'male' }]);
    }
  };

  const removeMember = (index) => {
    if (members.length > 1) {
      setMembers(members.filter((_, i) => i !== index));
    }
  };

  const updateMember = (index, field, value) => {
    const updated = [...members];
    updated[index][field] = value;
    setMembers(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validMembers = members.filter((m) => m.name.trim() && m.age !== '');
    if (validMembers.length === 0) {
      setError('יש להזין לפחות שם וגיל אחד כדי להתחיל.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          familyName,
          members: validMembers.map((m) => ({
            name: m.name.trim(),
            age: Number(m.age),
            gender: m.gender,
          })),
          activityType,
          style,
          language,
        }),
      });

      const rawResponse = await res.text();
      let data;
      try {
        data = JSON.parse(rawResponse);
      } catch {
        throw new Error('השרת התעכב לרגע ביצירת החוברת. לחצו שוב על הכפתור וננסה מיד!');
      }

      if (!res.ok) throw new Error(data.error || 'שגיאה ביצירת החוברת');

      const nextResult = { ...data, lang: language };
      setResult(nextResult);
      resetOnlineGame();
      setViewMode(nextResult.stations?.length > 0 ? 'online' : 'print');

      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const t = result ? BOOKLET_LABELS[result.lang || 'he'] : BOOKLET_LABELS.he;
  const isResultEnglish = result?.lang === 'en';
  const stations = result?.stations || [];
  const hasStations = stations.length > 0;
  const currentStationIdx = gameStep - 1;
  const currentStation =
    gameStep >= 1 && gameStep <= stations.length ? stations[currentStationIdx] : null;

  const getExpectedStationAnswer = (station, idx) => {
    const list = result?.host_key?.station_answers || [];
    const found =
      list.find((item) => Number(item.station_number) === Number(station?.number)) || list[idx];
    return found || { answer: '', explanation: '' };
  };

  const handleCheckStationAnswer = (e) => {
    e.preventDefault();
    if (!currentStation) return;

    const expectedObj = getExpectedStationAnswer(currentStation, currentStationIdx);
    const expected = String(expectedObj.answer || '').trim();
    const cleanedInput = answerInput.trim();

    if (!cleanedInput) return;

const wordMatch = String(expectedObj.explanation || '').match(
   /(?:Answer word|מילת התשובה היא)\s+"([^"]+)"/
 );
 const expectedWord = wordMatch ? wordMatch[1].trim() : '';
 const normalizedInput = cleanedInput.replace(/['".,!?]/g, '').toLowerCase();
 const isCorrect =
   cleanedInput === expected ||
   (expectedWord && normalizedInput === expectedWord.toLowerCase());

 if (isCorrect) {      setStationSolved(true);
      setFeedbackError('');
      setCollectedDigits((prev) => ({
        ...prev,
        [currentStation.number]: expected,
      }));
      playSound('correct');
      triggerConfetti('small');
    } else {
      setWrongAttempts((prev) => prev + 1);
      setFeedbackError(t.wrongAnswer);
      playSound('wrong');
    }
  };

  const handleGoToNextStep = () => {
    setGameStep((prev) => prev + 1);
    setAnswerInput('');
    setShowHint(false);
    setStationSolved(false);
    setFeedbackError('');
    setWrongAttempts(0);
    setRevealedAnswer(false);
  };

  const handleCheckFinalCode = (e) => {
    e.preventDefault();
    const expectedCode = String(result?.host_key?.final_code || '').trim();
    const reversedCode = expectedCode.split('').reverse().join('');
    const cleaned = finalCodeInput.replace(/\s+/g, '').trim();

    if (!cleaned) return;

    if (cleaned === expectedCode || (!isResultEnglish && cleaned === reversedCode)) {
      setFinalError('');
      setGameStep(stations.length + 2);
      playSound('victory');
      triggerConfetti('big');
    } else {
      setFinalError(t.wrongFinalCode);
      playSound('wrong');
    }
  };

  return (
    <main className="relative min-h-screen bg-[#070b1e] text-white overflow-x-hidden flex flex-col justify-between">
      {/* שכבת קונפטי מרחפת מעל המסך (מוסתרת בהדפסה) */}
      <canvas
        ref={confettiCanvasRef}
        className="no-print fixed inset-0 pointer-events-none z-50"
      />

      {/* --- שכבות רקע קבועות עשירות לכל העמוד (מוסתרות בהדפסה) --- */}
      <div className="no-print fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-85 brightness-110 contrast-105"
          style={{ backgroundImage: "url('/images/maccabees-bg.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070b1e]/55 via-[#0b1336]/25 to-[#060919]/50" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(7,11,30,0.45)_100%)]" />

        <span className="spark-1 absolute bottom-20 right-[12%] w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#fbbf24]" />
        <span className="spark-2 absolute bottom-32 left-[15%] w-2.5 h-2.5 rounded-full bg-yellow-200 shadow-[0_0_12px_#fde047]" />
        <span className="spark-3 absolute bottom-16 right-[25%] w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
        <span className="spark-1 absolute bottom-40 left-[28%] w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#fbbf24]" />
      </div>

      {/* --- תוכן האתר --- */}
      <div className="relative z-10 flex-1 pb-12">
        <div className="no-print">
          {/* Hero Section חגיגי */}
          <section className="relative pt-10 pb-20 px-4 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-[#070b1e]/60 via-transparent to-transparent" />

            <div className="hidden lg:block absolute top-14 right-14 float-slow opacity-90">
              <MaccabeeShieldIllustration />
            </div>
            <div className="hidden lg:block absolute top-14 left-14 spin-dreidel opacity-90">
              <DreidelIllustration />
            </div>

            <div className="relative max-w-3xl mx-auto text-center space-y-4">
              <MenorahIllustration />

              <div className="inline-flex items-center gap-2 bg-amber-400/15 backdrop-blur-md border border-amber-300/40 text-amber-200 text-sm font-bold px-4 py-1.5 rounded-full shadow-[0_0_20px_rgba(251,191,36,0.2)]">
                <span>🛡️ גבורת המכבים ואור החנוכה</span>
                <span>•</span>
                <span>משחק אונליין או הדפסה מידית</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
                חדר בריחה ודפי עבודה לחנוכה{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-yellow-200 to-amber-400">
                  בכיכוב בני הבית
                </span>
              </h1>

              <p className="text-lg text-indigo-100/90 max-w-xl mx-auto leading-relaxed">
                הזינו את שמות, מגדר וגילאי המשפחה, וקבלו תוך שניות פעילות חנוכה מותאמת לכל גיל – למשחק אינטראקטיבי באתר או להדפסה מידית.
              </p>
            </div>
          </section>

          {/* כרטיס הטופס המרכזי */}
          <section className="max-w-2xl mx-auto -mt-8 px-4">
            <form
              onSubmit={handleSubmit}
              className="bg-[#0f173a]/90 backdrop-blur-xl rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.65)] border-2 border-amber-400/40 p-6 md:p-9 space-y-7"
            >
              {/* בחירת שפת החוברת */}
              <div>
                <label className="block text-sm font-bold text-amber-200 mb-2">
                  שפת הפעילות (Output Language)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setLanguage('he')}
                    className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl font-bold border-2 transition-all cursor-pointer ${
                      language === 'he'
                        ? 'bg-gradient-to-l from-amber-500 to-amber-400 text-slate-950 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.4)] scale-[1.01]'
                        : 'bg-[#16204d]/80 text-indigo-100 border-indigo-400/30 hover:border-amber-400/60'
                    }`}
                  >
                    <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-950 text-amber-300 font-black">אב</span>
                    <span>עברית</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl font-bold border-2 transition-all cursor-pointer ${
                      language === 'en'
                        ? 'bg-gradient-to-l from-amber-500 to-amber-400 text-slate-950 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.4)] scale-[1.01]'
                        : 'bg-[#16204d]/80 text-indigo-100 border-indigo-400/30 hover:border-amber-400/60'
                    }`}
                  >
                    <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-950 text-amber-300 font-black">EN</span>
                    <span>English</span>
                  </button>
                </div>
              </div>

              {/* שם משפחה */}
              <div>
                <label className="block text-sm font-bold text-amber-200 mb-1.5">
                  שם המשפחה (אופציונלי)
                </label>
                <input
                  type="text"
                  placeholder={language === 'en' ? 'e.g., The Cohen Family' : 'למשל: משפחת כהן'}
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  className="w-full rounded-2xl border border-indigo-400/35 bg-[#16204d]/90 text-white placeholder-indigo-300/50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition"
                />
              </div>

              {/* רשימת בני הבית עם בחירת זכר/נקבה ותגיות גיל */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-amber-200">בני הבית המשתתפים</label>
                  <span className="text-xs text-indigo-200/80">
                    {language === 'en' ? 'מומלץ לכתוב שמות באנגלית' : 'בחרו זכר/נקבה לפנייה מדויקת'}
                  </span>
                </div>

                <div className="space-y-3">
                  {members.map((member, index) => {
                    const ageBadge = getAgeBadge(member.age);
                    return (
                      <div
                        key={index}
                        className="flex flex-wrap sm:flex-nowrap gap-2 items-center bg-[#16204d]/70 p-2.5 rounded-2xl border border-indigo-400/25"
                      >
                        <input
                          type="text"
                          placeholder={
                            language === 'en'
                              ? `Participant ${index + 1} (e.g., Kerem)`
                              : `שם משתתף ${index + 1}`
                          }
                          value={member.name}
                          onChange={(e) => updateMember(index, 'name', e.target.value)}
                          className="flex-1 min-w-[120px] rounded-xl border border-indigo-400/30 bg-[#0b112e] text-white placeholder-indigo-300/45 px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />

                        {/* מתג בחירת זכר / נקבה */}
                        <div className="flex rounded-xl border border-indigo-400/30 bg-[#0b112e] p-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateMember(index, 'gender', 'male')}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                              member.gender === 'male'
                                ? 'bg-sky-400 text-slate-950 shadow-sm'
                                : 'text-indigo-200/70 hover:text-white'
                            }`}
                          >
                            זכר
                          </button>
                          <button
                            type="button"
                            onClick={() => updateMember(index, 'gender', 'female')}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                              member.gender === 'female'
                                ? 'bg-pink-400 text-slate-950 shadow-sm'
                                : 'text-indigo-200/70 hover:text-white'
                            }`}
                          >
                            נקבה
                          </button>
                        </div>

                        <input
                          type="number"
                          min="1"
                          max="120"
                          placeholder="גיל"
                          value={member.age}
                          onChange={(e) => updateMember(index, 'age', e.target.value)}
                          className="w-16 rounded-xl border border-indigo-400/30 bg-[#0b112e] text-white placeholder-indigo-300/45 px-2 py-2 text-center font-bold focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />

                        {ageBadge && (
                          <span
                            className={`text-xs font-bold px-2.5 py-1.5 rounded-xl border whitespace-nowrap ${ageBadge.classes}`}
                          >
                            {ageBadge.label}
                          </span>
                        )}

                        {members.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeMember(index)}
                            className="text-indigo-300 hover:text-red-400 hover:bg-red-500/15 rounded-lg px-2 py-1 text-base font-bold transition cursor-pointer"
                            title="הסר משתתף"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {members.length < 10 && (
                  <button
                    type="button"
                    onClick={addMember}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-amber-300 hover:text-amber-200 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 px-4 py-2 rounded-xl transition cursor-pointer"
                  >
                    <span>+</span>
                    <span>הוסף משתתף נוסף</span>
                  </button>
                )}
              </div>

              {/* כרטיסיות בחירה לסוג הפעילות */}
              <div>
                <label className="block text-sm font-bold text-amber-200 mb-2">
                  מה תרצו ליצור?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'both',
                      icon: '🎁',
                      title: 'החבילה המלאה',
                      desc: 'חדר בריחה + דפי עבודה',
                    },
                    {
                      id: 'escape_room',
                      icon: '🔐',
                      title: 'חדר בריחה',
                      desc: '4 תחנות אונליין או בהדפסה',
                    },
                    {
                      id: 'worksheets',
                      icon: '✏️',
                      title: 'דפי עבודה',
                      desc: 'דף אישי לכל משתתף',
                    },
                  ].map((item) => {
                    const selected = activityType === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActivityType(item.id)}
                        className={`text-right p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                          selected
                            ? 'bg-amber-400/20 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.2)]'
                            : 'bg-[#16204d]/70 border-indigo-400/25 hover:border-amber-400/50'
                        }`}
                      >
                        <div className="text-2xl mb-1">{item.icon}</div>
                        <div className="font-black text-sm text-white">{item.title}</div>
                        <div className="text-xs text-indigo-200/80 mt-0.5">{item.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* כרטיסיות בחירה לאווירה וסגנון */}
              <div>
                <label className="block text-sm font-bold text-amber-200 mb-2">
                  אווירה וסגנון הסיפור
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      id: 'funny',
                      icon: '😂',
                      title: 'קליל ומצחיק',
                      desc: 'הומור משפחתי וסופגניות',
                    },
                    {
                      id: 'adventure',
                      icon: '⚔️',
                      title: 'הרפתקה ומסתורין',
                      desc: 'תעלומה בלשית ברוח המכבים',
                    },
                  ].map((item) => {
                    const selected = style === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setStyle(item.id)}
                        className={`text-right p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                          selected
                            ? 'bg-indigo-500/30 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.2)]'
                            : 'bg-[#16204d]/70 border-indigo-400/25 hover:border-amber-400/50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{item.icon}</span>
                          <span className="font-black text-sm text-white">{item.title}</span>
                        </div>
                        <div className="text-xs text-indigo-200/80 mt-1">{item.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-400/50 text-red-200 px-4 py-3 rounded-2xl text-sm font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-shimmer w-full bg-gradient-to-l from-amber-500 via-yellow-300 to-amber-500 disabled:from-slate-600 disabled:to-slate-600 text-slate-950 font-black text-lg py-4 rounded-2xl shadow-[0_0_30px_rgba(251,191,36,0.45)] transition-all transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                {loading
                  ? 'מדליק את לפיד המכבים ויוצר את הפעילות... ⏳'
                  : language === 'en'
                  ? 'צור פעילות חנוכה באנגלית ✨'
                  : 'צור לנו פעילות חנוכה אישית ✨'}
              </button>
            </form>

            {/* רצועת אלמנטים ויזואליים מאוירים */}
            {!result && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10 text-center">
                <div className="bg-[#0f173a]/85 backdrop-blur-md border border-amber-400/30 rounded-2xl p-5 shadow-lg hover:border-amber-400/70 transition">
                  <div className="flex justify-center mb-2">
                    <MaccabeeShieldIllustration className="w-12 h-14 float-slow" />
                  </div>
                  <h3 className="font-black text-amber-300 text-sm">1. מותאם לכל בן משפחה</h3>
                  <p className="text-xs text-indigo-100/80 mt-1">
                    פנייה מדויקת בזכר או נקבה ורמת קושי שתפורה בדיוק לגיל של כל אחד.
                  </p>
                </div>

                <div className="bg-[#0f173a]/85 backdrop-blur-md border border-amber-400/30 rounded-2xl p-5 shadow-lg hover:border-amber-400/70 transition">
                  <div className="flex justify-center mb-2">
                    <DreidelIllustration className="w-12 h-14 spin-dreidel" />
                  </div>
                  <h3 className="font-black text-amber-300 text-sm">2. משחק אונליין אינטראקטיבי</h3>
                  <p className="text-xs text-indigo-100/80 mt-1">
                    עונים על החידות ישירות באתר תחנה אחר תחנה עם צלילים, קונפטי ופיצוח הקוד!
                  </p>
                </div>

                <div className="bg-[#0f173a]/85 backdrop-blur-md border border-amber-400/30 rounded-2xl p-5 shadow-lg hover:border-amber-400/70 transition">
                  <div className="text-4xl mb-3 mt-1">🖨️✨</div>
                  <h3 className="font-black text-amber-300 text-sm">3. או מדפיסים בלחיצה</h3>
                  <p className="text-xs text-indigo-100/80 mt-1">
                    מעדיפים נייר ועט? עברו לתצוגת הדפסה נקייה עם דפי עבודה ודף פתרונות.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* --- אזור התוצר (מצב אונליין + מצב הדפסה) --- */}
        {result && (
          <section ref={resultRef} className="max-w-3xl mx-auto mt-10 px-4">
            {/* סרגל עליון למעבר בין אונליין, הדפסה וצלילים */}
            <div className="no-print flex flex-wrap justify-between items-center gap-3 bg-[#0f173a]/95 backdrop-blur-md border-2 border-amber-400/50 text-white p-3.5 rounded-2xl shadow-xl mb-6">
              {hasStations ? (
                <div className="flex bg-[#070b1e] p-1 rounded-xl border border-indigo-400/30">
                  <button
                    type="button"
                    onClick={() => setViewMode('online')}
                    className={`px-4 py-2 rounded-lg text-sm font-black transition cursor-pointer ${
                      viewMode === 'online'
                        ? 'bg-gradient-to-l from-amber-500 to-yellow-400 text-slate-950 shadow'
                        : 'text-indigo-200 hover:text-white'
                    }`}
                  >
                    {t.onlineTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('print')}
                    className={`px-4 py-2 rounded-lg text-sm font-black transition cursor-pointer ${
                      viewMode === 'print'
                        ? 'bg-gradient-to-l from-amber-500 to-yellow-400 text-slate-950 shadow'
                        : 'text-indigo-200 hover:text-white'
                    }`}
                  >
                    {t.printTab}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-2">
                  <span className="text-2xl">🎉</span>
                  <span className="font-bold text-amber-200">דפי העבודה שלכם מוכנים!</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                {hasStations && viewMode === 'online' && (
                  <button
                    type="button"
                    onClick={() => setSoundEnabled((prev) => !prev)}
                    className={`text-sm font-bold px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
                      soundEnabled
                        ? 'bg-[#16204d] border-indigo-400/40 text-amber-200 hover:border-amber-400/70'
                        : 'bg-slate-800/80 border-slate-600 text-slate-400 hover:text-white'
                    }`}
                    title={soundEnabled ? t.soundOn : t.soundOff}
                  >
                    {soundEnabled ? t.soundOn : t.soundOff}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm px-5 py-2.5 rounded-xl shadow transition cursor-pointer"
                >
                  {t.printBtn}
                </button>
              </div>
            </div>

            {/* ================= מצב 1: משחק אינטראקטיבי אונליין (מוסתר בהדפסה) ================= */}
            {hasStations && viewMode === 'online' && (
              <div
                dir={isResultEnglish ? 'ltr' : 'rtl'}
                className={`no-print bg-[#0f173a]/95 backdrop-blur-xl border-2 border-amber-400/60 rounded-3xl p-6 md:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.75)] space-y-6 ${
                  isResultEnglish ? 'text-left' : 'text-right'
                }`}
              >
                {/* פס התקדמות וספרות הקוד שנאספו */}
                {gameStep > 0 && gameStep <= stations.length + 1 && (
                  <div className="bg-[#070b1e]/80 border border-indigo-400/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="text-sm font-bold text-amber-200">{t.progressLabel}</div>
                    <div className="flex items-center gap-2.5">
                      {stations.map((st) => {
                        const digit = collectedDigits[st.number];
                        const isCurrent = gameStep === st.number;
                        return (
                          <div key={st.number} className="flex flex-col items-center gap-1">
                            <div
                              className={`w-11 h-12 rounded-xl flex items-center justify-center text-xl font-black border-2 transition-all ${
                                digit
                                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.35)]'
                                  : isCurrent
                                  ? 'bg-amber-400/20 border-amber-400 text-amber-300 animate-pulse'
                                  : 'bg-[#16204d]/60 border-indigo-400/30 text-indigo-300/40'
                              }`}
                            >
                              {digit || '?'}
                            </div>
                            <span className="text-[11px] text-indigo-200/70">
                              {t.stationWord} {st.number}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* מסך פתיחה (Step 0) */}
                {gameStep === 0 && (
                  <div className="text-center space-y-6 py-4">
                    <div className="text-4xl">🕎 ✨ 🛡️</div>
                    <div className="space-y-2">
                      <h2 className="text-3xl font-black text-amber-300">{result.title}</h2>
                      {result.subtitle && <p className="text-indigo-200 text-lg">{result.subtitle}</p>}
                    </div>

                    <div
                      className={`bg-[#16204d]/80 border border-amber-400/30 rounded-2xl p-6 text-indigo-50 leading-relaxed text-lg whitespace-pre-line ${
                        isResultEnglish ? 'text-left' : 'text-right'
                      }`}
                    >
                      <h3 className="font-black text-amber-300 text-base mb-2">{t.introTitle}</h3>
                      {result.intro_story}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playSound('start');
                        setGameStep(1);
                      }}
                      className="btn-shimmer inline-flex items-center justify-center gap-2 bg-gradient-to-l from-amber-500 via-yellow-300 to-amber-500 text-slate-950 font-black text-xl px-10 py-4 rounded-2xl shadow-[0_0_30px_rgba(251,191,36,0.45)] hover:scale-[1.02] transition cursor-pointer"
                    >
                      {t.startMission}
                    </button>
                  </div>
                )}

                {/* מסך תחנה פעילה (Steps 1..N) */}
                {currentStation && (() => {
                  const expectedObj = getExpectedStationAnswer(currentStation, currentStationIdx);
                  return (
                    <div className="space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-400/25 pb-4">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-amber-300/90">
                            {t.stationWord} {currentStation.number} {t.stationOf} {stations.length}
                          </span>
                          <h3 className="text-2xl font-black text-white mt-0.5">
                            {currentStation.title}
                          </h3>
                        </div>
                        <span className="text-xs font-black bg-amber-400/20 border border-amber-400/40 text-amber-200 px-3.5 py-1.5 rounded-full">
                          👤 {t.leadMember}: {currentStation.lead_member} ({currentStation.age_note})
                        </span>
                      </div>

                      {currentStation.story_context && (
                        <p className="text-indigo-200 italic text-base">
                          {currentStation.story_context}
                        </p>
                      )}

                      <div className="bg-white text-slate-900 rounded-2xl p-6 border-2 border-amber-300 shadow-lg">
                        <p className="text-lg md:text-xl leading-relaxed whitespace-pre-line font-bold">
                          {currentStation.puzzle}
                        </p>
                      </div>

                      {/* אזור רמז חירום נסתר */}
                      {!stationSolved && (
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setShowHint((prev) => !prev)}
                              className="text-sm font-bold text-amber-300 hover:text-amber-200 bg-amber-400/10 border border-amber-400/30 px-4 py-2 rounded-xl transition cursor-pointer"
                            >
                              {showHint ? t.hideHint : t.needHint}
                            </button>

                            {wrongAttempts >= 2 && !revealedAnswer && (
                              <button
                                type="button"
                                onClick={() => setRevealedAnswer(true)}
                                className="text-xs font-bold text-indigo-300 hover:text-white underline cursor-pointer"
                              >
                                {t.revealAnswer}
                              </button>
                            )}
                          </div>

                          {showHint && (
                            <div className="bg-indigo-950/90 border border-amber-400/30 text-amber-100 rounded-xl p-4 text-sm">
                              <strong>{t.emergencyHint}</strong> {currentStation.hint}
                            </div>
                          )}

                          {revealedAnswer && (
                            <div className="bg-slate-900/90 border border-indigo-400/40 text-indigo-100 rounded-xl p-4 text-sm">
                              <strong>{expectedObj.answer}</strong> — {expectedObj.explanation}
                            </div>
                          )}
                        </div>
                      )}

                      {/* טופס תשובה או הודעת הצלחה */}
                      {!stationSolved ? (
                        <form onSubmit={handleCheckStationAnswer} className="space-y-3 pt-2">
                          <div className="flex flex-col sm:flex-row gap-3">
                            <input
                              type="text"
                              value={answerInput}
                              onChange={(e) => {
                                setAnswerInput(e.target.value);
                                setFeedbackError('');
                              }}
                              placeholder={t.enterAnswerPlaceholder}
                              className="flex-1 rounded-2xl border-2 border-indigo-400/40 bg-[#070b1e] text-white text-center text-2xl font-black tracking-widest px-4 py-3.5 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400"
                            />
                            <button
                              type="submit"
                              className="bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-lg px-8 py-3.5 rounded-2xl shadow-lg transition cursor-pointer"
                            >
                              {t.checkAnswer}
                            </button>
                          </div>

                          {feedbackError && (
                            <div className="bg-red-500/20 border border-red-400/50 text-red-200 px-4 py-3 rounded-xl text-sm font-bold text-center">
                              {feedbackError}
                            </div>
                          )}
                        </form>
                      ) : (
                        <div className="bg-emerald-500/15 border-2 border-emerald-400 rounded-2xl p-6 space-y-4 text-center">
                          <h4 className="text-xl font-black text-emerald-300">{t.correctTitle}</h4>
                          <p className="text-indigo-100 text-sm">{expectedObj.explanation}</p>
                          <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/50 px-5 py-2 rounded-xl">
                            <span className="text-sm font-bold text-emerald-200">
                              {t.collectedDigitLabel}
                            </span>
                            <span className="text-2xl font-black text-white">
                              {expectedObj.answer}
                            </span>
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={handleGoToNextStep}
                              className="btn-shimmer bg-gradient-to-l from-amber-500 via-yellow-300 to-amber-500 text-slate-950 font-black text-lg px-8 py-3.5 rounded-2xl shadow-lg hover:scale-[1.02] transition cursor-pointer"
                            >
                              {gameStep < stations.length ? t.nextStation : t.goToFinalLock}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* מסך המנעול הסופי (Step N+1) */}
                {gameStep === stations.length + 1 && (
                  <div className="text-center space-y-6 py-4">
                    <div className="text-5xl">🔐</div>
                    <h3 className="text-3xl font-black text-amber-300">
                      {result.final_puzzle?.title || t.goToFinalLock}
                    </h3>
                    <p className="text-indigo-100 max-w-lg mx-auto leading-relaxed">
                      {result.final_puzzle?.instructions}
                    </p>

                    <form
                      onSubmit={handleCheckFinalCode}
                      className="max-w-md mx-auto space-y-4 pt-2"
                    >
                      <input
                        type="text"
                        inputMode="numeric"
                        value={finalCodeInput}
                        onChange={(e) => {
                          setFinalCodeInput(e.target.value);
                          setFinalError('');
                        }}
                        placeholder={t.finalLockPlaceholder}
                        className="w-full rounded-2xl border-2 border-amber-400/60 bg-[#070b1e] text-amber-300 text-center text-3xl font-black tracking-[0.4em] px-4 py-4 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />

                      {finalError && (
                        <div className="bg-red-500/20 border border-red-400/50 text-red-200 px-4 py-3 rounded-xl text-sm font-bold">
                          {finalError}
                        </div>
                      )}

                      <button
                        type="submit"
                        className="btn-shimmer w-full bg-gradient-to-l from-amber-500 via-yellow-300 to-amber-500 text-slate-950 font-black text-xl py-4 rounded-2xl shadow-[0_0_30px_rgba(251,191,36,0.45)] hover:scale-[1.01] transition cursor-pointer"
                      >
                        {t.unlockVault}
                      </button>
                    </form>
                  </div>
                )}

                {/* מסך ניצחון (Step N+2) */}
                {gameStep === stations.length + 2 && (
                  <div className="text-center space-y-6 py-6">
                    <div className="text-6xl animate-bounce">🏆</div>
                    <h3 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-yellow-200 to-amber-400">
                      {t.victoryTitle}
                    </h3>

                    <div className="inline-flex items-center gap-3 bg-emerald-500/20 border-2 border-emerald-400 px-6 py-3 rounded-2xl">
                      <span className="font-bold text-emerald-200">{t.crackedCodeLabel}</span>
                      <span dir="ltr" className="text-3xl font-black tracking-widest text-white">
                        {result.host_key?.final_code}
                      </span>
                    </div>

                    {result.final_puzzle?.victory_message && (
                      <p className="text-lg text-indigo-100 max-w-xl mx-auto leading-relaxed bg-[#16204d]/80 border border-amber-400/30 rounded-2xl p-5">
                        {result.final_puzzle.victory_message}
                      </p>
                    )}

                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={resetOnlineGame}
                        className="bg-[#16204d] hover:bg-[#1e2b66] border border-indigo-400/40 text-white font-bold px-6 py-3 rounded-xl transition cursor-pointer"
                      >
                        {t.playAgain}
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('print')}
                        className="bg-gradient-to-l from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black px-6 py-3 rounded-xl shadow transition cursor-pointer"
                      >
                        {t.viewWorksheetsBtn}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= מצב 2: החוברת המלאה להדפסה (מוצגת תמיד בזמן הדפסה) ================= */}
            <div className={viewMode === 'print' || !hasStations ? 'block' : 'hidden print:block'}>
              <div
                dir={isResultEnglish ? 'ltr' : 'rtl'}
                className={`bg-white text-slate-900 border-4 border-amber-400 rounded-3xl p-8 shadow-2xl print:shadow-none print:border-0 print:p-0 space-y-8 ${
                  isResultEnglish ? 'text-left' : 'text-right'
                }`}
              >
                <header className="text-center border-b-2 border-amber-400 pb-6 space-y-2">
                  <div className="text-2xl">🕎 ✨ 🕎</div>
                  <h2 className="text-3xl font-black text-indigo-950">{result.title}</h2>
                  {result.subtitle && <p className="text-lg text-slate-600">{result.subtitle}</p>}
                </header>

                <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-5 print:bg-white print:border-slate-300">
                  <h3 className="font-bold text-lg text-amber-900 mb-2">{t.introTitle}</h3>
                  <p className="leading-relaxed whitespace-pre-line">{result.intro_story}</p>
                </div>

                {result.stations?.length > 0 && (
                  <div className="space-y-6">
                    <h3 className="text-2xl font-black text-indigo-950 border-b pb-2">
                      {t.stationsTitle}
                    </h3>
                    {result.stations.map((station) => (
                      <div
                        key={station.number}
                        className="avoid-break border border-slate-300 rounded-2xl p-5 space-y-3"
                      >
                        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-2">
                          <h4 className="font-black text-lg text-indigo-900">
                            {t.stationWord} {station.number}: {station.title}
                          </h4>
                          <span className="text-xs font-bold bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full print:border print:border-slate-400">
                            {t.leadMember}: {station.lead_member} ({station.age_note})
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 italic">{station.story_context}</p>
                        <p className="text-base leading-relaxed whitespace-pre-line font-medium">
                          {station.puzzle}
                        </p>
                        <div className="pt-2 border-t border-dashed border-slate-200 text-sm text-slate-500">
                          <strong>{t.emergencyHint}</strong> {station.hint}
                        </div>
                      </div>
                    ))}

                    {result.final_puzzle && (
                      <div className="avoid-break border-2 border-amber-500 rounded-2xl p-5 bg-amber-50/40 print:bg-white space-y-2">
                        <h4 className="font-black text-xl text-amber-900">
                          🏆 {result.final_puzzle.title}
                        </h4>
                        <p className="leading-relaxed whitespace-pre-line">
                          {result.final_puzzle.instructions}
                        </p>
                        <div className="mt-4 pt-3 border-t border-amber-200 font-bold text-slate-700">
                          {t.finalCodeLine}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {result.worksheets?.length > 0 && (
                  <div className="page-break space-y-6">
                    <h3 className="text-2xl font-black text-indigo-950 border-b pb-2">
                      {t.worksheetsTitle}
                    </h3>
                    {result.worksheets.map((ws, idx) => (
                      <div
                        key={idx}
                        className="avoid-break border border-slate-300 rounded-2xl p-5 space-y-3"
                      >
                        <div className="flex justify-between items-center border-b pb-2">
                          <h4 className="font-black text-lg">
                            {t.worksheetFor} {ws.for_member} ({t.ageWord} {ws.age}) – {ws.title}
                          </h4>
                          <span className="text-xs bg-slate-100 px-2.5 py-1 rounded-full">
                            {ws.activity_type}
                          </span>
                        </div>
                        <p className="font-medium text-slate-700">{ws.instructions}</p>
                        <ul className="space-y-3 pt-2">
                          {ws.content_lines?.map((line, i) => (
                            <li key={i} className="pb-2 border-b border-dotted border-slate-300">
                              {line}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {result.host_key && (
                  <div className="page-break border-2 border-dashed border-slate-400 rounded-2xl p-6 space-y-4">
                    <h3 className="text-xl font-black text-slate-900">{t.hostKeyTitle}</h3>

                    {result.host_key.station_answers?.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-bold">{t.stationAnswersTitle}</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          {result.host_key.station_answers.map((ans) => (
                            <li key={ans.station_number}>
                              <strong>
                                {t.stationWord} {ans.station_number}:
                              </strong>{' '}
                              {ans.answer} ({ans.explanation})
                            </li>
                          ))}
                        </ul>
                        {result.host_key.final_code && (
                          <p className="font-bold text-indigo-900 pt-1">
                            {t.finalCodeLabel} {result.host_key.final_code}
                          </p>
                        )}
                      </div>
                    )}

                    {result.host_key.worksheet_answers?.length > 0 && (
                      <div className="space-y-2 pt-2 border-t">
                        <h4 className="font-bold">{t.worksheetAnswersTitle}</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          {result.host_key.worksheet_answers.map((ans, i) => (
                            <li key={i}>
                              <strong>{ans.for_member}:</strong> {ans.answer}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* --- תחתית העמוד (Footer) עם זכויות יוצרים --- */}
      <footer className="relative z-10 border-t border-amber-400/20 bg-[#050817]/90 backdrop-blur-md py-5 px-4 text-center print:bg-white print:border-slate-200 print:py-2">
        <p className="text-sm font-bold text-amber-200/90 print:text-slate-600">
          © כל הזכויות שמורות לעמית ליכטמן
        </p>
      </footer>
    </main>
  );
}
