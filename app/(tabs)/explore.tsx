// import ParallaxScrollView from '@/components/parallax-scroll-view';
// import { IconSymbol } from '@/components/ui/icon-symbol';
// import React, { useEffect, useState } from 'react';
// import {
//     Alert,
//     AppState,
//     NativeModules,
//     Platform,
//     StyleSheet,
//     Text,
//     TouchableOpacity,
//     View
// } from 'react-native';

// const { AppBlockerModule } = NativeModules;

// export default function TabTwoScreen() {
//   const [isChromeBlocked, setIsChromeBlocked] = useState(false);
//   const [hasAccessibilityPermission, setHasAccessibilityPermission] = useState(false);
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     // Check permissions when component mounts
//     checkPermissionsAndStatus();

//     // Listen for app state changes (when user returns from settings)
//     const subscription = AppState.addEventListener('change', nextAppState => {
//       if (nextAppState === 'active') {
//         checkPermissionsAndStatus();
//       }
//     });

//     return () => {
//       subscription.remove();
//     };
//   }, []);

//   const checkPermissionsAndStatus = async () => {
//     await checkAccessibilityPermission();
//     await checkBlockStatus();
//     setIsLoading(false);
//   };

//   const checkAccessibilityPermission = async () => {
//     if (Platform.OS !== 'android') {
//       console.log('Not Android platform');
//       return;
//     }

//     if (!AppBlockerModule) {
//       console.error('AppBlockerModule is not available');
//       Alert.alert('Error', 'Native module not found. Please rebuild the app.');
//       return;
//     }

//     try {
//       const hasPermission = await AppBlockerModule.hasAccessibilityPermission();
//       console.log('Has accessibility permission:', hasPermission);
//       setHasAccessibilityPermission(hasPermission);
//     } catch (error) {
//       console.error('Error checking accessibility permission:', error);
//       setHasAccessibilityPermission(false);
//     }
//   };

//   const checkBlockStatus = async () => {
//     if (Platform.OS !== 'android' || !AppBlockerModule) {
//       return;
//     }

//     try {
//       const isBlocked = await AppBlockerModule.isChromeBlocked();
//       console.log('Is Chrome blocked:', isBlocked);
//       setIsChromeBlocked(isBlocked);
//     } catch (error) {
//       console.error('Error checking block status:', error);
//       setIsChromeBlocked(false);
//     }
//   };

//   const requestAccessibilityPermission = async () => {
//     if (!AppBlockerModule) {
//       Alert.alert('Error', 'Native module not available. Please rebuild the app.');
//       return;
//     }

//     Alert.alert(
//       'Accessibility Permission Required',
//       'This app needs accessibility service permission to block Chrome.\n\nSteps:\n1. Find your app in the list\n2. Toggle the switch to ON\n3. Return to the app',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Open Settings',
//           onPress: async () => {
//             try {
//               const result = await AppBlockerModule.openAccessibilitySettings();
//               console.log('Opening settings result:', result);
//             } catch (error) {
//               console.error('Error opening accessibility settings:', error);
//               Alert.alert(
//                 'Error',
//                 'Could not open settings. Please go to:\nSettings → Accessibility → Downloaded Services → App Blocker'
//               );
//             }
//           },
//         },
//       ],
//     );
//   };

//   const toggleChromeBlock = async () => {
//     if (Platform.OS !== 'android') {
//       Alert.alert('Not Supported', 'App blocking is only available on Android');
//       return;
//     }

//     if (!AppBlockerModule) {
//       Alert.alert('Error', 'Native module not available. Please rebuild the app.');
//       return;
//     }

//     if (!hasAccessibilityPermission) {
//       Alert.alert(
//         'Permission Required',
//         'Please grant accessibility permission first',
//         [
//           { text: 'Cancel', style: 'cancel' },
//           { text: 'Grant Permission', onPress: requestAccessibilityPermission }
//         ]
//       );
//       return;
//     }

//     try {
//       if (isChromeBlocked) {
//         await AppBlockerModule.unblockChrome();
//         setIsChromeBlocked(false);
//         Alert.alert('Success', 'Chrome has been unblocked');
//       } else {
//         await AppBlockerModule.blockChrome();
//         setIsChromeBlocked(true);
//         Alert.alert(
//           'Success',
//           'Chrome is now blocked!\n\nTry opening Chrome to test the blocking.'
//         );
//       }
//     } catch (error) {
//       console.error('Error toggling Chrome block:', error);
//       Alert.alert('Error', `Failed to toggle Chrome block: ${error}`);
//     }
//   };

//   if (isLoading) {
//     return (
//       <ParallaxScrollView
//         headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
//         headerImage={
//           <IconSymbol
//             size={310}
//             color="#808080"
//             name="chevron.left.forwardslash.chevron.right"
//             style={styles.headerImage}
//           />
//         }
//       >
//         <View style={styles.container}>
//           <Text style={styles.title}>Loading...</Text>
//         </View>
//       </ParallaxScrollView>
//     );
//   }

//   return (
//     <ParallaxScrollView
//       headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
//       headerImage={
//         <IconSymbol
//           size={310}
//           color="#808080"
//           name="chevron.left.forwardslash.chevron.right"
//           style={styles.headerImage}
//         />
//       }
//     >
//       <View style={styles.container}>
//         <Text style={styles.title}>Chrome App Blocker</Text>
        
//         {Platform.OS !== 'android' && (
//           <View style={styles.warningContainer}>
//             <Text style={styles.warningText}>
//               ⚠️ This feature is only available on Android
//             </Text>
//           </View>
//         )}

