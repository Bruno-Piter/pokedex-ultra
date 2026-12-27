import java.util.Properties

plugins { id("com.android.application") }

// Made once with keytool and kept out of git. Updates only install over the app when
// they are signed with the same key: without it, the app has to be uninstalled first.
val signing = Properties().apply {
    rootProject.file("signing/signing.properties").takeIf { it.exists() }?.inputStream()?.use(::load)
}

android {
    namespace = "app.pokedexultra"
    compileSdk = 35

    defaultConfig {
        applicationId = "app.pokedexultra"
        minSdk = 30
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }
    buildFeatures { buildConfig = true }
    signingConfigs {
        if (!signing.isEmpty) create("release") {
            storeFile = rootProject.file("signing/release.jks")
            storePassword = signing.getProperty("password")
            keyAlias = "pokedex-ultra"
            keyPassword = signing.getProperty("password")
        }
    }
    buildTypes {
        // The site running on this computer: npm start, then adb reverse tcp:3000 tcp:3000
        debug {
            applicationIdSuffix = ".debug"
            buildConfigField("String", "SITE", "\"http://localhost:3000\"")
        }
        release {
            signingConfig = signingConfigs.findByName("release")
            buildConfigField("String", "SITE", "\"https://pokedex-ultra-gamma.vercel.app\"")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
