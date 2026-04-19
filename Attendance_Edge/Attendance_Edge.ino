#include <BLEDevice.h>
#include <BLEUtils.h>
#include <BLEScan.h>
#include <BLEAdvertising.h>

BLEScan* pBLEScan;
BLEAdvertising* pAdvertising;

bool attendanceMarked = false;
bool attendanceWindowOpen = false;
unsigned long totalStableMs = 0;
unsigned long stableStartMs = 0;
bool currentlyStable = false;

#define WINDOW_SIZE 5
int rssiBuffer[WINDOW_SIZE];
int rssiIndex = 0;
bool haveEnoughSamples = false;

bool isStable() {
  int minRSSI = 1000, maxRSSI = -1000;
  for (int i = 0; i < WINDOW_SIZE; i++) {
    if (rssiBuffer[i] < minRSSI) minRSSI = rssiBuffer[i];
    if (rssiBuffer[i] > maxRSSI) maxRSSI = rssiBuffer[i];
  }
  return (maxRSSI - minRSSI) < 12;
}

void sendStatus(String msg) {
  // 1. Stop scanning to free up the radio
  pBLEScan->stop();
  pBLEScan->clearResults();

  // 2. Build the Manufacturer Data (Company ID 0x1234 -> 0x34, 0x12 little endian)
  String manufData;
  manufData += (char)0x34;
  manufData += (char)0x12;
  manufData += msg;

  // 3. Configure the Advertisement
  BLEAdvertisementData advData;
  advData.setName("EDGE"); // 🚨 CRITICAL FIX: Forces the phone to recognize the device name
  advData.setManufacturerData(manufData);
  
  pAdvertising->setAdvertisementData(advData);
  pAdvertising->start();
  
  // Do not print the constant RUN/PAUSE status once attendance is fully marked
  if (!attendanceMarked || msg == "EDGE|DONE") {
    Serial.println("📡 SENT: " + msg);
  }
  
  // 🚨 CRITICAL FIX: Hold the broadcast for 1.5s so Android doesn't miss it
  delay(1500); 
  
  pAdvertising->stop();
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("🚀 ESP32 STARTED - PROTOTYPE READY");

  BLEDevice::init("EDGE");
  pBLEScan = BLEDevice::getScan();
  pBLEScan->setActiveScan(true);
  pBLEScan->setInterval(100);
  pBLEScan->setWindow(99);

  pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->setScanResponse(true); // Changed to true to help Android discovery
  pAdvertising->setMinPreferred(0x06);
  pAdvertising->setMaxPreferred(0x12);
}

void loop() {
  if (attendanceMarked) {
    sendStatus("EDGE|DONE");
    delay(5000);
    return;
  }

  // Start a fresh scan for 2 seconds
  BLEScanResults* foundDevices = pBLEScan->start(2, false);

  bool foundTarget = false;
  int currentRSSI = 0;

  for (int i = 0; i < foundDevices->getCount(); i++) {
    BLEAdvertisedDevice device = foundDevices->getDevice(i);
    if (device.haveManufacturerData()) {
      String raw = device.getManufacturerData();
      if (raw.length() <= 2) continue;

      String payload = raw.substring(2);
      String clean = "";
      for (unsigned int j = 0; j < payload.length(); j++) {
        char c = payload[j];
        if (c >= 32 && c <= 126) clean += c;
      }

      // 🚨 1. CHECK FOR THE FINAL BIOMETRIC BROADCAST FIRST
      if (clean.indexOf("22BCE1234|F") != -1) {
        if (!attendanceMarked) {
          Serial.println("\n==================================================");
          Serial.println("🔐 BIOMETRIC VERIFIED ON EDGE DEVICE");
          Serial.println("✅ ATTENDANCE SECURELY MARKED FOR ID: 22BCE1234");
          Serial.println("==================================================\n");
          attendanceMarked = true;
        }
        foundTarget = true;
        currentRSSI = device.getRSSI();
        break;
      }
      // 🚨 2. CHECK FOR THE STANDARD PROXIMITY BROADCAST
      else if (clean.indexOf("22BCE1234") != -1) {
        foundTarget = true;
        currentRSSI = device.getRSSI();
        break;
      }
    }
  }

  if (foundTarget && !attendanceMarked) {
    rssiBuffer[rssiIndex % WINDOW_SIZE] = currentRSSI;
    rssiIndex++;
    if (rssiIndex >= WINDOW_SIZE) haveEnoughSamples = true;

    bool stable = haveEnoughSamples ? isStable() : false;

    if (stable != currentlyStable) {
      if (stable) {
        stableStartMs = millis();
        currentlyStable = true;
      } else {
        totalStableMs += (millis() - stableStartMs);
        currentlyStable = false;
      }
    }

    unsigned long currentTotal = totalStableMs;
    if (currentlyStable) currentTotal += (millis() - stableStartMs);

    if (!attendanceWindowOpen && currentTotal >= 30000) {
      attendanceWindowOpen = true;
      sendStatus("EDGE|TIME:30|STATE:READY");
    } else {
      int seconds = currentTotal / 1000;
      String stateStr = currentlyStable ? "RUN" : "PAUSE";
      // Fixed the seconds/30 back to seconds so it logs the correct time
      sendStatus("EDGE|TIME:" + String(seconds) + "|STATE:" + stateStr);
    }
  } else {
    if (currentlyStable) {
      totalStableMs += (millis() - stableStartMs);
      currentlyStable = false;
    }
  }

  delay(100); // Brief pause before next scan cycle
}