# Project Nexus: Offline Attendance System using Biometric-Gated BLE Advertising and Edge Intelligence

This repository contains a privacy-preserving, automated attendance system leveraging BLE signal analysis, edge intelligence, and biometric authentication. It is designed for scalable, real-time, and secure attendance in academic environments.

## Repository Structure

- `Attendance_Edge/` — ESP32 firmware for edge device (Arduino C++)
- `BLEAttendanceApp/` — React Native mobile app (Android/iOS, TypeScript, Kotlin, Swift)
- `.github/` — GitHub Actions CI/CD workflows
- `LICENSE` — MIT License
- `CONTRIBUTING.md` — Contribution guidelines
- `CODE_OF_CONDUCT.md` — Code of conduct

## Highlights
- BLE-based passive detection and temporal RSSI fingerprinting
- Edge device runs lightweight classification for presence
- Biometric-gated attendance marking (Android/iOS)
- No PII stored; device IDs are anonymized and hashed
- Real-time dashboard integration (not included)

## Quick Start
1. See `BLEAttendanceApp/README.md` for full setup and usage instructions.
2. Flash `Attendance_Edge/Attendance_Edge.ino` to ESP32 after installing required libraries.
3. Run the React Native app on Android/iOS device.

---

For more details, see the documentation in each subfolder.
