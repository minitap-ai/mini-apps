import { StyleSheet, Text, View } from "react-native";
import type { Totals } from "@/lib/pricing";
import { useI18n } from "@/state/i18n";
import { Card, Row } from "./kit";
import { colors, space, type } from "./theme";

export function TotalsCard({ totals, testID = "totals" }: { totals: Totals; testID?: string }) {
  const { t, money } = useI18n();
  return (
    <Card testID={testID}>
      <Line label={t("totals.subtotal")} value={money(totals.subtotalCents)} testID={`${testID}-subtotal`} />
      {totals.discountCents > 0 ? <Line label={t("totals.discount")} value={`−${money(totals.discountCents)}`} testID={`${testID}-discount`} /> : null}
      <Line label={t("totals.delivery")} value={totals.deliveryCents === 0 ? t("totals.free") : money(totals.deliveryCents)} testID={`${testID}-delivery`} />
      <View style={styles.rule} />
      <Line label={t("totals.total")} value={money(totals.totalCents)} testID={`${testID}-total`} strong />
    </Card>
  );
}

function Line({ label, value, testID, strong }: { label: string; value: string; testID: string; strong?: boolean }) {
  return (
    <Row style={{ justifyContent: "space-between" }}>
      <Text style={strong ? type.bodyStrong : type.body}>{label}</Text>
      <Text style={strong ? type.price : type.body} testID={testID}>{value}</Text>
    </Row>
  );
}

const styles = StyleSheet.create({ rule: { height: 1, backgroundColor: colors.line, marginVertical: space.xs } });
