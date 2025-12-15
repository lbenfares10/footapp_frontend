import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from "@react-native-google-signin/google-signin";

import { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../provider/AuthProvider";
import { useTranslation } from "../../../shared/locales/provider";
import { useToast } from "../../../shared/toast/ToastProvider";

// ✅ Config Google (garde identique, ne pas changer)
GoogleSignin.configure({
  webClientId:
    "972670640741-1ma9lqlmid96a86m4jbvctagl81r62gl.apps.googleusercontent.com",
  iosClientId:
    "972670640741-gkcinijjgrqs0jl14l3vtphjvk8pqmp7.apps.googleusercontent.com",

});

// ✅ TON composant final simple
export default function GoogleSignInButton() {
  const { signInWithGoogle } = useAuth();
  const { t } = useTranslation();
  const toast = useToast();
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
            toast.error("User cancelled the login.");
            break;
          case statusCodes.IN_PROGRESS:
            toast.warning("Sign in is already in progress.");
            break;
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            toast.error("Play Services not available or outdated.");
            break;
          default:
            toast.error("An unknown error occurred.");
        }
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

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
          {loading ? `${t.common.loading}...` : t.auth.login.loginButtonGoogle}
        </Text>
      </TouchableOpacity>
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
