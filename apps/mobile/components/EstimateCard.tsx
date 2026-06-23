import { EstimateResponse, SavedEstimateSummary } from "@relo/shared";
import { StyleSheet, Text, View } from "react-native";

export function EstimateCard({ estimate }: { estimate: EstimateResponse | SavedEstimateSummary }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Monthly difference: {money(estimate.monthlyDifference)}</Text>
      <Text>Annual difference: {money(estimate.annualDifference)}</Text>
      <Text>Confidence: {Math.round((estimate.overallConfidence ?? 0) * 100)}%</Text>
      <Text style={styles.location}>
        {(estimate.currentLocation?.normalizedAddress ?? estimate.currentLocation?.rawInput) || "Current"} to {(estimate.destinationLocation?.normalizedAddress ?? estimate.destinationLocation?.rawInput) || "Destination"}
      </Text>
      {estimate.lineItems.map((item) => (
        <View key={item.category} style={styles.line}>
          <Text style={styles.category}>{item.category}</Text>
          <Text>{money(item.monthlyDifference)} monthly</Text>
          <Text style={styles.muted}>{item.explanation}</Text>
        </View>
      ))}
    </View>
  );
}

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 8,
    borderColor: "#d8dee8",
    borderWidth: 1,
    padding: 16,
    gap: 6
  },
  title: {
    fontSize: 18,
    fontWeight: "700"
  },
  location: {
    color: "#64748b"
  },
  line: {
    borderTopColor: "#d8dee8",
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 8
  },
  category: {
    fontWeight: "700"
  },
  muted: {
    color: "#64748b"
  }
});
