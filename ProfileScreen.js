import React, { useState, useEffect } from 'react';
import { View, Text, Button, Image, Alert, StyleSheet, TouchableOpacity, ActivityIndicator, TextInput, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';

// ⚠️ REPLACE THESE WITH YOUR EXACT CLOUDINARY DETAILS FOR UPLOADING TO WORK!
const CLOUD_NAME = "YOUR_CLOUD_NAME"; 
const UPLOAD_PRESET = "YOUR_UPLOAD_PRESET";

export default function ProfileScreen({ navigation }) {
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [name, setName] = useState("Mary Kanakam Oommen");
  const [email, setEmail] = useState("mary@gmail.com");
  const [location, setLocation] = useState("Bengaluru, India");
  const [jobTitle, setJobTitle] = useState("Frontend Developer");
  const [resumeName, setResumeName] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const savedImage = await AsyncStorage.getItem("profileImage");
    if (savedImage) setImage(savedImage);
    const savedName = await AsyncStorage.getItem("profileName");
    if (savedName) setName(savedName);
    const savedEmail = await AsyncStorage.getItem("profileEmail");
    if (savedEmail) setEmail(savedEmail);
    const savedLocation = await AsyncStorage.getItem("profileLocation");
    if (savedLocation) setLocation(savedLocation);
    const savedJobTitle = await AsyncStorage.getItem("profileJob");
    if (savedJobTitle) setJobTitle(savedJobTitle);
    const savedResume = await AsyncStorage.getItem("resumeName");
    if (savedResume) setResumeName(savedResume);
  };

  const saveProfile = async () => {
    await AsyncStorage.setItem("profileName", name);
    await AsyncStorage.setItem("profileEmail", email);
    await AsyncStorage.setItem("profileLocation", location);
    await AsyncStorage.setItem("profileJob", jobTitle);
    setIsEditing(false);
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, // Allows user to crop box
      aspect: [1, 1], // Perfect square avatar
      quality: 0.5, // Compression!
    });

    if (!result.canceled) {
      uploadImage(result.assets[0].uri);
    }
  };

  const pickResume = async () => {
    let result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true,
    });

    if (!result.canceled) {
      const file = result.assets[0];
      setResumeName(file.name);
      await AsyncStorage.setItem("resumeName", file.name);
      await AsyncStorage.setItem("resumeUri", file.uri);
    }
  };

  const uploadImage = async (uri) => {
    if (CLOUD_NAME === "YOUR_CLOUD_NAME") {
      Alert.alert("Missing Cloudinary Details", "Please update the CLOUD_NAME and UPLOAD_PRESET in ProfileScreen.js to enable uploading.");
      // Just for demo purposes if keys aren't added, show it locally
      setImage(uri);
      await AsyncStorage.setItem("profileImage", uri);
      return;
    }

    setUploading(true);
    const data = new FormData();

    data.append("file", {
      uri: uri,
      type: "image/jpeg",
      name: "profile.jpg",
    });

    data.append("upload_preset", UPLOAD_PRESET);
    data.append("cloud_name", CLOUD_NAME);

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: data,
        }
      );

      const result = await res.json();

      if (result.secure_url) {
        setImage(result.secure_url);
        await AsyncStorage.setItem("profileImage", result.secure_url);
        Alert.alert("Success", "Profile image updated successfully!");
      } else {
        Alert.alert("Upload Failed", "Something went wrong uploading to cloudinary.");
      }

    } catch (error) {
      console.log(error);
      Alert.alert("Upload Failed", "Network error while uploading.");
    } finally {
      setUploading(false);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem("userToken");
    navigation.replace("Login");
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuBtn}>
          <Ionicons name="menu" size={28} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <TouchableOpacity onPress={() => isEditing ? saveProfile() : setIsEditing(true)}>
          <Text style={styles.headerSaveText}>{isEditing ? "Save" : "Edit"}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          {image ? (
            <Image source={{ uri: image }} style={styles.avatar} />
          ) : (
            <View style={styles.fallbackAvatar}>
              <Text style={styles.fallbackText}>{name.charAt(0).toUpperCase()}</Text>
            </View>
          )}

          {uploading && (
             <View style={styles.overlay}>
               <ActivityIndicator size="large" color="#fff" />
             </View>
          )}

          <TouchableOpacity style={styles.editBadge} onPress={pickImage} disabled={uploading}>
            <Ionicons name="camera" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity style={styles.uploadLargeBtn} onPress={pickImage} disabled={uploading}>
          <Text style={styles.uploadLargeBtnText}>Choose Profile Picture</Text>
        </TouchableOpacity>

        {isEditing ? (
          <View style={styles.editFormContainer}>
            <TextInput style={styles.editInput} value={name} onChangeText={setName} placeholder="Full Name" />
            <TextInput style={styles.editInput} value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" />
          </View>
        ) : (
          <>
            <Text style={styles.nameText}>{name}</Text>
            <Text style={styles.emailText}>{email}</Text>
          </>
        )}

        {!isEditing && (
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>12</Text>
              <Text style={styles.statLabel}>Applied</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>5</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
          </View>
        )}
      </View>

      <View style={styles.infoCard}>
         <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color="#64748B" />
            {isEditing ? (
              <TextInput style={styles.editInputRow} value={location} onChangeText={setLocation} placeholder="Location" />
            ) : (
              <Text style={styles.infoText}>{location}</Text>
            )}
         </View>
         <View style={styles.infoRow}>
            <Ionicons name="briefcase-outline" size={20} color="#64748B" />
            {isEditing ? (
              <TextInput style={styles.editInputRow} value={jobTitle} onChangeText={setJobTitle} placeholder="Job Title" />
            ) : (
              <Text style={styles.infoText}>{jobTitle}</Text>
            )}
         </View>
      </View>

      <View style={styles.resumeSection}>
        <Text style={styles.resumeHeader}>Resume / CV</Text>
        {resumeName ? (
           <View style={styles.resumeCard}>
             <Ionicons name="document-text" size={28} color="#4F46E5" />
             <View style={styles.resumeDetails}>
               <Text style={styles.resumeFileText} numberOfLines={1}>{resumeName}</Text>
               <Text style={styles.resumeUploadText}>Uploaded Successfully</Text>
             </View>
             <TouchableOpacity style={styles.resumeUpdateBtn} onPress={pickResume}>
               <Ionicons name="cloud-upload-outline" size={22} color="#4F46E5" />
             </TouchableOpacity>
           </View>
        ) : (
           <TouchableOpacity style={styles.uploadResumeBtn} onPress={pickResume}>
             <Ionicons name="cloud-upload-outline" size={24} color="#fff" />
             <Text style={styles.uploadResumeText}>Upload Resume Document</Text>
           </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Ionicons name="log-out-outline" size={20} color="#DC2626" />
        <Text style={styles.logoutBtnText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingTop: 50, 
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  menuBtn: { padding: 5, marginLeft: -5 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1E293B' },
  headerSaveText: { color: '#4F46E5', fontWeight: 'bold', fontSize: 16 },
  profileSection: { alignItems: 'center', paddingVertical: 40 },
  avatarContainer: { position: 'relative', marginBottom: 15 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: '#4F46E5' },
  fallbackAvatar: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#4F46E5', justifyContent: 'center', alignItems: 'center' },
  fallbackText: { fontSize: 48, color: '#fff', fontWeight: 'bold' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 60, justifyContent: 'center', alignItems: 'center' },
  editBadge: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#4F46E5', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  uploadLargeBtn: { backgroundColor: '#EEF2FF', paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, marginBottom: 15 },
  uploadLargeBtnText: { color: '#4F46E5', fontWeight: 'bold' },
  nameText: { fontSize: 24, fontWeight: 'bold', color: '#1E293B', marginBottom: 4 },
  emailText: { fontSize: 14, color: '#64748B', marginBottom: 20 },
  editFormContainer: { width: '80%', marginBottom: 20 },
  editInput: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E2E8F0', padding: 10, borderRadius: 8, marginBottom: 10, fontSize: 16, textAlign: 'center' },
  editInputRow: { flex: 1, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', padding: 8, borderRadius: 8, marginLeft: 10, fontSize: 14 },
  statsContainer: { flexDirection: 'row', backgroundColor: '#fff', padding: 20, borderRadius: 15, width: '80%', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  statBox: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: 'bold', color: '#1E293B', marginBottom: 5 },
  statLabel: { fontSize: 12, color: '#64748B' },
  infoCard: { backgroundColor: '#fff', marginHorizontal: 20, padding: 20, borderRadius: 15, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2, marginBottom: 20 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  infoText: { fontSize: 16, color: '#475569', marginLeft: 15 },
  resumeSection: { marginHorizontal: 20, marginBottom: 30 },
  resumeHeader: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 10 },
  resumeCard: { flexDirection: 'row', backgroundColor: '#EEF2FF', padding: 15, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#C7D2FE' },
  resumeDetails: { flex: 1, marginLeft: 15 },
  resumeFileText: { fontSize: 15, fontWeight: 'bold', color: '#1E293B' },
  resumeUploadText: { fontSize: 13, color: '#64748B', marginTop: 2 },
  resumeUpdateBtn: { padding: 5 },
  uploadResumeBtn: { flexDirection: 'row', backgroundColor: '#4F46E5', paddingVertical: 15, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  uploadResumeText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', backgroundColor: '#FEE2E2', paddingVertical: 15, paddingHorizontal: 40, borderRadius: 12, marginTop: 10, marginBottom: 30 },
  logoutBtnText: { color: '#DC2626', fontSize: 16, fontWeight: 'bold', marginLeft: 10 }
});