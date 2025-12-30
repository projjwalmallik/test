import React, { useState } from 'react';
import {
  Alert,
  Button,
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import {
  check,
  openSettings,
  Permission,
  PERMISSIONS,
  request,
  RESULTS,
} from 'react-native-permissions';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const App = () => {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [permissionStatuses, setPermissionStatuses] = useState<{
    [key: string]: string;
  }>({});

  // Function to check and request a specific permission
  const checkAndRequestPermission = async (
    permission: Permission,
    permissionName: string,
  ): Promise<boolean> => {
    console.log(`\n=== Checking ${permissionName} ===`);

    try {
      // First, check the current permission status
      const checkResult = await check(permission);
      console.log(`${permissionName} check result:`, checkResult);

      setPermissionStatuses((prev) => ({
        ...prev,
        [permissionName]: checkResult,
      }));

      if (checkResult === RESULTS.GRANTED) {
        console.log(`✅ ${permissionName} already granted`);
        Alert.alert('Success', `${permissionName} is already granted!`);
        return true;
      }

      if (checkResult === RESULTS.BLOCKED) {
        console.log(`🚫 ${permissionName} is blocked`);
        Alert.alert(
          'Permission Blocked',
          `${permissionName} was blocked. Please enable it in Settings.`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => openSettings() },
          ],
        );
        return false;
      }

      // Request the permission
      console.log(`Requesting ${permissionName}...`);
      const requestResult = await request(permission);
      console.log(`${permissionName} request result:`, requestResult);

      setPermissionStatuses((prev) => ({
        ...prev,
        [permissionName]: requestResult,
      }));

      switch (requestResult) {
        case RESULTS.GRANTED:
          console.log(`✅ ${permissionName} granted after request`);
          Alert.alert('Success', `${permissionName} granted!`);
          return true;

        case RESULTS.DENIED:
          console.log(`❌ ${permissionName} denied`);
          Alert.alert('Permission Denied', `You denied ${permissionName}.`);
          return false;

        case RESULTS.BLOCKED:
          console.log(`🚫 ${permissionName} blocked`);
          Alert.alert(
            'Permission Blocked',
            `${permissionName} is permanently blocked. Please enable it in Settings.`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => openSettings() },
            ],
          );
          return false;

        default:
          console.log(`⚠️ ${permissionName} unavailable`);
          Alert.alert('Unavailable', `${permissionName} is not available.`);
          return false;
      }
    } catch (error) {
      console.error(`Error with ${permissionName}:`, error);
      Alert.alert('Error', `Failed to handle ${permissionName}`);
      return false;
    }
  };

  // Select image from gallery
  const selectImageFromGallery = () => {
    console.log('\n📸 Select Image from Gallery button pressed');

    const permission =
      Platform.OS === 'android'
        ? Platform.Version >= 33
          ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
          : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE
        : PERMISSIONS.IOS.PHOTO_LIBRARY;

    checkAndRequestPermission(permission, 'Photo Library Access')
      .then((hasPermission) => {
        if (!hasPermission) {
          console.log('No permission, aborting gallery selection');
          return;
        }

        console.log('Opening image picker...');

        launchImageLibrary(
          {
            mediaType: 'photo',
            quality: 1,
            selectionLimit: 1,
          },
          (response) => {
            console.log('Image picker response:', response);

            if (response.didCancel) {
              console.log('User cancelled image picker');
            } else if (response.errorCode) {
              console.log('ImagePicker Error:', response.errorMessage);
              Alert.alert(
                'Error',
                response.errorMessage || 'Failed to select image',
              );
            } else if (response.assets && response.assets.length > 0) {
              const selectedUri = response.assets[0].uri;
              console.log('✅ Image selected:', selectedUri);
              if (selectedUri) {
                setImageUri(selectedUri);
              }
            }
          },
        );
      })
      .catch((error) => {
        console.error('Error in selectImageFromGallery:', error);
      });
  };

  // Take photo with camera
  const takePhoto = () => {
    console.log('\n📷 Take Photo button pressed');

    const permission =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.CAMERA
        : PERMISSIONS.IOS.CAMERA;

    checkAndRequestPermission(permission, 'Camera Access')
      .then((hasPermission) => {
        if (!hasPermission) {
          console.log('No camera permission, aborting');
          return;
        }

        console.log('Opening camera...');

        launchCamera(
          {
            mediaType: 'photo',
            quality: 1,
            saveToPhotos: true,
          },
          (response) => {
            console.log('Camera response:', response);

            if (response.didCancel) {
              console.log('User cancelled camera');
            } else if (response.errorCode) {
              console.log('Camera Error:', response.errorMessage);
              Alert.alert(
                'Error',
                response.errorMessage || 'Failed to take photo',
              );
            } else if (response.assets && response.assets.length > 0) {
              const photoUri = response.assets[0].uri;
              console.log('✅ Photo taken:', photoUri);
              if (photoUri) {
                setImageUri(photoUri);
              }
            }
          },
        );
      })
      .catch((error) => {
        console.error('Error in takePhoto:', error);
      });
  };

  // Request location permission
  const requestLocationPermission = () => {
    console.log('\n📍 Location Permission button pressed');

    const permission =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
        : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

    checkAndRequestPermission(permission, 'Location Access').catch((error) => {
      console.error('Error requesting location:', error);
    });
  };

  // Request microphone permission
  const requestMicrophonePermission = () => {
    console.log('\n🎤 Microphone Permission button pressed');

    const permission =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.RECORD_AUDIO
        : PERMISSIONS.IOS.MICROPHONE;

    checkAndRequestPermission(permission, 'Microphone Access').catch(
      (error) => {
        console.error('Error requesting microphone:', error);
      },
    );
  };

  // Request contacts permission
  const requestContactsPermission = () => {
    console.log('\n👥 Contacts Permission button pressed');

    const permission =
      Platform.OS === 'android'
        ? PERMISSIONS.ANDROID.READ_CONTACTS
        : PERMISSIONS.IOS.CONTACTS;

    checkAndRequestPermission(permission, 'Contacts Access').catch((error) => {
      console.error('Error requesting contacts:', error);
    });
  };

  // Request notification permission (iOS only)
  const requestNotificationPermission = () => {
    console.log('\n🔔 Notification Permission button pressed');

    if (Platform.OS === 'android') {
      Alert.alert('Info', 'Notifications are enabled by default on Android');
      return;
    }

    // For iOS, we need to handle this differently as NOTIFICATIONS may not exist
    Alert.alert(
      'Info',
      'Notification permissions need to be handled through push notification setup',
    );
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case RESULTS.GRANTED:
        return '#4CAF50';
      case RESULTS.DENIED:
        return '#FF9800';
      case RESULTS.BLOCKED:
        return '#F44336';
      case RESULTS.UNAVAILABLE:
        return '#9E9E9E';
      default:
        return '#2196F3';
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>React Native Permissions Demo</Text>
          <Text style={styles.subtitle}>
            Test various permissions on {Platform.OS}
          </Text>

          {/* Permission Status Display */}
          {Object.keys(permissionStatuses).length > 0 && (
            <View style={styles.statusContainer}>
              <Text style={styles.statusTitle}>Permission Status:</Text>
              {Object.entries(permissionStatuses).map(([name, status]) => (
                <View key={name} style={styles.statusRow}>
                  <Text style={styles.statusName}>{name}:</Text>
                  <Text
                    style={[
                      styles.statusValue,
                      { color: getStatusColor(status) },
                    ]}
                  >
                    {status}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Image Operations */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📸 Image Operations</Text>
            <View style={styles.buttonRow}>
              <Button
                title="Select from Gallery"
                onPress={selectImageFromGallery}
              />
            </View>
            <View style={styles.buttonRow}>
              <Button title="Take Photo" onPress={takePhoto} />
            </View>
          </View>

          {/* Other Permissions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔐 Other Permissions</Text>
            <View style={styles.buttonRow}>
              <Button
                title="Request Location"
                onPress={requestLocationPermission}
              />
            </View>
            <View style={styles.buttonRow}>
              <Button
                title="Request Microphone"
                onPress={requestMicrophonePermission}
              />
            </View>
            <View style={styles.buttonRow}>
              <Button
                title="Request Contacts"
                onPress={requestContactsPermission}
              />
            </View>
            <View style={styles.buttonRow}>
              <Button
                title="Request Notifications"
                onPress={requestNotificationPermission}
              />
            </View>
          </View>

          {/* Image Display */}
          <View style={styles.imageContainer}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.image} />
            ) : (
              <Text style={styles.noImageText}>No Image Selected</Text>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: StatusBar.currentHeight,
  },
  scrollContent: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
  },
  statusContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  statusName: {
    fontSize: 14,
    color: '#555',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  buttonRow: {
    marginBottom: 12,
  },
  imageContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  image: {
    width: 300,
    height: 300,
    resizeMode: 'contain',
    borderRadius: 8,
  },
  noImageText: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
  },
});

export default App;