# Stock Inventory Management

A modern Android application for managing stock inventory using Jetpack Compose and Material Design 3.

## Features

- 📱 Modern UI built with Jetpack Compose
- 🎨 Material Design 3 with dynamic color support
- 🔧 Kotlin-based development
- 🎯 Responsive design for all screen sizes
- 📊 Stock management functionality

## Tech Stack

- **Language**: Kotlin 2.0.21
- **UI Framework**: Jetpack Compose
- **Design**: Material Design 3
- **Build System**: Gradle 9.0.1
- **Target SDK**: Android 15 (API 36)
- **Min SDK**: Android 5.0 (API 21)
- **IDE**: Android Studio

## Project Structure

```
StockInventoryManagement/
├── app/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/om/gokukumar/stockmanagement/
│   │   │   │   ├── MainActivity.kt
│   │   │   │   └── ui/theme/
│   │   │   │       ├── Color.kt
│   │   │   │       ├── Theme.kt
│   │   │   │       └── Type.kt
│   │   │   ├── res/
│   │   │   │   ├── values/
│   │   │   │   ├── drawable/
│   │   │   │   ├── mipmap/
│   │   │   │   └── xml/
│   │   │   └── AndroidManifest.xml
│   │   ├── androidTest/
│   │   └── test/
│   └── build.gradle
├── gradle/
│   └── libs.versions.toml
├── build.gradle
├── settings.gradle
└── gradle.properties
```

## Getting Started

### Prerequisites
- Android Studio Koala or later
- JDK 11 or higher
- Android SDK 36

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Ganeshsharma0200/StockInventoryManagement.git
cd StockInventoryManagement
```

2. Open the project in Android Studio:
```bash
Android Studio → Open → Select the project folder
```

3. Sync Gradle files:
```bash
Build → Clean Project
Build → Rebuild Project
```

### Running the App

1. **Using Android Studio:**
   - Select an emulator or connect a physical device
   - Press `Shift + F10` or click the Run button
   - The app will build and launch on your device

2. **Using Command Line:**
```bash
./gradlew build          # Build the project
./gradlew installDebug   # Install on connected device
```

## Dependencies

### Core AndroidX Libraries
- androidx.core:core-ktx (1.17.0)
- androidx.lifecycle:lifecycle-runtime-ktx (2.10.0)
- androidx.activity:activity-compose (1.12.3)

### Jetpack Compose
- androidx.compose:compose-bom (2024.09.00)
- androidx.compose.ui:ui
- androidx.compose.ui:ui-graphics
- androidx.compose.ui:ui-tooling-preview
- androidx.compose.material3:material3

### Testing
- junit (4.13.2)
- androidx.test.ext:junit (1.3.0)
- androidx.test.espresso:espresso-core (3.7.0)

## Build Variants

### Debug
- Optimized for development and testing
- Debuggable application
- Default variant

### Release
- ProGuard code obfuscation enabled
- Optimized for production deployment

## Configuration

### Gradle Properties
- **JVM Memory**: 2048 MB
- **AndroidX Support**: Enabled
- **R Class Namespacing**: Enabled
- **Kotlin Code Style**: Official

## Future Enhancements

- [ ] Database integration (Room)
- [ ] Backend API integration
- [ ] User authentication
- [ ] Real-time inventory sync
- [ ] Push notifications
- [ ] Dark mode optimization

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Author

**Ganesh Sharma**
- GitHub: [@Ganeshsharma0200](https://github.com/Ganeshsharma0200)
- Email: ganeshsharma01200@gmail.com

## Support

For support, email ganeshsharma01200@gmail.com or open an issue on GitHub.

## Changelog

### Version 1.0 (Initial Release)
- Initial project setup
- Jetpack Compose UI implementation
- Material Design 3 theme setup
- Basic activity and composables structure

---

**Last Updated**: May 2026
