import { useState, type ReactNode } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useI18n } from "@/state/i18n";
import { Body, Button, Toggle } from "./kit";
import { colors, radius, space, type } from "./theme";

export function BottomSheet({ children, testID, onClose }: { children: ReactNode; testID: string; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Modal transparent animationType="slide" visible onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t("sheet.close")} />
        <View style={styles.sheet} testID={testID} accessibilityViewIsModal>
          <View style={styles.handle} />
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function Dialog({ children, testID, onClose }: { children: ReactNode; testID: string; onClose: () => void }) {
  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <View style={[styles.backdrop, { justifyContent: "center", padding: space.xl }]}>
        <View style={styles.dialog} testID={testID} accessibilityViewIsModal>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function ConsentSheet({ onDone }: { onDone: (choice: "all" | "essential") => void }) {
  const { t } = useI18n();
  const [managing, setManaging] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);
  if (managing) {
    return (
      <BottomSheet testID="consent-manage" onClose={() => setManaging(false)}>
        <Text style={type.title}>{t("consent.manageTitle")}</Text>
        <Toggle label={t("consent.essential")} hint={t("consent.essentialHint")} value onChange={() => {}} testID="consent-essential" />
        <Toggle label={t("consent.analytics")} hint={t("consent.analyticsHint")} value={analytics} onChange={setAnalytics} testID="consent-analytics" />
        <Toggle label={t("consent.ads")} value={ads} onChange={setAds} testID="consent-ads" />
        <Button label={t("consent.save")} testID="consent-save" onPress={() => onDone(analytics && ads ? "all" : "essential")} />
      </BottomSheet>
    );
  }
  return (
    <BottomSheet testID="consent-sheet" onClose={() => onDone("essential")}>
      <Text style={type.title}>{t("consent.title")}</Text>
      <Body>{t("consent.body")}</Body>
      <Button label={t("consent.accept")} testID="consent-accept" onPress={() => onDone("all")} />
      <Button label={t("consent.manage")} testID="consent-open-manage" kind="secondary" onPress={() => setManaging(true)} />
    </BottomSheet>
  );
}

export const WHATS_NEW = [
  { emoji: "⚡", title: "whatsNew.express.title", body: "whatsNew.express.body" },
  { emoji: "🏷️", title: "whatsNew.deal.title", body: "whatsNew.deal.body" },
  { emoji: "🔁", title: "whatsNew.reorder.title", body: "whatsNew.reorder.body" },
] as const;

export function WhatsNewSheet({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <BottomSheet testID="whats-new-sheet" onClose={onClose}>
      <Text style={type.title}>{t("whatsNew.title")}</Text>
      {WHATS_NEW.map((item) => (
        <View key={item.title} style={styles.feature}>
          <Text style={{ fontSize: 28 }}>{item.emoji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={type.bodyStrong}>{t(item.title)}</Text>
            <Text style={type.small}>{t(item.body)}</Text>
          </View>
        </View>
      ))}
      <Button label={t("whatsNew.close")} testID="whats-new-close" onPress={onClose} />
    </BottomSheet>
  );
}

export function RatingDialog({ onAnswer }: { onAnswer: (rated: boolean) => void }) {
  const [stars, setStars] = useState(0);
  return (
    <Dialog testID="rating-dialog" onClose={() => onAnswer(false)}>
      <Text style={type.title}>Enjoying Pantry?</Text>
      <Body>Tap a star to rate us. It only takes a second.</Body>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} testID={`rating-star-${n}`} accessibilityRole="button" accessibilityLabel={`${n} stars`} onPress={() => setStars(n)}>
            <Text style={{ fontSize: 36, color: n <= stars ? "#F5A524" : colors.line }}>★</Text>
          </Pressable>
        ))}
      </View>
      <Button label="Submit" testID="rating-submit" disabled={stars === 0} onPress={() => onAnswer(true)} />
      <Button label="Not now" testID="rating-not-now" kind="ghost" onPress={() => onAnswer(false)} />
    </Dialog>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space.xl, paddingBottom: space.xxl, gap: space.md },
  handle: { alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: colors.line },
  dialog: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.xl, gap: space.md, width: "100%", maxWidth: 440, alignSelf: "center" },
  feature: { flexDirection: "row", gap: space.md, alignItems: "center" },
  stars: { flexDirection: "row", justifyContent: "center", gap: space.sm },
});
