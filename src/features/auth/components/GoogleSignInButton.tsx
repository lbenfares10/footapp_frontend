import {
  GoogleSignin,
  // GoogleSigninButton,        // ❌ non utilisé
  isErrorWithCode,
  // isNoSavedCredentialFoundResponse, // ❌ non utilisé
  isSuccessResponse,
  statusCodes,
  // User                      // ❌ non utilisé
} from "@react-native-google-signin/google-signin";

import { useState } from "react";
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../provider/AuthProvider";

// ✅ Config Google (garde identique, ne pas changer)
GoogleSignin.configure({
  webClientId:
    "972670640741-1ma9lqlmid96a86m4jbvctagl81r62gl.apps.googleusercontent.com",
  iosClientId:
    "972670640741-gkcinijjgrqs0jl14l3vtphjvk8pqmp7.apps.googleusercontent.com"
});

// ✅ TON composant final simple
export default function GoogleSignInButton() {
  const { signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  // ✅ seule fonction utile : connexion Google
  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);

      await GoogleSignin.hasPlayServices();

      const response = await GoogleSignin.signIn();

      if (isSuccessResponse(response)) {
        const idTokenGoogle = response.data.idToken;

        if (idTokenGoogle) {
          // ✅ appelle ton backend → récupère ton JWT → finalizeLogin()
          await signInWithGoogle(idTokenGoogle);
        }
      }
    } catch (error: any) {
      console.error("Sign-In Error:", error);

      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.SIGN_IN_CANCELLED:
            Alert.alert("Cancelled", "User cancelled the login.");
            break;
          case statusCodes.IN_PROGRESS:
            Alert.alert("In Progress", "Sign in is already in progress.");
            break;
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            Alert.alert("Error", "Play Services not available or outdated.");
            break;
          default:
            Alert.alert("Error", "An unknown error occurred.");
        }
      } else {
        Alert.alert("Error", "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // ✅ tout ceci devient inutile → COMMENTÉ
  /*
  const [userData, setUserData] = useState<any>(null);

  const getCurrentUser = async () => {
    try {
      const response = await GoogleSignin.signInSilently();
      setUserData(response.data);
    } catch {
      Alert.alert("Error", "Failed to fetch current user.");
    }
  };

  const handleLogout = async () => {
    try {
      await GoogleSignin.signOut();
      setUserData(null);
    } catch {
      Alert.alert("Error", "Failed to log out.");
    }
  };
  */

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.googleBtn, loading && { opacity: 0.7 }]}
        onPress={handleGoogleSignIn}
        disabled={loading}
        activeOpacity={0.85}
      >
        <Image source={require('../../../../assets/Google_logo.svg')} style={styles.googleLogo} />

        <Text style={styles.googleText}>
          {loading ? "Connexion..." : "Continuer avec Google"}
        </Text>
      </TouchableOpacity>

      {/* ✅ tout ce qui suit est commenté car non utilisé */}

      {/*
      <TouchableOpacity style={styles.secondaryButton} onPress={getCurrentUser}>
        <Text style={styles.secondaryButtonText}>Get Current User</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.secondaryButton, { marginTop: 10 }]}
        onPress={handleLogout}
      >
        <Text style={styles.secondaryButtonText}>Logout</Text>
      </TouchableOpacity>

      {userData && (
        <View style={styles.jsonBox}>
          <Text style={styles.jsonTitle}>User Data:</Text>
          <Text style={styles.jsonText}>
            {JSON.stringify(userData, null, 2)}
          </Text>
        </View>
      )}
      */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10
  },
  
  googleBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    width: "100%",
    justifyContent: "center",

    // Google-like shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,

    borderWidth: 1,
    borderColor: "#E0E0E0"
  },

  googleLogo: {
    width: 22,
    height: 22,
    marginRight: 12
  },

  googleText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#3C4043"
  }
});
