plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android {
    namespace = "com.liflog.app"
    compileSdk = 35
    defaultConfig { applicationId = "com.liflog.app"; minSdk = 26; targetSdk = 34; versionCode = 1; versionName = "1.0" }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}
dependencies {
    implementation("androidx.activity:activity-ktx:1.9.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.health.connect:connect-client:1.1.0-alpha10")
}
// the website in /web is the app's UI: copied into the APK at build time
tasks.register<Copy>("copyWeb") { from("../web"); into("src/main/assets") }
tasks.named("preBuild") { dependsOn("copyWeb") }
