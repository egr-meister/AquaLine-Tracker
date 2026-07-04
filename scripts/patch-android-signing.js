#!/usr/bin/env node
/**
 * Injects a release signing configuration into the Expo-prebuilt
 * android/app/build.gradle. Run this AFTER `expo prebuild` and AFTER writing
 * android/keystore.properties.
 *
 * It is idempotent: running it twice does not double-inject.
 *
 * Signing values are read at build time from android/keystore.properties:
 *   storeFile=release.p12      (relative to android/app)
 *   storePassword=...
 *   keyAlias=...
 *   keyPassword=...
 *   storeType=PKCS12
 *
 * No secrets are stored in the repository. keystore.properties and the .p12
 * are created only inside the CI runner from GitHub Secrets.
 */

const fs = require('fs');
const path = require('path');

const gradlePath = path.join(
  __dirname,
  '..',
  'android',
  'app',
  'build.gradle'
);

if (!fs.existsSync(gradlePath)) {
  console.error(
    '[patch-android-signing] android/app/build.gradle not found. Run `expo prebuild` first.'
  );
  process.exit(1);
}

let gradle = fs.readFileSync(gradlePath, 'utf8');

if (gradle.includes('signingConfigs.release')) {
  console.log('[patch-android-signing] Already patched. Skipping.');
  process.exit(0);
}

// 1) Load keystore.properties near the top of the file (after the first line).
const loaderSnippet = `
// --- AquaLine release signing (injected by scripts/patch-android-signing.js) ---
def aqualineKeystorePropsFile = rootProject.file("keystore.properties")
def aqualineKeystoreProps = new Properties()
if (aqualineKeystorePropsFile.exists()) {
    aqualineKeystoreProps.load(new FileInputStream(aqualineKeystorePropsFile))
}
// --------------------------------------------------------------------------
`;

const lines = gradle.split('\n');
lines.splice(1, 0, loaderSnippet);
gradle = lines.join('\n');

// 2) Add a `release` signing config inside the signingConfigs { } block.
const releaseSigningConfig = `signingConfigs {
        release {
            if (aqualineKeystorePropsFile.exists()) {
                storeFile file(aqualineKeystoreProps['storeFile'])
                storePassword aqualineKeystoreProps['storePassword']
                keyAlias aqualineKeystoreProps['keyAlias']
                keyPassword aqualineKeystoreProps['keyPassword']
                storeType aqualineKeystoreProps['storeType'] ?: 'PKCS12'
            }
        }`;

if (!gradle.includes('signingConfigs {')) {
  console.error('[patch-android-signing] Could not find signingConfigs block.');
  process.exit(1);
}
gradle = gradle.replace('signingConfigs {', releaseSigningConfig);

// 3) Point the release build type at the release signing config.
//    The generated file references `signingConfig signingConfigs.debug`
//    twice (debug + release build types). The release build type is the last
//    occurrence, so replace the final one only.
const marker = 'signingConfig signingConfigs.debug';
const lastIndex = gradle.lastIndexOf(marker);
if (lastIndex === -1) {
  console.error('[patch-android-signing] Could not find release signingConfig reference.');
  process.exit(1);
}
gradle =
  gradle.slice(0, lastIndex) +
  'signingConfig signingConfigs.release' +
  gradle.slice(lastIndex + marker.length);

fs.writeFileSync(gradlePath, gradle, 'utf8');
console.log('[patch-android-signing] Release signing configuration injected successfully.');
