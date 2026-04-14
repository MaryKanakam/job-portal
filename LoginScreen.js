import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Login({ navigation }) {

  const [email, setEmail] = useState("eve.holt@reqres.in");
  const [password, setPassword] = useState("cityslicka");

  const handleLogin = async () => {

    if(email === "" || password === ""){
      alert("Please enter email and password");
      return;
    }

    try {
      const response = await fetch("https://reqres.in/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "pub_715521450db09d111e94483f604c0b9cba99c399941dc73d6ed21c7173b0fa9c"
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert("Login Successful");
        await AsyncStorage.setItem("userToken", data.token || "loggedIn");
        navigation.replace('Home');
      } else {
        alert(data.error || "Login Failed");
      }
    } catch (error) {
      console.log(error);
      alert("Error connecting to server");
    }
  }

  return (

    <View style={styles.container}>

      <Text style={styles.title}>Login</Text>

      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

    </View>

  );
}

const styles = StyleSheet.create({

container:{
flex:1,
justifyContent:'center',
padding:25,
backgroundColor:'#FAFAFA'
},

title:{
fontSize:28,
fontWeight:'bold',
textAlign:'center',
marginBottom:30,
color: '#1E293B'
},

input:{
height:50,
borderWidth:1,
borderColor:'#E2E8F0',
borderRadius:10,
marginBottom:15,
paddingHorizontal:15,
backgroundColor:'#fff',
color: '#1E293B'
},

button:{
backgroundColor:'#4F46E5',
padding:15,
borderRadius:10,
alignItems:'center'
},

buttonText:{
color:'#fff',
fontSize:18,
fontWeight:'bold'
}

});