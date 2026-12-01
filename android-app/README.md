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

## שתי גרסאות
- `npm run apk`: גרסה משפחתית לבדיקה (שמות שחקנים אמיתיים), חתומה במפתח debug.
- `npm run bundle`: גרסת Google Play (שמות מעוותים, `--store`), AAB חתום במפתח ההעלאה.

## מפתח ההעלאה (לא בגיט)
- `keystore/robi-upload.jks` ו-`android/keystore.properties`:
  ```
  storeFile=../../keystore/robi-upload.jks
  storePassword=...
  keyAlias=robi-upload
  keyPassword=...
  ```
- המדריך המלא להעלאה: `docs/google-play.md`.
