export const maxDuration = 60;

import { NextResponse } from 'next/server';

const STORY_THEMES = {
  he: [
    'מרוץ הלפיד של המכבים בדרך לירושלים',
    'תעלומת כד השמן הנעלם במטבח המשפחתי',
    'מסדר הסביבונים הסודי של חנוכה',
    'מבצע הצלת הסופגניות הגדול של החג',
    'חידת שמונת הנרות של בית חשמונאי',
  ],
  en: [
    'The Maccabees Torch Relay to Jerusalem',
    'The Mystery of the Missing Oil Jug in the Kitchen',
    'The Secret Order of the Spinning Dreidels',
    'The Great Hanukkah Sufganiyot Rescue Mission',
    'The Riddle of the Eight Hasmonean Candles',
  ],
};

function getAgeLevelInstruction(age, isEn) {
  if (age <= 6) {
    return isEn
      ? 'Preschool (ages 3-6): Emoji spotting/counting puzzle. Provide a row of 10-14 mixed Hanukkah emojis in "emoji_row" and ask to count one specific "target_emoji". Set "solution_type" to "emoji_count".'
      : 'גיל הרך (3-6): משימת ספירת אימוג׳ים. ספק בשדה "emoji_row" שורה של 10-14 אימוג׳ים מעורבבים של חנוכה, ובקש לספור אימוג׳י ספציפי אחד ("target_emoji"). הגדר "solution_type" כ-"emoji_count".';
  }
  if (age <= 12) {
    return isEn
      ? 'Elementary (ages 7-12): Scrambled Hanukkah word OR rhyming Hanukkah riddle whose answer is ONE single word of 4-8 letters ("answer_word"). Ask them to solve the word and count its letters. Set "solution_type" to "word_length".'
      : 'ילדי יסודי (7-12): סידור אותיות מבולבלות של מושג חנוכה או חידת חרוזים שתשובתה היא מילה בודדת אחת בת 4-8 אותיות ("answer_word"). בקש לגלות את המילה ולספור כמה אותיות יש בה. הגדר "solution_type" כ-"word_length".';
  }
  if (age <= 17) {
    return isEn
      ? 'Teens (ages 13-17): Reversed-word cipher or clever riddle whose answer is ONE single word of 4-8 letters ("answer_word"). Ask them to solve the word and count its letters. Set "solution_type" to "word_length".'
      : 'נוער (13-17): פענוח כתב סתרים (אותיות הפוכות) או חידה שנונה שתשובתה היא מילה בודדת אחת בת 4-8 אותיות ("answer_word"). בקש לגלות את המילה ולספור כמה אותיות יש בה. הגדר "solution_type" כ-"word_length".';
  }
  return isEn
    ? 'Adults (18+): A 100% logically sound 3-person elimination puzzle (e.g., 3 family members each lit a different colored candle or chose a different sufganiya filling — provide exact clues so ONLY ONE unique person satisfies the target condition, and set "answer_word" to that person\'s first name, 3-8 letters). Ask them to solve who it is and count the letters in their first name. Set "solution_type" to "word_length".'
    : 'מבוגרים (18+): חידת אלימינציה לוגית נקייה ופתירה ב-100% עם 3 משתתפים ו-3 פריטים (למשל: 3 מבני הבית בחרו מילוי שונה לסופגנייה — ריבה, שוקולד או וניל — תן רמזים מדויקים שמובילים חד-משמעית לאדם יחיד שבחר וניל, וקבע את שמו הפרטי בן 3-8 אותיות כ-"answer_word"). בקש לגלות מי זה ולספור כמה אותיות יש בשמו הפרטי. הגדר "solution_type" כ-"word_length".';
}

function countPureLetters(word) {
  if (!word) return 0;
  return String(word).replace(/[^א-תa-zA-Z]/g, '').length;
}

function countEmojiOccurrences(row, target) {
  if (!row || !target) return 0;
  const cleanRow = String(row).replace(/\uFE0F/g, '');
  const cleanTarget = String(target).replace(/\uFE0F/g, '').trim();
  if (!cleanTarget) return 0;
  return cleanRow.split(cleanTarget).length - 1;
}

