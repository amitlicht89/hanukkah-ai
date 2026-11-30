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
Create a personalized Hanukkah activity booklet in clear, engaging English.
Family: ${familyName || 'Our Family'}
Members: ${membersList}
Style: ${style === 'funny' ? 'Lighthearted and funny' : 'Adventure and mystery'}
Type: ${
          activityType === 'escape_room'
            ? 'Home Escape Room ONLY (4 stations + final puzzle). Set worksheets to [].'
            : activityType === 'worksheets'
            ? 'Personalized Worksheets ONLY (1 per member). Set stations to [] and final_puzzle to null.'
            : 'BOTH a 4-station Escape Room + final puzzle AND 1 personal worksheet per member.'
        }

STRICT RULES:
1. GENDER: Strictly use he/him for Male and she/her for Female as listed above.
2. ZERO-PREP: Never require parents to hide notes, cut paper, or prepare anything in advance. All tasks must be 100% playable immediately upon printing (riddles, word scrambles, ciphers, trivia, drawing on the page, or counting everyday items already in a home).
3. AGE FIT: Ages 3-6 (counting/colors/drawing), Ages 7-12 (word scrambles/riddles/trivia), Ages 13+ (logic/anagrams/codes).

Return ONLY valid JSON:
{
  "title": "Festive title with family name",
  "subtitle": "Short subtitle",
  "intro_story": "Short 4-sentence opening story mentioning all members",
  "stations": [
    {
      "number": 1,
      "title": "Station title",
      "lead_member": "Member name",
      "age_note": "Age fit",
      "story_context": "1-sentence plot link",
      "puzzle": "Clear zero-prep puzzle text",
      "hint": "Short hint"
    }
  ],
  "final_puzzle": {
    "title": "The Final Lock",
    "instructions": "How to combine station answers into the final code",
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
  "host_key": {
    "station_answers": [
      { "station_number": 1, "answer": "Exact answer", "explanation": "Short explanation" }
    ],
    "final_code": "Final code",
    "worksheet_answers": [
      { "for_member": "Member name", "answer": "Answers" }
    ]
  }
}
`
      : `
צור חוברת פעילות משפחתית לחנוכה בעברית תקנית, קולחת ומהנה.
שם המשפחה: ${familyName || 'המשפחה שלנו'}
בני הבית: ${membersList}
סגנון: ${style === 'funny' ? 'קליל ומצחיק' : 'הרפתקה ומסתורין'}
סוג הפעילות: ${
          activityType === 'escape_room'
            ? 'חדר בריחה ביתי בלבד (4 תחנות + חידה סופית). השאר worksheets ריק [].'
            : activityType === 'worksheets'
            ? 'דפי עבודה אישיים בלבד (דף אחד לכל משתתף). השאר stations ריק [] ו-final_puzzle כ-null.'
            : 'גם חדר בריחה (4 תחנות + חידה סופית) וגם דף עבודה אישי אחד לכל משתתף.'
        }

כללי ברזל:
1. מגדר מדויק: פנה לכל משתתף/ת בדיוק בלשון זכר או נקבה שצוינה ליד שמו!
2. אפס הכנה מראש (Zero-Prep): אסור לדרוש מהורים להחביא פתקים, לגזור או להכין אביזרים מראש. כל המשימות חייבות להיות מוכנות למשחק מיידי עם ההדפסה (חידות, צפנים, גימטריה, טריוויה, ציור על הדף, או ספירת חפצים קיימים בבית).
3. התאמת גיל: גילאי 3-6 (ספירה/צבעים/ציור), גילאי 7-12 (צפנים קלים/חרוזים/טריוויה), גילאי 13+ (היגיון/גימטריה/קודים).

החזר JSON תקין בלבד במבנה הבא:
{
  "title": "כותרת חגיגית עם שם המשפחה",
  "subtitle": "משפט משנה קצר",
  "intro_story": "סיפור פתיחה קצר (4 משפטים) עם כל בני הבית",
  "stations": [
    {
      "number": 1,
      "title": "שם התחנה",
      "lead_member": "שם המוביל/ה",
      "age_note": "התאמה לגיל",
      "story_context": "משפט קישור לעלילה",
      "puzzle": "טקסט החידה (ללא צורך בהכנה מראש)",
      "hint": "רמז קצר"
    }
  ],
  "final_puzzle": {
    "title": "המנעול הסופי",
    "instructions": "איך מחברים את התשובות לקוד הסופי",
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
      { "station_number": 1, "answer": "התשובה", "explanation": "הסבר קצר" }
    ],
    "final_code": "הקוד הסופי",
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
