# רובי מלמד — אפליקציית אנדרואיד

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
- פונטים ארוזים בתוך האפליקציה (`robi/fonts`) — אין שום פנייה לרשת.
- בלי ה-CSP של גרסת הדפדפן: בגרסאות WebView ישנות Capacitor מוסיף סקריפט גישור בתוך הדף, ו-CSP עלול לחסום אותו.
- נעילה לרוחב לאורך (portrait), אייקון ומסך פתיחה של רובי.

## שתי גרסאות
- `npm run apk`: גרסה משפחתית לבדיקה (שמות שחקנים אמיתיים), חתומה במפתח debug.
- `npm run bundle`: גרסת Google Play (שמות מעוותים, `--store`: השמות האמיתיים לא מוצגים ולא נאמרים, כי הם יוצאים מהטקסטים, מההערות ומהקול המוקלט, והבנייה נכשלת אם נשאר אחד. נשארים רק מזהי הקלפים הפנימיים, כמו `fb-messi`, שהילד לא רואה, כדי שההתקדמות וקודי ההעברה יעבדו בין שתי הגרסאות), AAB חתום במפתח ההעלאה.
- **הבדיקה הסגורה:** כל עוד `TEST_OPEN` ב-`scripts/test-open.mjs` הוא `true`, גרסאות החנות (האפליקציה, ו-`play/` שנבנית ב-`scripts/build-web.mjs`) פותחות את כל המשחק לכל הבודקים, בלי Google Play Billing ובלי לשמור שום דבר על כך. **לפני ההפצה לכולם בתשלום משנים ל-`false`** ובונים מחדש את שתיהן: את האפליקציה ואת `play/` (היא עותק, ונשארת פתוחה עד שבונים אותה שוב). הגרסה המשפחתית לא מושפעת.

## מפתח ההעלאה (לא בגיט)
- `keystore/robi-upload.jks` ו-`android/keystore.properties`:
  ```
  storeFile=../../keystore/robi-upload.jks
  storePassword=...
  keyAlias=robi-upload
  keyPassword=...
  ```
- המדריך המלא להעלאה: `docs/google-play.md`.
