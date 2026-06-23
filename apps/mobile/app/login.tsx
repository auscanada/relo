import { supabase } from "../lib/supabase";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";

export default function LoginScreen() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    const result = mode === "login"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (result.error) {
      Alert.alert("Authentication failed", result.error.message);
      return;
    }
    router.replace("/dashboard");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Relo</Text>
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <Button title={loading ? "Working..." : mode === "login" ? "Sign in" : "Create account"} onPress={submit} disabled={loading} />
      <Button title={mode === "login" ? "Need an account?" : "Already have an account?"} onPress={() => setMode(mode === "login" ? "signup" : "login")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", gap: 12, padding: 20, backgroundColor: "#eef2f6" },
  title: { fontSize: 32, fontWeight: "800" },
  input: { minHeight: 44, borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, backgroundColor: "white", paddingHorizontal: 12 }
});
