### AI-First Dev Assistant – בוט לפיתוח קוד

כלי פנימי לצוותי פיתוח שמנצל את OpenAI ליצירת בדיקות, כתיבת קוד, והפעלת Code Review אוטומטי. כולל CLI, ממשק Web פשוט (React + Tailwind), ו-API Backend ב-Node.js.

### יכולות
- **סיכום ושיפור קוד**: שליחת קוד וקבלת סיכום + הצעות לשיפור.
- **Code Review אוטומטי**: ניתוח diff/patch של PR והוספת הערות.
- **הצעת פונקציות**: הפקת שלד פונקציה מתוך תיאור קצר.
- **CLI / Web UI**: עבודה נוחה משורת הפקודה או מהממשק.

### טכנולוגיות
- Node.js (TypeScript), Express
- OpenAI API
- React + Vite + Tailwind (UI בסגנון Apple)
- GitHub Actions לסקירת PR אוטומטית

### התקנה
1) צרו קובץ `.env` בשורש הפרויקט:
```
OPENAI_API_KEY=your_openai_api_key_here
# (לאקשן של GitHub)
GITHUB_TOKEN=github_actions_token_or_personal_token
```

2) התקנת תלויות בכל החבילות:
```
npm install
```

3) הרצת פיתוח (Backend + Web):
```
npm run dev
```
- Backend: http://localhost:5050
- Web: http://localhost:5173 (משתמש ב-API של ה-Backend)

### שימוש ב-CLI
במידה ויש לכם מפתח OpenAI בסביבת-המערכת:
```
cd cli
npm run build
node dist/index.js analyze -f path/to/code.ts
node dist/index.js suggest -d "פונקציה שממיינת משתמשים לפי תאריך" -l ts
node dist/index.js review --diff   # ישתמש ב-git diff הנוכחי
```

### GitHub Action – Code Review אוטומטי
הגדרנו וורקפלואו ב-`.github/workflows/ai-review.yml`.  
עליכם להגדיר Secret בשם `OPENAI_API_KEY` ו-`GITHUB_TOKEN` (או להשתמש ב-`GITHUB_TOKEN` המובנה עם הרשאות מתאימות).  
הוורקפלואו יריץ סקריפט `scripts/pr_review.js` שימשוך את ה-diff של ה-PR, ישלח ל-OpenAI, וישאיר תגובה ב-PR.

### מבנה הפרויקט
```
server/   # Express API (TypeScript)
web/      # React + Vite + Tailwind UI
cli/      # CLI (TypeScript)
scripts/  # סקריפטים ל-CI
.github/workflows/ai-review.yml
```

### עיצוב ה-UI
ה-UI מותאם להעדפה בסגנון Apple: לבן/אפור בהיר, פינות מעוגלות, glassmorphism, טיפוגרפיה נקייה, ו-Tailwind CSS.

### הערות
- נבנה עם לינטינג בסגנון Google (2 רווחים, מרכאות כפולות, פסיקים נגררים).
- דרוש מפתח OpenAI תקף בסביבת הריצה.


