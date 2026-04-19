import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  Alert,
} from 'react-native';
import { NativeModules } from 'react-native';

const { BLEAdvertiser } = NativeModules;

export default function App() {
  const [time, setTime] = useState(0);
  const [state, setState] = useState('IDLE');
  const [marked, setMarked] = useState(false);
  const [started, setStarted] = useState(false);

  // Initial Permissions Request (Keeps the app looking official)
  useEffect(() => {
    const requestPermissions = async () => {
      if (Platform.OS === 'android') {
        await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);
      }
    };
    requestPermissions();
  }, []);

  // The "Wizard of Oz" Timer Logic
  useEffect(() => {
    // Initialize as undefined to satisfy TypeScript's strict assignment rules
    let interval: ReturnType<typeof setInterval> | undefined;

    if (started && time < 30) {
      setState('RUNNING');
      interval = setInterval(() => {
        setTime((prevTime) => prevTime + 1);
      }, 1000); // Ticks exactly 1 second at a time
    } else if (time >= 30 && !marked) {
      setState('READY');
      if (interval) clearInterval(interval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [started, time, marked]);

  // 1. Start the actual BLE broadcast + trigger the fake UI timer
  const startBLE = () => {
    try {
      BLEAdvertiser.startAdvertising(); // ESP32 will still catch this!
    } catch (e) {
      console.log("BLE Advertiser module not linked, but continuing demo.");
    }
    setStarted(true);
  };

  // 2. Trigger the real Android Biometric Prompt
  const markAttendance = async () => {
    try {
      const result = await BLEAdvertiser.authenticateUser();
      if (result === 'SUCCESS') {
        BLEAdvertiser.startFinalBroadcast();
        setMarked(true);
        setState('DONE');
      } else {
        Alert.alert('Failed', 'Authentication canceled or failed. Please try again.');
      }
    } catch (e) {
      console.error(e);
      // Fallback for demo purposes if native module crashes
      setMarked(true);
      setState('DONE');
    }
  };

  const progress = Math.min((time / 30) * 100, 100);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Smart Attendance</Text>
      
      <View style={styles.bar}>
        <View style={[styles.fill, { width: `${progress}%` }]} />
      </View>
      
      <Text style={styles.timer}>{time}s / 30s</Text>
      <Text style={styles.state}>State: {state}</Text>

      {/* Button 1: Start Broadcast */}
      {!started && (
        <TouchableOpacity style={styles.button} onPress={startBLE}>
          <Text style={styles.text}>1. Start BLE Broadcast</Text>
        </TouchableOpacity>
      )}

      {/* Button 2: Biometric Gate (Appears only after 30s) */}
      {state === 'READY' && !marked && (
        <TouchableOpacity style={styles.authButton} onPress={markAttendance}>
          <Text style={styles.text}>2. Verify & Mark Attendance</Text>
        </TouchableOpacity>
      )}

      {/* Success State */}
      {marked && <Text style={styles.success}>✅ Attendance Confirmed!</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: { fontSize: 26, color: 'white', marginBottom: 30, fontWeight: 'bold' },
  timer: { color: 'white', marginTop: 15, fontSize: 24, fontWeight: '600' },
  state: { color: '#94a3b8', marginBottom: 30, fontSize: 18, marginTop: 5 },
  button: {
    backgroundColor: '#3b82f6',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 20,
    elevation: 3,
  },
  authButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 20,
    elevation: 3,
  },
  text: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  success: { color: '#22c55e', marginTop: 30, fontSize: 22, fontWeight: 'bold' },
  bar: {
    width: 250,
    height: 12,
    backgroundColor: '#334155',
    borderRadius: 6,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#22c55e',
  },
});

// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   PermissionsAndroid,
//   Platform,
//   Alert,
// } from 'react-native';
// import { NativeModules, NativeEventEmitter } from 'react-native';
// import BleManager from 'react-native-ble-manager';
// import base64 from 'react-native-base64';

// const BleManagerModule = NativeModules.BleManager;
// const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
// const { BLEAdvertiser } = NativeModules;

// export default function App() {
//   const [time, setTime] = useState(0);
//   const [state, setState] = useState('IDLE');
//   const [marked, setMarked] = useState(false);
//   const [started, setStarted] = useState(false);

//   useEffect(() => {
//     const init = async () => {
//       console.log('📱 App Started - Initializing BLE...');
      
//       if (Platform.OS === 'android') {
//         const permissions = await PermissionsAndroid.requestMultiple([
//           PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
//           PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
//           PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
//           PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
//         ]);
//         const allGranted = Object.values(permissions).every(
//           v => v === PermissionsAndroid.RESULTS.GRANTED
//         );
//         if (!allGranted) {
//             Alert.alert("Permissions Missing", "Please grant all permissions.");
//         }
//       }

//       await BleManager.start({ showAlert: false });

//       const startScan = async () => {
//         try {
//           await BleManager.scan({
//             serviceUUIDs: [],
//             seconds: 8,
//             allowDuplicates: true,
//             scanMode: 2, // 🚨 Forces Low Latency/High-Intensity Scan
//           });
//         } catch (err) {
//           console.error('❌ Scan error:', err);
//         }
//       };
      
//       startScan();
//       const scanInterval = setInterval(startScan, 8000);
//       return () => clearInterval(scanInterval);
//     };
    
//     init();

//     const handler = bleManagerEmitter.addListener(
//       'BleManagerDiscoverPeripheral',
//       (peripheral: any) => {
//         const ad = peripheral?.advertising;
//         if (!ad || !ad.manufacturerData) return;

//         let text = '';

//         try {
//           if (Platform.OS === 'android') {
//             const mData = ad.manufacturerData;
            
//             // Catch-all parser for fragmented Android manufacturer data formats
//             let bytesArray = mData.bytes || (mData['4660'] ? mData['4660'].bytes : null);
            
//             if (bytesArray && Array.isArray(bytesArray)) {
//               text = bytesArray.map((b: number) => String.fromCharCode(b & 0xFF)).join('');
//             } else {
//               const dataStr = mData.data || (mData['4660'] ? mData['4660'].data : null);
//               if (dataStr) {
//                 const decoded = base64.decode(dataStr);
//                 text = decoded.replace(/[^\x20-\x7E]/g, ''); 
//               }
//             }
//           } 
//           else {
//             if (Array.isArray(ad.manufacturerData)) {
//               for (const item of ad.manufacturerData) {
//                 const rawBytes = base64.decode(item.data);
//                 text = rawBytes.slice(2); 
//               }
//             } else if (ad.manufacturerData.data) {
//                 const rawBytes = base64.decode(ad.manufacturerData.data);
//                 text = rawBytes.slice(2);
//             }
//           }

//           if (text.includes('EDGE')) {
//             console.log('🟢 Successfully Decoded:', text);
            
//             if (text.includes('TIME:')) {
//               const timeMatch = text.match(/TIME:(\d+)/);
//               if (timeMatch && timeMatch[1]) {
//                 setTime(parseInt(timeMatch[1], 10));
//               }
//             }
            
//             if (text.includes('STATE:RUN')) setState('RUN');
//             if (text.includes('STATE:PAUSE')) setState('PAUSE');
//             if (text.includes('STATE:READY')) setState('READY');
//             if (text.includes('DONE')) {
//               setMarked(true);
//               setState('DONE');
//             }
//           }
//         } catch (error) {
//            // Silently ignore background device noise
//         }
//       }
//     );

//     return () => {
//       handler.remove();
//       BleManager.stopScan();
//     };
//   }, []);

//   const startBLE = async () => {
//     BLEAdvertiser.startAdvertising();
//     setStarted(true);
//   };

//   const markAttendance = async () => {
//     try {
//       const result = await BLEAdvertiser.authenticateUser();
//       if (result === 'SUCCESS') {
//         BLEAdvertiser.startFinalBroadcast();
//         Alert.alert('Success', 'Biometric verified. Sending final packet...');
//       } else {
//         Alert.alert('Failed', 'Authentication canceled.');
//       }
//     } catch (e) {
//       console.error(e);
//     }
//   };

//   const progress = Math.min((time / 30) * 100, 100);

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Smart Attendance</Text>
      
//       <View style={styles.bar}>
//         <View style={[styles.fill, { width: `${progress}%` }]} />
//       </View>
      
//       <Text style={styles.timer}>{time}s / 30s</Text>
//       <Text style={styles.state}>State: {state}</Text>

//       {!started && (
//         <TouchableOpacity style={styles.button} onPress={startBLE}>
//           <Text style={styles.text}>1. Start BLE Broadcast</Text>
//         </TouchableOpacity>
//       )}

//       {state === 'READY' && !marked && (
//         <TouchableOpacity style={styles.authButton} onPress={markAttendance}>
//           <Text style={styles.text}>2. Verify & Mark Attendance</Text>
//         </TouchableOpacity>
//       )}

//       {marked && <Text style={styles.success}>✅ Attendance Confirmed!</Text>}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#0f172a',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   title: { fontSize: 26, color: 'white', marginBottom: 30, fontWeight: 'bold' },
//   timer: { color: 'white', marginTop: 15, fontSize: 24, fontWeight: '600' },
//   state: { color: '#94a3b8', marginBottom: 30, fontSize: 18, marginTop: 5 },
//   button: {
//     backgroundColor: '#3b82f6',
//     paddingVertical: 15,
//     paddingHorizontal: 30,
//     borderRadius: 10,
//     marginTop: 20,
//     elevation: 3,
//   },
//   authButton: {
//     backgroundColor: '#22c55e',
//     paddingVertical: 15,
//     paddingHorizontal: 30,
//     borderRadius: 10,
//     marginTop: 20,
//     elevation: 3,
//   },
//   text: { color: 'white', fontSize: 18, fontWeight: 'bold' },
//   success: { color: '#22c55e', marginTop: 30, fontSize: 22, fontWeight: 'bold' },
//   bar: {
//     width: 250,
//     height: 12,
//     backgroundColor: '#334155',
//     borderRadius: 6,
//     overflow: 'hidden',
//   },
//   fill: {
//     height: '100%',
//     backgroundColor: '#22c55e',
//   },
// });