async function generateWithBestModel(prompt, apiKey) {
  // ניסיון ראשון עם המודל המתקדם ביותר (Pro), וגיבוי אוטומטי ל-Flash אם הגענו למכסה החינמית
  const models = [
    { name: 'gemini-2.5-pro', thinkingBudget: 2048 },
    { name: 'gemini-2.5-flash', thinkingBudget: 1024 },
  ];

  let lastError = null;

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model.name}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.4,
              thinkingConfig: {
                thinkingBudget: model.thinkingBudget,
              },
            },
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return data.candidates[0].content.parts[0].text;
      }

      lastError = data;
      console.warn(`Model ${model.name} unavailable or rate-limited, falling back...`, data?.error?.message);
    } catch (err) {
      lastError = err;
      console.warn(`Network error on ${model.name}, falling back...`, err);
    }
  }

  throw new Error(lastError?.error?.message || 'All Gemini models failed');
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
    const themes = isEn ? STORY_THEMES.en : STORY_THEMES.he;
    const randomTheme = themes[Math.floor(Math.random() * themes.length)];

    const membersList = members
      .map((m) =>
        isEn
          ? `${m.name} (${m.gender === 'female' ? 'Female/Girl' : 'Male/Boy'}, age ${m.age})`
          : `${m.name} (${m.gender === 'female' ? 'נקבה/בת' : 'זכר/בן'}, גיל ${m.age})`
      )
      .join(', ');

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
          ? `- Station ${idx + 1}: Leader MUST be ${m.name} (${genderLabel}, age ${m.age}). Task format: ${getAgeLevelInstruction(m.age, true)}`
          : `- תחנה ${idx + 1}: המוביל/ה חייב/ת להיות ${m.name} (${genderLabel} ${m.age}). מבנה המשימה: ${getAgeLevelInstruction(m.age, false)}`;
      })
      .join('\n');

    const worksheetPlanText = members
      .map((m) =>
        isEn
          ? `- Worksheet for ${m.name} (age ${m.age}): age-appropriate Hanukkah questions/tasks.`
          : `- דף עבודה עבור ${m.name} (גיל ${m.age}): שאלות ומשימות חנוכה מותאמות לגיל.`
      )
      .join('\n');

    const prompt = isEn
      ? `
Create a personalized Hanukkah tabletop puzzle game / worksheets in clear, engaging English.
Theme for this session: ${randomTheme}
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

MANDATORY STATION ASSIGNMENTS:
${stationPlanText}

MANDATORY WORKSHEET ASSIGNMENTS:
${worksheetPlanText}

STRICT LOGIC & QUALITY RULES:
1. MATHEMATICAL & LOGICAL PROOF: In your internal thinking before generating JSON, solve every single riddle step-by-step and verify there is ONLY ONE unambiguous solution and zero contradictions.
2. GENDER: Strictly use he/him for Male and she/her for Female as specified.
3. ZERO-PREP & REALITY: Never mention imaginary locks, hidden notes, secret boxes, or unprinted drawings.
4. CLEAN OUTPUT: Never write drafts, self-corrections, or "let's change the riddle" anywhere in the JSON.
5. For "word_length" stations, "answer_word" MUST be a single word (no spaces) between 3 and 9 letters long.
6. For "emoji_count" stations, include the exact "emoji_row" inside the "puzzle" text too, and keep the target emoji count between 1 and 9.

Return ONLY valid JSON:
{
  "title": "Festive title with family name",
  "subtitle": "Short subtitle",
  "intro_story": "Short 3-4 sentence opening story based on the theme featuring all members",
  "stations": [
    {
      "number": 1,
      "title": "Station title",
      "lead_member": "Assigned member name",
      "age_note": "Age X",
      "story_context": "1-sentence intro",
      "puzzle": "Clear puzzle text asking the player to count the emojis or count the letters of the solved word",
      "hint": "Short helpful hint",
      "solution_type": "word_length or emoji_count",
      "answer_word": "Single solved word (if word_length, otherwise empty string)",
      "emoji_row": "The exact emoji string from the puzzle (if emoji_count, otherwise empty string)",
      "target_emoji": "The single emoji to count (if emoji_count, otherwise empty string)",
      "short_explanation": "One clean sentence proving why the answer is correct"
    }
  ],
  "final_puzzle": {
    "title": "The 4-Digit Hanukkah Code",
    "instructions": "Write the 4 digits from Stations 1, 2, 3, and 4 in order below, then check with the Host's Answer Key!",
    "victory_message": "Short victory message"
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
  "worksheet_answers": [
    { "for_member": "Member name", "answer": "Clean, concise answers" }
  ]
}
`
      : `
צור משחק חידות משפחתי מודפס לחנוכה בעברית תקנית, קולחת ומהנה.
נושא העלילה הפעם: ${randomTheme}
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

שיבוץ מחייב לתחנות:
${stationPlanText}

שיבוץ מחייב לדפי העבודה:
${worksheetPlanText}

כללי ברזל לאמינות ולוגיקה:
1. בדיקה לוגית מלאה לפני כתיבה: בחשיבה הפנימית שלך לפני יצירת ה-JSON, פתור כל חידה צעד אחר צעד וודא שיש לה פתרון יחיד, חד-משמעי וללא שום סתירה.
2. מגדר מדויק: פנה לכל משתתף/ת בדיוק בלשון זכר או נקבה שצוינה ליד שמו!
3. מציאות פיזית אמיתית בלבד: לעולם אל תמציא מפתחות, תיבות, פתקים מוחבאים או "ציורים שלפניך" שלא מודפסים בדף.
4. פלט נקי ללא טיוטות: לעולם אל תכתוב התלבטויות, תיקונים או "נשנה את החידה" בתוך השדות!
5. בתחנות מסוג "word_length": השדה "answer_word" חייב להיות **מילה בודדת אחת** (ללא רווחים!) באורך 3 עד 9 אותיות. בטקסט החידה בקש מהשחקן לגלות את המילה ולספור כמה אותיות יש בה.
6. בתחנות מסוג "emoji_count": שלב את אותה "emoji_row" ממש בתוך טקסט החידה ("puzzle") כדי שהילד יוכל לספור על הדף, וודא שהאימוג'י המבוקש מופיע 1 עד 9 פעמים.

החזר JSON תקין בלבד במבנה הבא:
{
  "title": "כותרת חגיגית עם שם המשפחה",
  "subtitle": "משפט משנה קצר",
  "intro_story": "סיפור פתיחה קצר (3-4 משפטים) ברוח הנושא שנבחר עם כל בני הבית",
  "stations": [
    {
      "number": 1,
      "title": "שם התחנה",
      "lead_member": "שם המוביל/ה",
      "age_note": "בן/בת X",
      "story_context": "משפט קישור קצר",
      "puzzle": "טקסט החידה המלאה המבקש לספור את האימוג'ים או לספור את האותיות במילת התשובה",
      "hint": "רמז קצר",
      "solution_type": "word_length או emoji_count",
      "answer_word": "מילת התשובה הבודדת (אם word_length, אחרת מחרוזת ריקה)",
      "emoji_row": "שורת האימוג'ים המדויקת מהחידה (אם emoji_count, אחרת מחרוזת ריקה)",
      "target_emoji": "האימוג'י הבודד שצריך לספור (אם emoji_count, אחרת מחרוזת ריקה)",
      "short_explanation": "משפט הסבר קצר ונקי אחד בלבד שמוכיח את התשובה (ללא טיוטות!)"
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
  "worksheet_answers": [
    { "for_member": "שם המשתתף", "answer": "פתרונות קצרים וברורים" }
  ]
}
`;

    const rawText = await generateWithBestModel(prompt, apiKey);
    const cleanedText = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleanedText);

    // אימות וחישוב דטרמיניסטי 100% בקוד השרת (ללא הזיות ספירה!)
    const verifiedStationAnswers = [];
    const digits = [];

    if (Array.isArray(parsed.stations)) {
      parsed.stations = parsed.stations.map((st, idx) => {
        const assigned = stationAssignments[idx % stationAssignments.length];
        let computedDigit = 0;
        let verifiedExplanation = st.short_explanation || '';

        if (st.solution_type === 'emoji_count' && st.emoji_row && st.target_emoji) {
          const count = countEmojiOccurrences(st.emoji_row, st.target_emoji);
          computedDigit = count > 0 ? count : 1;
          verifiedExplanation = isEn
            ? `Exact count of ${st.target_emoji} in the row is ${computedDigit}.`
            : `בשורה מופיעים בדיוק ${computedDigit} אימוג'ים של ${st.target_emoji}.`;
        } else if (st.answer_word) {
          const cleanWord = String(st.answer_word).trim().split(/\s+/)[0];
          const exactLetters = countPureLetters(cleanWord);
          computedDigit = exactLetters > 9 ? exactLetters % 9 || 9 : exactLetters || 5;
          verifiedExplanation = isEn
            ? `${st.short_explanation ? st.short_explanation + ' — ' : ''}Answer word "${cleanWord}" has ${exactLetters} letters.`
            : `${st.short_explanation ? st.short_explanation + ' — ' : ''}מילת התשובה היא "${cleanWord}" (${exactLetters} אותיות).`;
        } else {
          computedDigit = 5;
        }

        digits.push(String(computedDigit));
        verifiedStationAnswers.push({
          station_number: st.number || idx + 1,
          answer: String(computedDigit),
          explanation: verifiedExplanation,
        });

        return {
          number: st.number || idx + 1,
          title: st.title,
          lead_member: assigned.name,
          age_note: isEn
            ? `Age ${assigned.age}`
            : `${assigned.gender === 'female' ? 'בת' : 'בן'} ${assigned.age}`,
          story_context: st.story_context,
          puzzle: st.puzzle,
          hint: st.hint,
        };
      });
    }

    const finalResponse = {
      title: parsed.title,
      subtitle: parsed.subtitle,
      intro_story: parsed.intro_story,
      stations: parsed.stations || [],
      final_puzzle: parsed.final_puzzle || null,
      worksheets: parsed.worksheets || [],
      host_key: {
        station_answers: verifiedStationAnswers,
        final_code: digits.join(''),
        worksheet_answers: parsed.worksheet_answers || [],
      },
    };

    return NextResponse.json(finalResponse);
  } catch (error) {
    console.error('Server Error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה בעיבוד החוברת, נסו ללחוץ שוב' }, { status: 500 });
  }
}
