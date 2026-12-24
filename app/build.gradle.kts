plugins { id("com.android.application") }

android {
    namespace = "io.github.phillhf.steinreise"
    compileSdk = 37
    defaultConfig {
        applicationId = "io.github.phillhf.steinreise"
        minSdk = 26
        targetSdk = 37
        versionCode = 5
        versionName = "0.3.1"
    }
    signingConfigs {
        val ordner = rootDir.resolve("../steinreise-keys")
        if (ordner.resolve("steinreise.jks").exists()) {
            create("release") {
                storeFile = ordner.resolve("steinreise.jks")
                storePassword = ordner.resolve("passwort.txt").readText().trim()
                keyAlias = "steinreise"
                keyPassword = storePassword
            }
        }
    }
    buildTypes {
        release {
            // Ohne den Schlüsselordner neben dem Projekt wird mit dem Testschlüssel signiert
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
