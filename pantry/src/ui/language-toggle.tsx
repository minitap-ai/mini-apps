import { LOCALE_NAMES, LOCALES } from "@/lib/i18n";
import { useI18n } from "@/state/i18n";
import { Chip, Heading, Row } from "./kit";

export function LanguageToggle() {
  const { locale, setLocale, t } = useI18n();
  return (
    <>
      <Heading>{t("language.title")}</Heading>
      <Row>
        {LOCALES.map((l) => (
          <Chip key={l} label={LOCALE_NAMES[l]} selected={l === locale} onPress={() => setLocale(l)} testID={`language-${l}`} />
        ))}
      </Row>
    </>
  );
}
