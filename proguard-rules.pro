# AquaLine Tracker — ProGuard / R8 rules for release builds.
# Standard React Native + Hermes + Expo keep rules. No third-party
# obfuscation tooling is used; this is plain R8 with the optimized config.
#
# During `expo prebuild` this file is copied to android/app/proguard-rules.pro.

# --- React Native core ---
-keep,allowobfuscation @interface com.facebook.proguard.annotations.DoNotStrip
-keep,allowobfuscation @interface com.facebook.proguard.annotations.KeepGettersAndSetters
-keep @com.facebook.proguard.annotations.DoNotStrip class *
-keepclassmembers class * {
    @com.facebook.proguard.annotations.DoNotStrip *;
}

-keep class com.facebook.react.** { *; }
-keep class com.facebook.jni.** { *; }
-dontwarn com.facebook.react.**

# --- Hermes ---
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }

# --- Expo modules ---
-keep class expo.modules.** { *; }
-dontwarn expo.modules.**

# --- AsyncStorage ---
-keep class com.reactnativecommunity.asyncstorage.** { *; }

# --- Keep JS-callable native methods ---
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod <methods>;
}

# --- Annotations & generics ---
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes InnerClasses
-keepattributes EnclosingMethod

# --- Suppress common noisy warnings ---
-dontwarn okio.**
-dontwarn javax.annotation.**
