import { supabase } from "../lib/supabase";
import { setLatestEstimate } from "../lib/resultStore";
import { createRelocationEstimate, EstimateRequest, estimateRequestSchema } from "@relo/shared";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

const initialForm: EstimateRequest = {
  currentAddress: "",
  destinationAddressOrZip: "",
  householdSize: 2,
  vehicles: 1,
  annualIncome: 75000,
  housingStatus: "unknown",
  commuteDaysPerWeek: 5,
  oneWayCommuteMiles: 10
};

export default function NewEstimateScreen() {
  const [form, setForm] = useState<EstimateRequest>(initialForm);
  const [loading, setLoading] = useState(false);

  async function submit() {
    const parsed = estimateRequestSchema.safeParse(form);
    if (!parsed.success) {
      Alert.alert("Check the form", parsed.error.issues[0]?.message ?? "Invalid input.");
      return;
    }

    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    try {
      const estimate = await createRelocationEstimate({
        supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL!,
        accessToken: data.session.access_token
      }, parsed.data);
      setLatestEstimate(estimate);
      router.push("/result");
    } catch (error) {
      Alert.alert("Estimate failed", error instanceof Error ? error.message : "Could not create estimate.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>New estimate</Text>
      <Field label="Current full address" value={form.currentAddress} onChangeText={(value) => setForm({ ...form, currentAddress: value })} />
      <Field label="Destination address or ZIP" value={form.destinationAddressOrZip} onChangeText={(value) => setForm({ ...form, destinationAddressOrZip: value })} />
      <Field label="Household size" value={String(form.householdSize)} keyboardType="numeric" onChangeText={(value) => setForm({ ...form, householdSize: numberOrZero(value) })} />
      <Field label="Vehicles" value={String(form.vehicles)} keyboardType="numeric" onChangeText={(value) => setForm({ ...form, vehicles: numberOrZero(value) })} />
      <Field label="Annual income" value={String(form.annualIncome)} keyboardType="numeric" onChangeText={(value) => setForm({ ...form, annualIncome: numberOrZero(value) })} />
      <Field label="Housing status: renting, owning, or unknown" value={form.housingStatus} onChangeText={(value) => setForm({ ...form, housingStatus: normalizeHousingStatus(value) })} />
      <Field label="Current monthly housing cost" value={form.currentMonthlyHousingCost?.toString() ?? ""} keyboardType="numeric" onChangeText={(value) => setForm({ ...form, currentMonthlyHousingCost: optionalNumber(value) })} />
      <Field label="Destination monthly housing cost" value={form.destinationMonthlyHousingCost?.toString() ?? ""} keyboardType="numeric" onChangeText={(value) => setForm({ ...form, destinationMonthlyHousingCost: optionalNumber(value) })} />
      <Field label="Commute days per week" value={form.commuteDaysPerWeek?.toString() ?? ""} keyboardType="numeric" onChangeText={(value) => setForm({ ...form, commuteDaysPerWeek: optionalNumber(value) })} />
      <Field label="One-way commute miles" value={form.oneWayCommuteMiles?.toString() ?? ""} keyboardType="numeric" onChangeText={(value) => setForm({ ...form, oneWayCommuteMiles: optionalNumber(value) })} />
      <Button title={loading ? "Estimating..." : "Create estimate"} onPress={submit} disabled={loading} />
    </ScrollView>
  );
}

function Field(props: { label: string; value: string; onChangeText: (value: string) => void; keyboardType?: "default" | "numeric" }) {
  return (
    <View>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput style={styles.input} value={props.value} onChangeText={props.onChangeText} keyboardType={props.keyboardType ?? "default"} />
    </View>
  );
}

function numberOrZero(value: string) {
  return value === "" ? 0 : Number(value);
}

function optionalNumber(value: string) {
  return value === "" ? undefined : Number(value);
}

function normalizeHousingStatus(value: string): EstimateRequest["housingStatus"] {
  return value === "renting" || value === "owning" ? value : "unknown";
}

const styles = StyleSheet.create({
  container: { gap: 12, padding: 18, backgroundColor: "#eef2f6" },
  title: { fontSize: 26, fontWeight: "800" },
  label: { color: "#64748b", fontWeight: "700", marginBottom: 4 },
  input: { minHeight: 44, borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, backgroundColor: "white", paddingHorizontal: 12 }
});
