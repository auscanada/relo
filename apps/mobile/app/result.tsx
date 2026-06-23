import { EstimateCard } from "../components/EstimateCard";
import { getLatestEstimate } from "../lib/resultStore";
import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text } from "react-native";

export default function ResultScreen() {
  const estimate = getLatestEstimate();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Estimate result</Text>
      {estimate ? <EstimateCard estimate={estimate} /> : <Text>No recent estimate is loaded.</Text>}
      <Link href="/dashboard">Back to dashboard</Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14, padding: 18, backgroundColor: "#eef2f6" },
  title: { fontSize: 26, fontWeight: "800" }
});
