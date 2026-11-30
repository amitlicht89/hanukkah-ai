import { NextResponse } from 'next/server';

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

STRICT REAL-WORLD & LOGIC RULES:
1. GENDER: Strictly use he/him for Male and she/her for Female as specified.
2. 100% PHYSICALLY REAL (NO IMAGINARY OBJECTS OR LOCKS):
   - The players are sitting at home with ONLY this printed sheet and real everyday household items.
   - NEVER mention imaginary keys, hidden notes, secret chests, physical padlocks, or drawings that are not printed on the page.
   - Every puzzle must be solved using ONLY: (a) text/emojis printed right inside the puzzle, OR (b) real things in a normal home (e.g., counting chairs at the table, finding a blue sock, counting candles on their Hanukkah menorah).
3. SINGLE-DIGIT OUTPUT PER STATION (1 to 9):
   - Each of the 4 stations MUST result in ONE exact single digit between 1 and 9 (e.g., exact count of emojis printed in the text, exact letter count of a specific answer word, or simple arithmetic).
   - For "odd one out" puzzles, ensure ONLY ONE word is clearly unrelated, and ask for its exact letter count as the digit.
4. AGE FIT: Ages 3-6 (counting printed emojis / finding real colored items in the room), Ages 7-12 (word scrambles, odd-one-out, Hanukkah trivia), Ages 13+ (logic riddles, reversed-letter ciphers, multi-clue deduction).
5. Verify all math and letter counts so host_key is 100% accurate.

Return ONLY valid JSON:
{
  "title": "Festive title with family name",
  "subtitle": "Short subtitle",
  "intro_story": "Short 3-4 sentence playful Hanukkah challenge story featuring all members",
  "stations": [
    {
      "number": 1,
      "title": "Station title",
      "lead_member": "Member name",
      "age_note": "Age fit",
      "story_context": "1-sentence intro",
      "puzzle": "Self-contained puzzle text yielding one clear single digit (1-9)",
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
      "instructions": "Clear instructions",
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

כללי ברזל מחייבים (אין לחרוג מהם!):
1. מגדר מדויק: פנה לכל משתתף/ת בדיוק בלשון זכר או נקבה שצוינה ליד שמו!
2. מציאות פיזית אמיתית בלבד (איסור מוחלט על חפצים דמיוניים!):
   - המשפחה יושבת בבית עם הדף המודפס הזה בלבד ועם החפצים הרגילים שיש בכל בית.
   - לעולם אל תמציא מפתחות ("המפתח נמצא במנורה"), תיבות אוצר, פתקים מוחבאים, מנעולים פיזיים או "ציורים שלפניך" שלא מודפסים בדף!
   - כל חידה חייבת להיפתר אך ורק מתוך: (א) הטקסט או האימוג'ים שמודפסים ממש בתוך החידה עצמה, או (ב) חפצים/אנשים אמיתיים שנמצאים כרגע בבית (למשל: ספירת כיסאות סביב השולחן, הבאת כפית מהמטבח, או בדיקת צבע החולצה של אחד מבני הבית).
3. תוצאה של ספרה בודדת אחת (1 עד 9) בכל תחנה:
   - כל אחת מ-4 התחנות חייבת להסתיים בספרה מדויקת וחד-משמעית בין 1 ל-9 (למשל: מספר האימוג'ים המדויק שהדפסת בשורה, מספר האותיות במילת התשובה, או תרגיל חשבון פשוט).
   - אל תשתמש בגימטריה שנותנת מספר דו-ספרתי!
   - בחידת "יוצא דופן", ודא שרק מילה אחת בודדת אינה קשורה לחנוכה (למשל: סביבון, לביבה, חנוכייה, אבטיח), ובקש לספור כמה אותיות יש במילה היוצאת דופן.
4. התאמת גיל:
   - גילאי 3-6 (גן): ספירת אימוג'ים שמודפסים ממש בשורה (למשל: 🍩 🕯️ 🍩 🪁 🍩 🍩) או ספירת חפצים אמיתיים בחדר.
   - גילאי 7-12 (יסודי): מילה מבולבלת, יוצא דופן, חידת חרוזים או טריוויה על חנוכה.
   - גילאי 13+ (נוער ומבוגרים): חידת היגיון, כתב סתרים (אותיות הפוכות) או חישוב חכם.
5. בדוק מתמטית כל ספירה ותשובה כדי שדף הפתרונות (host_key) יהיה מדויק ב-100%.

החזר JSON תקין בלבד במבנה הבא:
{
  "title": "כותרת חגיגית עם שם המשפחה",
  "subtitle": "משפט משנה קצר",
  "intro_story": "סיפור פתיחה קצר (3-4 משפטים) שמזמין את בני הבית לפצח יחד את הקוד הסופי שעל הדף",
  "stations": [
    {
      "number": 1,
      "title": "שם התחנה",
      "lead_member": "שם המוביל/ה",
      "age_note": "התאמה לגיל",
      "story_context": "משפט קישור קצר",
      "puzzle": "טקסט החידה המלאה (מבוססת אך ורק על הטקסט/אימוג'ים בדף או חפצים אמיתיים בבית, ומניבה ספרה בודדת 1-9)",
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
      "instructions": "הוראות ביצוע",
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

    return NextResponse.json(parsedContent);
  } catch (error) {
    console.error('Server Error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה בעיבוד החוברת, נסו ללחוץ שוב' }, { status: 500 });
  }
}
