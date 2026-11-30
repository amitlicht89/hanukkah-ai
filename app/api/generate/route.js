import { NextResponse } from 'next/server';

function getAgeLevelInstruction(age, isEn) {
  if (age <= 6) {
    return isEn
      ? 'Preschool (ages 3-6): Count specific emojis printed directly in a row in the puzzle (e.g., 🍩 🕯️ 🍩 🪁 🍩), or count real everyday objects in the room.'
      : 'גיל הרך (3-6): משימת ספירת אימוג׳ים שמודפסים ממש בשורה בתוך החידה (למשל: 🍩 🕯️ 🍩 🪁 🍩 🍩) או ספירת חפצים אמיתיים בחדר.';
  }
  if (age <= 12) {
    return isEn
      ? 'Elementary (ages 7-12): Unscramble a scrambled Hanukkah word, solve a rhyming riddle, or answer fun Hanukkah trivia (and count the letters in the answer word).'
      : 'ילדי יסודי (7-12): סידור אותיות מבולבלות של מושג חנוכה, חידת חרוזים על החג, או שאלת טריוויה מעניינת (וספירת האותיות במילת התשובה).';
  }
  if (age <= 17) {
    return isEn
      ? 'Teens (ages 13-17): Reversed-letter cipher, multi-step riddle, or clever logic puzzle.'
      : 'נוער (13-17): פענוח כתב סתרים (אותיות הפוכות), חידת חרוזים מתוחכמת או חידת היגיון רב-שלבית.';
  }
  return isEn
    ? 'Adults (18+): A genuinely clever, adult-level brainteaser! E.g., a 3-clue logic deduction puzzle ("Who lit which candle?"), a witty historical riddle about the Maccabees, or a multi-step word puzzle. NEVER give adults trivial arithmetic (like 37+37) or kids’ odd-one-out puzzles!'
    : 'מבוגרים (18+): חידה מאתגרת, שנונה וחכמה באמת ברמת מבוגרים! למשל: חידת אלימינציה קצרה ("מי הדליק איזה נר ובאיזה יום?"), חידה היסטורית מתוחכמת על החשמונאים, או חידת היגיון רב-שלבית. אסור בתכלית האיסור לתת למבוגר תרגיל חיבור פשוט (כמו 37+37) או חידת "יוצא דופן" של ילדים!';
}

