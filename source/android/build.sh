#!/bin/bash
set -e
SDK=/home/claude/android-sdk; BT=$SDK/build-tools/35.0.0; AJ=$SDK/platforms/android-34/android.jar
cd /home/claude/apk; rm -rf build && mkdir -p build/classes build/res assets
R=/home/claude/gun-run
cp $R/index.html $R/firebase-config.js $R/manifest.webmanifest $R/sw.js $R/*.png assets/
$BT/aapt2 compile --dir res -o build/res.zip
$BT/aapt2 link -o build/base.apk -I $AJ --manifest AndroidManifest.xml -A assets build/res.zip --version-code ${1:-1} --version-name ${2:-1.0} --min-sdk-version 24 --target-sdk-version 34
javac --release 8 -nowarn -classpath $AJ -d build/classes src/com/gunrun/game/*.java 2>&1 | grep -v "JAVA_TOOL\|bootstrap\|warning" || true
$BT/d8 --min-api 24 --lib $AJ --output build build/classes/com/gunrun/game/*.class
cd build && cp base.apk unsigned.apk && zip -q unsigned.apk classes.dex && cd ..
$BT/zipalign -f -p 4 build/unsigned.apk build/aligned.apk
[ -f gunrun.keystore ] || keytool -genkeypair -keystore gunrun.keystore -alias gunrun -keyalg RSA -keysize 2048 -validity 10000 -storepass gunrun123 -keypass gunrun123 -dname "CN=GUN RUN, O=GUN RUN, C=UA" 2>/dev/null
$BT/apksigner sign --ks gunrun.keystore --ks-pass pass:gunrun123 --key-pass pass:gunrun123 --out build/GUN-RUN.apk build/aligned.apk
$BT/apksigner verify build/GUN-RUN.apk && ls -la build/GUN-RUN.apk
