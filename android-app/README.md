# רובי לומד — אפליקציית אנדרואיד

עטיפת Capacitor 8 למשחק שבתיקייה `../robi`. הקוד של המשחק נשאר במקום אחד; הסקריפט מעתיק אותו לכאן.

## בנייה
```bash
npm install
npm run apk        # בונה www/, מסנכרן ובונה app-debug.apk
```
הקובץ יוצא ב-`android/app/build/outputs/apk/debug/app-debug.apk`.
צריך Android SDK (פלטפורמה 36) ו-JDK 21. בתיקייה `android/local.properties` מגדירים `sdk.dir`.

## מה שונה מגרסת הדפדפן
- דיבור: מנוע הדיבור של הטלפון (`@capacitor-community/text-to-speech`), כי WebView באנדרואיד לא תומך ב-Web Speech.
- שמירה: גם ב-`@capacitor/preferences`, כדי שההתקדמות לא תימחק כשהמערכת מנקה זיכרון.
- כפתור "חזרה" של אנדרואיד מנווט בתוך המשחק.
- פונטים ארוזים בתוך האפליקציה — אין שום פנייה לרשת.
- נעילה לרוחב לאורך (portrait), אייקון ומסך פתיחה של רובי.

## לפני Google Play
- מפתח העלאה (upload key) — לא נשמר בגיט (`*.jks`, `keystore.properties`).
- `npm run bundle` יבנה AAB חתום אחרי שמגדירים חתימה ב-`android/app/build.gradle`.
