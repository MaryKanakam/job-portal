import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';

export default function CustomDrawerContent(props) {
  const [profileImage, setProfileImage] = useState(null);
  const [name, setName] = useState("Mary Kanakam Oommen");
  const [email, setEmail] = useState("mary@gmail.com");
  const isFocused = useIsFocused(); // Re-fetch when sidebar opens

  useEffect(() => {
    const fetchProfileData = async () => {
      const storedImage = await AsyncStorage.getItem("profileImage");
      if (storedImage) setProfileImage(storedImage);
      
      const storedName = await AsyncStorage.getItem("profileName");
      if (storedName) setName(storedName);
      
      const storedEmail = await AsyncStorage.getItem("profileEmail");
      if (storedEmail) setEmail(storedEmail);
    };
    fetchProfileData();
  }, [isFocused]);

  const handleLogout = async () => {
    await AsyncStorage.removeItem("userToken");
    props.navigation.replace("Login");
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <DrawerContentScrollView {...props} contentContainerStyle={{ backgroundColor: '#FAFAFA' }}>
        <View style={styles.profileContainer}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
            </View>
          )}

          <Text style={styles.nameText}>{name}</Text>
          <Text style={styles.emailText}>{email}</Text>

          <TouchableOpacity style={styles.viewProfileBtn} onPress={() => props.navigation.navigate('Profile')}>
            <Text style={styles.viewProfileText}>View Profile ➔</Text>
          </TouchableOpacity>

          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Applied</Text>
            </View>
            <View style={[styles.statBox, styles.statBoxMiddle]}>
              <Text style={styles.statNumber}>5</Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>2</Text>
              <Text style={styles.statLabel}>Interviews</Text>
            </View>
          </View>
        </View>

        <View style={styles.drawerListContainer}>
          <Text style={styles.sectionHeader}>JOB SEARCH</Text>
          <DrawerItemList {...props} />
        </View>
      </DrawerContentScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="#DC2626" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  profileContainer: {
    padding: 20,
    backgroundColor: '#FAFAFA',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 10,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#4F46E5',
  },
  avatarFallback: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  nameText: {
    color: '#1E293B',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emailText: {
    color: '#64748B',
    fontSize: 14,
    marginBottom: 10,
  },
  viewProfileBtn: {
    marginBottom: 20,
  },
  viewProfileText: {
    color: '#4F46E5',
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    paddingVertical: 10,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statBoxMiddle: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#C7D2FE',
  },
  statNumber: {
    color: '#1E293B',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#4F46E5',
    fontSize: 12,
  },
  drawerListContainer: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 10,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    marginLeft: 20,
    marginBottom: 10,
    letterSpacing: 1,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#fff',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
