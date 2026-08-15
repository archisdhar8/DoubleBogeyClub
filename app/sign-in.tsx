import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { Button, StatusBanner } from "../src/components/ui";
import { useAuth } from "../src/context/auth-context";
import { colors, radius, spacing, typography } from "../src/theme";

export default function SignIn() {
  const { sendOtp, verifyOtp } = useAuth();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setLoading(true);
    setError("");
    try {
      if (sent) await verifyOtp(email.trim(), token.trim());
      else {
        await sendOtp(email.trim());
        setSent(true);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={s.brandMark}><Ionicons name="golf" size={36} color={colors.lime} /></View>
      <Text style={s.kicker}>DOUBLE BOGEY CLUB</Text>
      <Text style={s.title}>Your golf life,{`\n`}all in one place.</Text>
      <Text style={s.body}>Sign in for shared rounds, live reactions, friendly matches, and cloud-synced GPS history.</Text>
      {error ? <StatusBanner title="Couldn’t sign in" message={error} tone="danger" /> : null}
      <Text style={s.label}>EMAIL</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        editable={!sent}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="you@example.com"
        placeholderTextColor={colors.muted}
        style={s.input}
      />
      {sent ? (
        <>
          <Text style={s.label}>6-DIGIT CODE</Text>
          <TextInput
            value={token}
            onChangeText={setToken}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="000000"
            placeholderTextColor={colors.muted}
            style={[s.input, s.code]}
          />
        </>
      ) : null}
      <Button
        label={sent ? "Verify and enter" : "Email me a code"}
        icon={sent ? "checkmark" : "mail-outline"}
        loading={loading}
        disabled={!email.includes("@") || (sent && token.length !== 6)}
        onPress={submit}
        size="lg"
      />
      {sent ? <Button label="Use a different email" variant="ghost" onPress={() => { setSent(false); setToken(""); }} /> : null}
      <Text style={s.foot}>By continuing, you agree to use location and motion data only while an active round is open.</Text>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", backgroundColor: colors.canvas, padding: spacing.xl, gap: spacing.md },
  brandMark: { width: 66, height: 66, borderRadius: radius.lg, backgroundColor: colors.limeSoft, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.forest2, marginBottom: spacing.sm },
  kicker: { ...typography.caption, color: colors.lime, fontWeight: "900", letterSpacing: 1.4 },
  title: { ...typography.display },
  body: { ...typography.body, color: colors.muted, marginBottom: spacing.sm },
  label: { ...typography.caption, fontWeight: "900", letterSpacing: 1 },
  input: { minHeight: 54, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, color: colors.ink, paddingHorizontal: spacing.lg, fontSize: 16 },
  code: { fontSize: 26, fontWeight: "900", letterSpacing: 8, textAlign: "center", fontVariant: ["tabular-nums"] },
  foot: { ...typography.caption, textAlign: "center", marginTop: spacing.sm },
});