//         {Platform.OS === 'android' && !AppBlockerModule && (
//           <View style={styles.warningContainer}>
//             <Text style={styles.warningText}>
//               ⚠️ Native module not loaded. Please rebuild the app.
//             </Text>
//           </View>
//         )}

//         {Platform.OS === 'android' && AppBlockerModule && !hasAccessibilityPermission && (
//           <View style={styles.warningContainer}>
//             <Text style={styles.warningText}>
//               ⚠️ Accessibility permission required
//             </Text>
//             <Text style={[styles.warningText, { fontSize: 14, marginTop: 10 }]}>
//               Enable the accessibility service in Settings to block Chrome
//             </Text>
//             <TouchableOpacity
//               style={styles.permissionButton}
//               onPress={requestAccessibilityPermission}
//             >
//               <Text style={styles.permissionButtonText}>
//                 Grant Permission
//               </Text>
//             </TouchableOpacity>
//           </View>
//         )}

//         {Platform.OS === 'android' && AppBlockerModule && hasAccessibilityPermission && (
//           <View style={styles.successContainer}>
//             <Text style={styles.successText}>
//               ✓ Accessibility permission granted
//             </Text>
//           </View>
//         )}

//         <TouchableOpacity
//           style={[
//             styles.blockButton,
//             isChromeBlocked ? styles.blockButtonActive : styles.blockButtonInactive,
//             (!hasAccessibilityPermission || !AppBlockerModule) && styles.blockButtonDisabled
//           ]}
//           onPress={toggleChromeBlock}
//           disabled={!hasAccessibilityPermission || !AppBlockerModule}
//         >
//           <Text style={styles.blockButtonText}>
//             {isChromeBlocked ? '🔓 Unblock Chrome' : '🔒 Block Chrome'}
//           </Text>
//         </TouchableOpacity>

//         <View style={styles.statusContainer}>
//           <Text style={styles.statusLabel}>Status:</Text>
//           <Text
//             style={[
//               styles.statusText,
//               isChromeBlocked ? styles.statusBlocked : styles.statusUnblocked,
//             ]}
//           >
//             {isChromeBlocked ? 'Chrome is BLOCKED' : 'Chrome is UNBLOCKED'}
//           </Text>
//         </View>

//         <View style={styles.infoContainer}>
//           <Text style={styles.infoTitle}>How it works:</Text>
//           <Text style={styles.infoText}>
//             • Grant accessibility permission to enable blocking
//           </Text>
//           <Text style={styles.infoText}>
//             • Toggle blocking ON to prevent Chrome from opening
//           </Text>
//           <Text style={styles.infoText}>
//             • You'll see a block message when trying to open Chrome
//           </Text>
//           <Text style={styles.infoText}>
//             • Return here anytime to unblock Chrome
//           </Text>
//         </View>

//         <TouchableOpacity
//           style={styles.refreshButton}
//           onPress={checkPermissionsAndStatus}
//         >
//           <Text style={styles.refreshButtonText}>
//             🔄 Refresh Status
//           </Text>
//         </TouchableOpacity>
//       </View>
//     </ParallaxScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   headerImage: {
//     color: '#808080',
//     bottom: -90,
//     left: -35,
//     position: 'absolute',
//   },
//   container: {
//     padding: 20,
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     marginBottom: 20,
//     textAlign: 'center',
//   },
//   warningContainer: {
//     backgroundColor: '#FFF3CD',
//     padding: 15,
//     borderRadius: 8,
//     marginBottom: 20,
//     borderWidth: 1,
//     borderColor: '#FFE69C',
//   },
//   warningText: {
//     fontSize: 16,
//     color: '#856404',
//     marginBottom: 10,
//     textAlign: 'center',
//   },
//   successContainer: {
//     backgroundColor: '#D4EDDA',
//     padding: 15,
//     borderRadius: 8,
//     marginBottom: 20,
//     borderWidth: 1,
//     borderColor: '#C3E6CB',
//   },
//   successText: {
//     fontSize: 16,
//     color: '#155724',
//     textAlign: 'center',
//     fontWeight: 'bold',
//   },
//   permissionButton: {
//     backgroundColor: '#FFC107',
//     padding: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginTop: 10,
//   },
//   permissionButtonText: {
//     color: '#000',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   blockButton: {
//     padding: 20,
//     borderRadius: 12,
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   blockButtonInactive: {
//     backgroundColor: '#DC3545',
//   },
//   blockButtonActive: {
//     backgroundColor: '#28A745',
//   },
//   blockButtonDisabled: {
//     backgroundColor: '#6C757D',
//     opacity: 0.5,
//   },
//   blockButtonText: {
//     color: '#FFF',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   statusContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 30,
//   },
//   statusLabel: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginRight: 10,
//   },
//   statusText: {
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   statusBlocked: {
//     color: '#DC3545',
//   },
//   statusUnblocked: {
//     color: '#28A745',
//   },
//   infoContainer: {
//     backgroundColor: '#F8F9FA',
//     padding: 15,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#DEE2E6',
//     marginBottom: 20,
//   },
//   infoTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginBottom: 10,
//   },
//   infoText: {
//     fontSize: 14,
//     color: '#6C757D',
//     marginBottom: 5,
//   },
//   refreshButton: {
//     backgroundColor: '#007BFF',
//     padding: 15,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   refreshButtonText: {
//     color: '#FFF',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
// });