'use client';

import { useState } from 'react';

const BOOKLET_LABELS = {
  he: {
    introTitle: '📜 סיפור הפתיחה',
    stationsTitle: '🔐 תחנות חדר הבריחה',
    stationWord: 'תחנה',
    leadMember: 'מוביל/ת התחנה',
    emergencyHint: 'רמז חירום:',
    finalCodeLine: 'הקוד הסופי שלנו: ______________________',
    worksheetsTitle: '✏️ דפי עבודה ומשימות אישיות',
    worksheetFor: 'דף אישי עבור',
    ageWord: 'גיל',
    hostKeyTitle: '🔑 דף פתרונות למנחה המשחק (לתלוש לפני שמתחילים!)',
    stationAnswersTitle: 'פתרונות תחנות חדר הבריחה:',
    finalCodeLabel: 'הקוד הסופי:',
    worksheetAnswersTitle: 'פתרונות דפי העבודה:',
  },
  en: {
    introTitle: '📜 Opening Story',
    stationsTitle: '🔐 Escape Room Stations',
    stationWord: 'Station',
    leadMember: 'Station Leader',
    emergencyHint: 'Emergency Hint:',
    finalCodeLine: 'Our Final Code: ______________________',
    worksheetsTitle: '✏️ Personal Worksheets & Activities',
    worksheetFor: 'Personal Worksheet for',
    ageWord: 'Age',
    hostKeyTitle: '🔑 Host Answer Key (Tear off before starting!)',
    stationAnswersTitle: 'Escape Room Station Answers:',
    finalCodeLabel: 'Final Code:',
    worksheetAnswersTitle: 'Worksheet Answers:',
  },
};

