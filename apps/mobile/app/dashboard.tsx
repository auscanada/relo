import { EstimateCard } from "../components/EstimateCard";
import { supabase } from "../lib/supabase";
import { listSavedEstimates, SavedEstimateSummary } from "@relo/shared";
import { Link, router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Button, ScrollView, StyleSheet, Text, View } from "react-native";

export default function DashboardScreen() {
  const [estimates, setEstimates] = useState<SavedEstimateSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/login");
        return;
      }
      setEstimates(await listSavedEstimates({
        supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL!,
        accessToken: data.session.access_token
      }));
      setLoading(false);
    }
    void load();
  }, []));

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Saved estimates</Text>
        <Link href="/new-estimate">New</Link>
      </View>
      {loading && <Text>Loading...</Text>}
      {!loading && estimates.length === 0 && <Text>No estimates yet.</Text>}
      {estimates.map((estimate) => <EstimateCard key={estimate.estimateId} estimate={estimate} />)}
      <Button title="Sign out" onPress={async () => { await supabase.auth.signOut(); router.replace("/login"); }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14, padding: 18, backgroundColor: "#eef2f6" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 26, fontWeight: "800" }
});
