package com.bleattendanceapp

import android.bluetooth.BluetoothAdapter
import android.bluetooth.le.*
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import com.facebook.react.bridge.*
import java.util.UUID

class BLEAdvertiserModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "BLEAdvertiser"

    private var advertiser: BluetoothLeAdvertiser? = null
    private var callback: AdvertiseCallback? = null

    // ---------- Biometric Authentication ----------
    @ReactMethod
    fun authenticateUser(promise: Promise) {
        val activity = reactApplicationContext.currentActivity as? FragmentActivity
            ?: run {
                promise.resolve("FAIL")
                return
            }

        activity.runOnUiThread {
            val executor = ContextCompat.getMainExecutor(activity)
            val biometricPrompt = BiometricPrompt(
                activity,
                executor,
                object : BiometricPrompt.AuthenticationCallback() {
                    override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                        promise.resolve("SUCCESS")
                    }
                    override fun onAuthenticationFailed() {
                        promise.resolve("FAIL")
                    }
                }
            )

            val promptInfo = BiometricPrompt.PromptInfo.Builder()
                .setTitle("Verify Identity")
                .setSubtitle("Use fingerprint or face")
                .setNegativeButtonText("Cancel")
                .build()

            biometricPrompt.authenticate(promptInfo)
        }
    }

    // ---------- Start normal advertising ----------
    @ReactMethod
    fun startAdvertising() {
        println(">>> startAdvertising called")
        startAdvertisingWithSuffix("")
    }

    // ---------- Start final broadcast (after biometric success) ----------
    @ReactMethod
    fun startFinalBroadcast() {
        startAdvertisingWithSuffix("|F")
        // Stop after 10 seconds
        android.os.Handler().postDelayed({
            advertiser?.stopAdvertising(callback)
        }, 10000)
    }

    private fun startAdvertisingWithSuffix(suffix: String) {
        val adapter = BluetoothAdapter.getDefaultAdapter()
        if (adapter == null || !adapter.isEnabled) {
            println("Bluetooth not available/off")
            return
        }

        advertiser = adapter.bluetoothLeAdvertiser
        if (advertiser == null) {
            println("BLE advertiser not supported")
            return
        }

        callback?.let { advertiser?.stopAdvertising(it) }

        val settings = AdvertiseSettings.Builder()
            .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_LOW_LATENCY)
            .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_HIGH)
            .setConnectable(false)
            .build()

        val studentId = "22BCE1234"
        val payload = studentId + suffix
        val manufacturerData = payload.toByteArray(Charsets.UTF_8)

        val data = AdvertiseData.Builder()
            .addManufacturerData(0x1234, manufacturerData)
            .build()

        callback = object : AdvertiseCallback() {
            override fun onStartSuccess(settingsInEffect: AdvertiseSettings?) {
                println("BLE Advertising started: $payload")
            }
            override fun onStartFailure(errorCode: Int) {
                println("BLE start failure: $errorCode")
            }
        }

        advertiser?.startAdvertising(settings, data, callback)
    }
}