export default function Home() {
  const [familyName, setFamilyName] = useState('');
  const [members, setMembers] = useState([
    { name: '', age: '' },
    { name: '', age: '' },
  ]);
  const [activityType, setActivityType] = useState('both');
  const [style, setStyle] = useState('funny');
  const [language, setLanguage] = useState('he');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const addMember = () => {
    if (members.length < 10) {
      setMembers([...members, { name: '', age: '' }]);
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
          members: validMembers.map((m) => ({ name: m.name.trim(), age: Number(m.age) })),
          activityType,
          style,
          language,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'שגיאה ביצירת החוברת');
      setResult({ ...data, lang: language });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const t = result ? BOOKLET_LABELS[result.lang || 'he'] : BOOKLET_LABELS.he;
  const isResultEnglish = result?.lang === 'en';

  return (
    <main className="min-h-screen pb-16">
      <div className="no-print">
        <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-blue-900 to-amber-900 text-white py-16 px-4">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity"
            style={{ backgroundImage: "url('/images/hanukkah-hero.jpg')" }}
          />
          <div className="relative max-w-3xl mx-auto text-center space-y-4">
            <span className="inline-block bg-amber-400/20 border border-amber-300/40 text-amber-200 text-sm font-medium px-4 py-1 rounded-full">
              חג אורים שמח 🕎 מותאם אישית למשפחה שלכם
            </span>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight">
              חדר בריחה ודפי עבודה לחנוכה בכיכוב בני הבית
            </h1>
            <p className="text-lg text-blue-100 max-w-xl mx-auto">
              הזינו את שמות וגילאי המשפחה, וקבלו תוך שניות חוברת פעילות וחידות מותאמות לכל גיל – בעברית או באנגלית, מוכנה להדפסה מידית.
            </p>
          </div>
        </section>

        <section className="max-w-2xl mx-auto -mt-8 px-4 relative z-10">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 md:p-8 space-y-6"
          >
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                שפת החוברת (Output Language)
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLanguage('he')}
                  className={`py-2.5 px-4 rounded-xl font-bold border transition ${
                    language === 'he'
                      ? 'bg-indigo-900 text-white border-indigo-900 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  🇮🇱 עברית
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`py-2.5 px-4 rounded-xl font-bold border transition ${
                    language === 'en'
                      ? 'bg-indigo-900 text-white border-indigo-900 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  🇺🇸 English
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                שם המשפחה (אופציונלי)
              </label>
              <input
                type="text"
                placeholder={language === 'en' ? 'e.g., The Cohen Family' : 'למשל: משפחת כהן'}
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-bold text-slate-700">בני הבית המשתתפים</label>
                <span className="text-xs text-slate-500">
                  {language === 'en' ? 'מומלץ לכתוב שמות באנגלית' : 'החידות יותאמו לכל גיל'}
                </span>
              </div>

              <div className="space-y-3">
                {members.map((member, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder={
                        language === 'en'
                          ? `Participant ${index + 1} (e.g., Noam)`
                          : `שם משתתף ${index + 1}`
                      }
                      value={member.name}
                      onChange={(e) => updateMember(index, 'name', e.target.value)}
                      className="flex-1 rounded-xl border border-slate-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <input
                      type="number"
                      min="1"
                      max="120"
                      placeholder="גיל"
                      value={member.age}
                      onChange={(e) => updateMember(index, 'age', e.target.value)}
                      className="w-24 rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    {members.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMember(index)}
                        className="text-slate-400 hover:text-red-500 px-2 py-1 text-lg font-bold"
                        title="הסר משתתף"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {members.length < 10 && (
                <button
                  type="button"
                  onClick={addMember}
                  className="mt-3 text-sm font-bold text-blue-700 hover:text-blue-900"
                >
                  + הוסף משתתף נוסף
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">מה יוצרים?</label>
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="both">החבילה המלאה (חדר בריחה + דפי עבודה)</option>
                  <option value="escape_room">חדר בריחה ביתי בלבד</option>
                  <option value="worksheets">דפי עבודה אישיים בלבד</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">אווירה וסגנון</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="funny">קליל, מצחיק ומשפחתי</option>
                  <option value="adventure">הרפתקה ומסתורין</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-slate-950 font-black text-lg py-3.5 rounded-xl shadow-md transition"
            >
              {loading
                ? 'מדליק את הנרות ויוצר את החוברת... ⏳'
                : language === 'en'
                ? 'צור חוברת חנוכה באנגלית ✨'
                : 'צור לנו פעילות חנוכה אישית ✨'}
            </button>
          </form>
        </section>
      </div>

      {result && (
        <section className="max-w-3xl mx-auto mt-10 px-4">
          <div className="no-print flex justify-between items-center bg-blue-50 border border-blue-200 p-4 rounded-xl mb-6">
            <span className="font-bold text-blue-900">החוברת שלכם מוכנה!</span>
            <button
              onClick={() => window.print()}
              className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-5 py-2 rounded-lg shadow"
            >
              🖨️ הדפס / שמור כ-PDF
            </button>
          </div>

          <div
            dir={isResultEnglish ? 'ltr' : 'rtl'}
            className={`bg-white border border-slate-200 rounded-2xl p-8 print:border-0 print:p-0 space-y-8 ${
              isResultEnglish ? 'text-left' : 'text-right'
            }`}
          >
            <header className="text-center border-b-2 border-amber-400 pb-6 space-y-2">
              <h2 className="text-3xl font-black text-indigo-950">{result.title}</h2>
              {result.subtitle && <p className="text-lg text-slate-600">{result.subtitle}</p>}
            </header>

            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 print:bg-white print:border-slate-300">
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
                    className="avoid-break border border-slate-300 rounded-xl p-5 space-y-3"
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
                  <div className="avoid-break border-2 border-amber-500 rounded-xl p-5 bg-amber-50/40 print:bg-white space-y-2">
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
                    className="avoid-break border border-slate-300 rounded-xl p-5 space-y-3"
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
              <div className="page-break border-2 border-dashed border-slate-400 rounded-xl p-6 space-y-4">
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
        </section>
      )}
    </main>
  );
}
