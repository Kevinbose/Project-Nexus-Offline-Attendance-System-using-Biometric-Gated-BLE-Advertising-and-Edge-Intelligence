
# BLE Edge Attendance: Privacy-Preserving Automated System

## Project Overview

**BLE Edge Attendance** is an innovative, privacy-preserving, and automated attendance tracking system designed for large-scale academic environments. It leverages Bluetooth Low Energy (BLE) signal analysis and edge intelligence to passively detect and verify user presence, eliminating the need for manual input or biometric identification. This project is being presented at an IEEE conference in a top 100 NIRF-ranked institution.

---

## Table of Contents
- [Architecture](#architecture)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Directory Structure](#directory-structure)
- [Setup & Installation](#setup--installation)
- [How It Works](#how-it-works)
- [Privacy & Security](#privacy--security)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## Architecture

- **Edge Device (ESP32):**
	- Scans for BLE signals from mobile devices.
	- Implements temporal RSSI fingerprinting to distinguish between transient and stationary devices.
	- Runs a lightweight classification model to infer user presence based on signal stability (variance, dwell time).
	- Broadcasts anonymized attendance status to mobile devices.

- **Mobile App (React Native):**
	- Initiates BLE broadcasts with anonymized, hashed device IDs.
	- Handles user interaction, timer, and biometric authentication (Android: fingerprint/face).
	- Communicates with the edge device for attendance marking.

- **Dashboard (Not included in this repo):**
	- Receives processed attendance data for real-time visualization and integration with institutional systems.

---

## Features
- **Privacy-Preserving:** No personally identifiable information is stored; device IDs are anonymized and hashed.
- **Automated Detection:** Passive BLE scanning and temporal RSSI analysis for accurate presence detection.
- **Edge Intelligence:** On-device classification to filter out passersby and only mark seated users.
- **Biometric Verification:** Optional biometric prompt for secure attendance marking (Android).
- **Cross-Platform:** Supports both Android and iOS (React Native app).
- **Scalable:** Designed for large classrooms and auditoriums without extra user hardware.

---

## Technology Stack
- **Edge Device:** ESP32, Arduino C++ (BLE libraries)
- **Mobile App:** React Native (TypeScript), Android (Kotlin Native Module), iOS (Swift)
- **BLE Libraries:** react-native-ble-manager, react-native-base64
- **Biometric Auth:** AndroidX Biometric
- **Build Tools:** Metro, Gradle, CocoaPods, Jest
- **Testing:** Jest, React Test Renderer

---

## Directory Structure
```
Attendance_Edge/           # ESP32 firmware for edge device
	Attendance_Edge.ino      # Main Arduino sketch
BLEAttendanceApp/          # React Native mobile app
	App.tsx                  # Main app logic/UI
	android/                 # Android native code (Kotlin)
		app/src/main/java/com/bleattendanceapp/
			BLEAdvertiserModule.kt  # BLE + Biometric native module
			MainActivity.kt
			MainApplication.kt
		...
	ios/                     # iOS native code (Swift, Xcode project)
		BLEAttendanceApp/
			AppDelegate.swift
			Info.plist
			...
	__tests__/               # Jest/React Native tests
	...                      # Config, assets, docs
```

---

## Setup & Installation

### Prerequisites
- Node.js (>= 18.x)
- npm or Yarn
- Android Studio (for Android build)
- Xcode + CocoaPods (for iOS build)
- ESP32 development board + Arduino IDE

### Mobile App (React Native)
1. **Install dependencies:**
	 ```sh
	 npm install
	 # or
	 yarn install
	 ```
2. **Start Metro bundler:**
	 ```sh
	 npm start
	 # or
	 yarn start
	 ```
3. **Run on Android:**
	 ```sh
	 npm run android
	 # or
	 yarn android
	 ```
4. **Run on iOS:**
	 - Install CocoaPods dependencies:
		 ```sh
		 bundle install
		 bundle exec pod install
		 ```
	 - Then:
		 ```sh
		 npm run ios
		 # or
		 yarn ios
		 ```

### Edge Device (ESP32)
1. Open `Attendance_Edge/Attendance_Edge.ino` in Arduino IDE.
2. Install required libraries: `BLEDevice`, `BLEUtils`, `BLEScan`, `BLEAdvertising`.
3. Flash to ESP32 board.

---

## How It Works
1. **User opens the mobile app and starts BLE broadcast.**
2. **ESP32 edge device scans for BLE signals, analyzes RSSI stability, and opens attendance window after 30s of stable presence.**
3. **User completes biometric verification (Android) to mark attendance.**
4. **ESP32 receives final broadcast, marks attendance, and sends anonymized data to dashboard.**

---

## Privacy & Security
- Device IDs are anonymized and hashed before transmission.
- No personal data is stored on the edge device or app.
- Biometric authentication is handled natively and never leaves the device.

---

## Testing
- Run unit tests:
	```sh
	npm test
	# or
	yarn test
	```
- Test BLE and biometric flows on real devices (emulators may not support BLE/biometrics).

---

## Troubleshooting
- Ensure all permissions (Bluetooth, Location, Biometric) are granted.
- For iOS, run `pod install` after dependency changes.
- For Android, use a real device for BLE/biometric features.

---

## Contributing
Pull requests are welcome! Please open issues for feature requests or bugs.

---

## License
This project is licensed under the MIT License.
