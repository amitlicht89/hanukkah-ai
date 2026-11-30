export const maxDuration = 60;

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
          ? `${m.name} (${m.gender === 'female' ? 'Female / Girl' : 'Male / Boy'}, age ${m.age})`
          : `${m.name} (${m.gender === 'female' ? 'נקבה / בת' : 'זכר / בן'}, גיל ${m.age})`
      )
      .join(', ');

    const prompt = isEn
      ? `
You are an expert educational and family content creator specializing in Hanukkah activities in clear, engaging, natural English (suitable for EFL/ESL learners as well as native speakers).
Family Details:
- Family Name: ${familyName || 'Our Family'}
- Household Members: ${membersList}
- Requested Style: ${style === 'funny' ? 'Lighthearted, funny, and family-friendly' : 'Adventure, mystery, and family-friendly suspense'}
- Activity Type: ${
          activityType === 'escape_room'
            ? 'Create a home Escape Room ONLY (4-5 stations + final puzzle). Leave the worksheets array empty [].'
            : activityType === 'worksheets'
            ? 'Create personalized Worksheets ONLY (one tailored worksheet/task per participant). Leave stations empty [] and final_puzzle as null.'
            : 'Create BOTH a home Escape Room (4 stations + final puzzle) AND a personalized worksheet/task for each household member.'
        }

CRITICAL RULES (MUST FOLLOW STRICTLY):
1. ACCURATE GENDER PRONOUNS: Always use the exact pronouns specified for each participant (he/him for Male, she/her for Female). Never guess gender from the name.
2. ZERO-PREP POLICY (NO ADVANCE SETUP):
   - NEVER create tasks that require parents to hide notes, paper cutouts, or objects around the house beforehand.
   - NEVER require cutting, gluing, or preparing props in advance.
   - Every puzzle MUST be 100% ready to play immediately upon printing (or reading from screen): riddles, word puzzles, ciphers, trivia, drawing directly on the worksheet, or quick household tasks using everyday items that naturally exist in every home (e.g., "Count how many spoons are in the kitchen drawer", "Find 3 blue items in the living room").
   - NEVER include parent/host instructions inside the player's puzzle text.
3. AGE ADAPTATION:
   - Ages 3-6 (Preschool): Counting everyday items in the room, finding colors/shapes, or drawing prompts directly on the page.
   - Ages 7-12 (Elementary): Simple word scrambles, rhyming riddles, basic ciphers (reversed words), Hanukkah trivia, fill-in-the-blank stories.
   - Ages 13+ (Teens & Adults): Logic puzzles, anagrams, multi-step clues, and connecting information gathered by younger members.
4. Make sure every puzzle is 100% solvable and its exact answer matches host_key.

Return ONLY valid JSON following this exact structure (all text values MUST be in English):
{
  "title": "Festive title including the family name",
  "subtitle": "Short inviting subtitle",
  "intro_story": "Short opening story (4-6 sentences) featuring all household members and setting up the Hanukkah mystery or mission",
  "stations": [
    {
      "number": 1,
      "title": "Station Name",
      "lead_member": "Name of the family member leading this station",
      "age_note": "Age group fit",
      "story_context": "Short sentence connecting to the plot",
      "puzzle": "Full, clear zero-prep puzzle or task text ready for printing",
      "hint": "Emergency hint in case they get stuck"
    }
  ],
  "final_puzzle": {
    "title": "The Final Lock",
    "instructions": "Clear explanation of how to combine the answers from the stations to get the final code or secret word",
    "victory_message": "Short congratulatory message upon completing the game"
  },
  "worksheets": [
    {
      "for_member": "Participant name",
      "age": 8,
      "title": "Worksheet title",
      "activity_type": "Activity type (e.g., Word Scramble / Drawing Task / Family Trivia)",
      "instructions": "Clear instructions",
      "content_lines": ["Line 1 / Question 1", "Line 2 / Question 2", "Line 3 / Question 3"]
    }
  ],
  "host_key": {
    "station_answers": [
      { "station_number": 1, "answer": "Exact answer", "explanation": "Brief explanation" }
    ],
    "final_code": "The final code",
    "worksheet_answers": [
      { "for_member": "Participant name", "answer": "Worksheet answers" }
    ]
  }
}
`
      : `
אתה יוצר תוכן חינוכי ומשפחתי מומחה לחג החנוכה בעברית תקנית, קולחת ומהנה.
פרטי המשפחה:
- שם המשפחה: ${familyName || 'המשפחה שלנו'}
- בני הבית: ${membersList}
- סגנון מבוקש: ${style === 'funny' ? 'קליל, מצחיק ומשפחתי' : 'הרפתקה, מסתורין ומתח ידידותי למשפחה'}
- סוג הפעילות: ${
          activityType === 'escape_room'
            ? 'צור חדר בריחה ביתי בלבד (4-5 תחנות + חידה סופית). השאר את המערך worksheets ריק [].'
            : activityType === 'worksheets'
            ? 'צור דפי עבודה אישיים בלבד (דף/משימה אחת מותאמת לכל משתתף). השאר את המערך stations ריק [] ואת final_puzzle כ-null.'
            : 'צור גם חדר בריחה ביתי (4 תחנות + חידה סופית) וגם דף עבודה/משימה אישית לכל אחד מבני הבית.'
        }

כללי ברזל מחייבים (אין לחרוג מהם!):
1. הקפדה מוחלטת על מגדר (זכר/נקבה): פנה לכל משתתף ומשתתפת בלשון המדויקת (זכר או נקבה) שצוינה ליד שמם! אל תנחש מגדר לפי השם.
2. אפס הכנה מראש (Zero-Prep):
   - אסור בתכלית האיסור ליצור משימות שמצריכות הכנה מוקדמת מצד ההורים!
   - אין להחביא פתקים, סופגניות נייר, חפצים או רמזים מראש ברחבי הבית.
   - אין לבקש לגזור, להדביק או להכין אביזרים מראש.
   - כל תחנה ומשימה חייבות להיות מוכנות למשחק מיידי ברגע שמדפיסים את החוברת (או קוראים מהמסך): חידות היגיון, צפנים, גימטריה, טריוויה, משחקי מילים, ציור על הדף עצמו, או משימות קלילות עם חפצים יומיומיים שכבר קיימים באופן טבעי בכל בית (כמו: "מצאו 3 חפצים כחולים בסלון", "ספרו כמה חלונות יש בחדר", "הביאו נעל אחת של [שם]").
   - לעולם אל תכתוב הוראות להורים בתוך טקסט החידה של השחקנים.
3. התאמת גילאים:
   - גילאי 3-6 (גן): ספירת חפצים קיימים בחדר, זיהוי צבעים/צורות, או הנחיית ציור ברורה על הדף.
   - גילאי 7-12 (יסודי): צפנים פשוטים (אותיות הפוכות או גימטריה קלה), חידות חרוזים, טריוויה על חנוכה, השלמת מילים.
   - גילאי 13+ (נוער ומבוגרים): חידות היגיון, גימטריה מתקדמת, רמזים מתוחכמים וחיבור חלקי המידע.
4. ודא שכל חידה פתירה ב-100% ושהפתרון שלה תואם במדויק את מה שמופיע בדף הפתרונות (host_key).

החזר תשובה בפורמט JSON תקין בלבד לפי המבנה המדויק הבא:
{
  "title": "כותרת חגיגית הכוללת את שם המשפחה",
  "subtitle": "משפט משנה קצר ומזמין",
  "intro_story": "סיפור פתיחה קצר (4-6 משפטים) שבו מופיעים כל בני הבית ומתוארת התעלומה או המשימה של חנוכה",
  "stations": [
    {
      "number": 1,
      "title": "שם התחנה",
      "lead_member": "שם בן/בת הבית שמובילים את התחנה",
      "age_note": "התאמה לגיל",
      "story_context": "משפט קישור קצר לעלילה",
      "puzzle": "טקסט החידה או המשימה המלאה (ללא צורך בהכנה מראש)",
      "hint": "רמז חירום למקרה שנתקעים"
    }
  ],
  "final_puzzle": {
    "title": "המנעול הסופי",
    "instructions": "הסבר ברור איך מחברים את התשובות מהתחנות כדי לקבל את הקוד או המילה הסודית",
    "victory_message": "ברכת ניצחון קצרה לסיום המשחק"
  },
  "worksheets": [
    {
      "for_member": "שם המשתתף",
      "age": 8,
      "title": "כותרת דף העבודה",
      "activity_type": "סוג הפעילות (למשל: חידת צופן / משימת ציור / טריוויה משפחתית)",
      "instructions": "הוראות ביצוע ברורות",
      "content_lines": ["שורה 1 / שאלה 1", "שורה 2 / שאלה 2", "שורה 3 / שאלה 3"]
    }
  ],
  "host_key": {
    "station_answers": [
      { "station_number": 1, "answer": "התשובה המדויקת", "explanation": "הסבר קצר" }
    ],
    "final_code": "הקוד הסופי",
    "worksheet_answers": [
      { "for_member": "שם המשתתף", "answer": "פתרונות דף העבודה" }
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
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini API Error:', data);
      return NextResponse.json({ error: 'שגיאה ביצירת התוכן, נסו שוב בעוד רגע' }, { status: 500 });
    }

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsedContent = JSON.parse(rawText);

    return NextResponse.json(parsedContent);
  } catch (error) {
    console.error('Server Error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה בלתי צפויה' }, { status: 500 });
  }
}