export async function POST(request) {
  try {
    const { familyName, members, activityType, style, language = 'he' } = await request.json();

    if (!members || members.length === 0) {
      return NextResponse.json(
        { error: language === 'en' ? 'Please enter at least one participant' : 'יש להזין לפחות משתתף אחד' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'חסר מפתח API בשרת' }, { status: 500 });
    }

    const isEn = language === 'en';

    const membersList = members
      .map((m) =>
        isEn
          ? `${m.name} (${m.gender === 'female' ? 'Female/Girl' : 'Male/Boy'}, age ${m.age})`
          : `${m.name} (${m.gender === 'female' ? 'נקבה/בת' : 'זכר/בן'}, גיל ${m.age})`
      )
      .join(', ');

    // שיבוץ מדויק של כל תחנה למשתתף ספציפי לפי גילו האמיתי
    const stationAssignments = [0, 1, 2, 3].map((i) => members[i % members.length]);
    const stationPlanText = stationAssignments
      .map((m, idx) => {
        const genderLabel = isEn
          ? m.gender === 'female'
            ? 'Female'
            : 'Male'
          : m.gender === 'female'
          ? 'נקבה, בת'
          : 'זכר, בן';
        return isEn
          ? `- Station ${idx + 1}: Leader MUST be ${m.name} (${genderLabel}, age ${m.age}). Required difficulty: ${getAgeLevelInstruction(m.age, true)}`
          : `- תחנה ${idx + 1}: המוביל/ה חייב/ת להיות ${m.name} (${genderLabel} ${m.age}). רמת קושי מחייבת: ${getAgeLevelInstruction(m.age, false)}`;
      })
      .join('\n');

    const worksheetPlanText = members
      .map((m) =>
        isEn
          ? `- Worksheet for ${m.name} (age ${m.age}): ${getAgeLevelInstruction(m.age, true)}`
          : `- דף עבודה עבור ${m.name} (גיל ${m.age}): ${getAgeLevelInstruction(m.age, false)}`
      )
      .join('\n');

    const prompt = isEn
      ? `
Create a personalized Hanukkah tabletop puzzle game / worksheets in clear, engaging English.
Family: ${familyName || 'Our Family'}
Members: ${membersList}
Style: ${style === 'funny' ? 'Lighthearted and funny' : 'Adventure and mystery'}
Type: ${
          activityType === 'escape_room'
            ? '4-Station Puzzle Challenge ONLY (4 stations + final code check). Set worksheets to [].'
            : activityType === 'worksheets'
            ? 'Personalized Worksheets ONLY (1 per member). Set stations to [] and final_puzzle to null.'
            : 'BOTH a 4-Station Puzzle Challenge + final code check AND 1 personal worksheet per member.'
        }

MANDATORY STATION ASSIGNMENTS (Match each station strictly to the assigned member's age and gender):
${stationPlanText}

MANDATORY WORKSHEET ASSIGNMENTS:
${worksheetPlanText}

STRICT RULES:
1. GENDER: Strictly use he/him for Male and she/her for Female as specified.
2. 100% PHYSICALLY REAL (NO IMAGINARY OBJECTS OR LOCKS):
   - Players have ONLY this printed sheet and normal household items.
   - NEVER mention imaginary keys, hidden notes, secret chests, physical padlocks, or unprinted drawings.
   - Make sure the station title matches the actual puzzle content!
3. SINGLE-DIGIT OUTPUT PER STATION (1 to 9):
   - Every station MUST end with ONE exact single digit between 1 and 9 (e.g., exact count of printed emojis, or exact letter count of the solved riddle's answer word).
4. Verify all math and letter counts so host_key is 100% accurate.

Return ONLY valid JSON:
{
  "title": "Festive title with family name",
  "subtitle": "Short subtitle",
  "intro_story": "Short 3-4 sentence playful Hanukkah challenge story featuring all members",
  "stations": [
    {
      "number": 1,
      "title": "Station title matching the puzzle",
      "lead_member": "Assigned member name",
      "age_note": "Age X",
      "story_context": "1-sentence intro",
      "puzzle": "Self-contained age-appropriate puzzle text yielding one clear single digit (1-9)",
      "hint": "Short helpful hint"
    }
  ],
  "final_puzzle": {
    "title": "The 4-Digit Hanukkah Code",
    "instructions": "Write the 4 digits from Stations 1, 2, 3, and 4 in order below, then check with the Host's Answer Key to see if you cracked the code!",
    "victory_message": "Short congratulatory message"
  },
  "worksheets": [
    {
      "for_member": "Member name",
      "age": 8,
      "title": "Worksheet title",
      "activity_type": "Activity type",
      "instructions": "Clear age-appropriate instructions",
      "content_lines": ["Task/Question 1", "Task/Question 2", "Task/Question 3"]
    }
  ],
  "host_key": {
    "station_answers": [
      { "station_number": 1, "answer": "Single digit (1-9)", "explanation": "Exact step-by-step proof" }
    ],
    "final_code": "4-digit code (e.g., 5384)",
    "worksheet_answers": [
      { "for_member": "Member name", "answer": "Answers" }
    ]
  }
}
`
      : `
צור משחק חידות משפחתי מודפס לחנוכה בעברית תקנית, קולחת ומהנה.
שם המשפחה: ${familyName || 'המשפחה שלנו'}
בני הבית: ${membersList}
סגנון: ${style === 'funny' ? 'קליל ומצחיק' : 'הרפתקה ומסתורין'}
סוג הפעילות: ${
          activityType === 'escape_room'
            ? 'אתגר 4 תחנות חידה בלבד (4 תחנות + בדיקת קוד סופי). השאר worksheets ריק [].'
            : activityType === 'worksheets'
            ? 'דפי עבודה אישיים בלבד (דף אחד לכל משתתף). השאר stations ריק [] ו-final_puzzle כ-null.'
            : 'גם אתגר 4 תחנות חידה + בדיקת קוד סופי וגם דף עבודה אישי אחד לכל משתתף.'
        }

שיבוץ מחייב לתחנות (התאם כל תחנה אך ורק לגיל ולמגדר של המשתתף המשובץ אליה!):
${stationPlanText}

שיבוץ מחייב לדפי העבודה:
${worksheetPlanText}

כללי ברזל מחייבים:
1. מגדר מדויק: פנה לכל משתתף/ת בדיוק בלשון זכר או נקבה שצוינה ליד שמו!
2. התאמת כותרת לתוכן: כותרת התחנה חייבת לתאר את החידה האמיתית שבתוכה (אל תכתוב "אימוג'י" בכותרת אם אין אימוג'ים בחידה).
3. מציאות פיזית אמיתית בלבד (איסור מוחלט על חפצים דמיוניים!):
   - לעולם אל תמציא מפתחות, תיבות אוצר, פתקים מוחבאים, מנעולים פיזיים או "ציורים שלפניך" שלא מודפסים בדף.
   - כל חידה חייבת להיפתר אך ורק מתוך הטקסט/האימוג'ים שמודפסים בתוך החידה עצמה, או חפצים אמיתיים שקיימים בבית.
4. תוצאה של ספרה בודדת אחת (1 עד 9) בכל תחנה:
   - כל אחת מ-4 התחנות חייבת להסתיים בספרה מדויקת בין 1 ל-9 (למשל: פתרון חידת ההיגיון למבוגר הוא מילה כלשהי, והספרה לקוד היא מספר האותיות באותה מילה!).
5. בדוק מתמטית כל ספירה ותשובה כדי שדף הפתרונות (host_key) יהיה מדויק ב-100%.

החזר JSON תקין בלבד במבנה הבא:
{
  "title": "כותרת חגיגית עם שם המשפחה",
  "subtitle": "משפט משנה קצר",
  "intro_story": "סיפור פתיחה קצר (3-4 משפטים) שמזמין את בני הבית לפצח יחד את הקוד הסופי שעל הדף",
  "stations": [
    {
      "number": 1,
      "title": "שם התחנה (תואם לתוכן החידה)",
      "lead_member": "שם המוביל/ה המשובץ/ת",
      "age_note": "בן/בת X",
      "story_context": "משפט קישור קצר",
      "puzzle": "טקסט החידה המלאה המותאמת במדויק לגיל המוביל/ה, ומניבה ספרה בודדת 1-9",
      "hint": "רמז קצר"
    }
  ],
  "final_puzzle": {
    "title": "פיצוח הקוד הסופי",
    "instructions": "רשמו כאן למטה לפי הסדר את 4 הספרות שגיליתם בתחנות 1, 2, 3 ו-4, ובדקו מול דף הפתרונות של המנחה אם פיצחתם את קוד החנוכה!",
    "victory_message": "ברכת ניצחון קצרה"
  },
  "worksheets": [
    {
      "for_member": "שם המשתתף",
      "age": 8,
      "title": "כותרת דף העבודה",
      "activity_type": "סוג הפעילות",
      "instructions": "הוראות ביצוע מותאמות לגיל",
      "content_lines": ["שאלה/משימה 1", "שאלה/משימה 2", "שאלה/משימה 3"]
    }
  ],
  "host_key": {
    "station_answers": [
      { "station_number": 1, "answer": "ספרה בודדת (1-9)", "explanation": "הסבר מדויק" }
    ],
    "final_code": "קוד בן 4 ספרות (למשל: 5472)",
    "worksheet_answers": [
      { "for_member": "שם המשתתף", "answer": "פתרונות" }
    ]
  }
}
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
            thinkingConfig: {
              thinkingBudget: 0,
            },
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini API Error:', data);
      return NextResponse.json({ error: 'שגיאה מול שרת ה-AI, נסו שוב בעוד רגע' }, { status: 500 });
    }

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleanedText = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsedContent = JSON.parse(cleanedText);

    // אבטחה כפולה: וידוא שהשם והגיל המדויק מופיעים בכל תחנה
    if (Array.isArray(parsedContent.stations)) {
      parsedContent.stations = parsedContent.stations.map((st, idx) => {
        const assigned = stationAssignments[idx % stationAssignments.length];
        return {
          ...st,
          lead_member: assigned.name,
          age_note: isEn
            ? `Age ${assigned.age}`
            : `${assigned.gender === 'female' ? 'בת' : 'בן'} ${assigned.age}`,
        };
      });
    }

    return NextResponse.json(parsedContent);
  } catch (error) {
    console.error('Server Error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה בעיבוד החוברת, נסו ללחוץ שוב' }, { status: 500 });
  }
}
