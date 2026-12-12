# خطوات الرفع إلى GitHub وبناء التطبيق (Expo)

## 1) الرفع إلى GitHub
```bash
npm install            # ينشئ package-lock.json (ضروري، ارفعه مع المشروع)
git add -A && git commit -m "chore: expo setup"
git branch -M main
git remote add origin https://github.com/<USER>/device-info-pro.git
git push -u origin main
```
بعد الدفع يعمل تلقائيًا workflow باسم **Build Android APK**؛ ستجد ملف الـ APK في تبويب Actions ← الـ run ← Artifacts.

## 2) البناء عبر Expo (EAS)
```bash
npm i -g eas-cli
eas login
eas init                       # يعطيك projectId
```
ثم في GitHub: Settings → Secrets → أضف `EXPO_TOKEN` (من expo.dev → Access Tokens)،
و Settings → Variables → أضف `EAS_PROJECT_ID`. بعدها شغّل workflow **EAS Build (Expo)** يدويًا.

محليًا: `export EAS_PROJECT_ID=<id>` ثم `eas build --profile preview --platform android`.

## 3) ملاحظة
التطبيق يستخدم وحدة Kotlin أصلية، لذلك **لا يعمل داخل Expo Go**؛ استخدم Development Build (`eas build --profile development`) أو الـ APK.
