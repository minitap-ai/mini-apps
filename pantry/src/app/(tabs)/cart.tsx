import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { productById } from "@/lib/catalog";
import type { TKey } from "@/lib/i18n";
import { findPromo, FREE_DELIVERY_FROM_CENTS, unitPriceCents } from "@/lib/pricing";
import { useUser } from "@/state/app";
import { useCart } from "@/state/cart";
import { useI18n } from "@/state/i18n";
import { Body, Button, Card, Field, Heading, Row, Screen, Stepper, Title } from "@/ui/kit";
import { TotalsCard } from "@/ui/totals";
import { ProductImage } from "@/ui/late";
import { colors, space, type } from "@/ui/theme";

export default function CartScreen() {
  const cart = useCart();
  const { t, money } = useI18n();
  const { account } = useUser();
  const [code, setCode] = useState("");
  const [promoError, setPromoError] = useState<{ key: TKey; minCents?: number } | null>(null);
  const today = new Date();

  if (cart.lines.length === 0) {
    return (
      <Screen testID="cart-screen">
        <Title>{t("cart.emptyTitle")}</Title>
        <Body>{t("cart.emptyBody")}</Body>
        <Button label={t("cart.startShopping")} testID="cart-start-shopping" onPress={() => router.navigate("/")} />
      </Screen>
    );
  }

  const apply = () => {
    const promo = findPromo(code);
    if (!promo) return setPromoError({ key: "cart.promoInvalid" });
    if (cart.totals.subtotalCents < promo.minSubtotalCents) return setPromoError({ key: "cart.promoMinimum", minCents: promo.minSubtotalCents });
    setPromoError(null);
    setCode("");
    cart.applyPromo(promo.code);
  };

  return (
    <Screen testID="cart-screen">
      <Title>{t("cart.title")}</Title>
      {cart.lines.map((line) => {
        const product = productById(line.productId);
        const variant = product?.variants.find((v) => v.id === line.variantId);
        if (!product || !variant) return null;
        return (
          <Card key={line.variantId} testID={`cart-line-${line.variantId}`} style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
            <ProductImage product={product} size={56} testID={`cart-image-${line.variantId}`} />
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>{product.name}</Text>
              <Text style={type.small}>{variant.label}</Text>
              <Text style={type.price} testID={`cart-line-total-${line.variantId}`}>{money(unitPriceCents(product, variant, today) * line.qty)}</Text>
            </View>
            <Stepper value={line.qty} onChange={(qty) => cart.setQty(line, qty)} testID={`cart-qty-${line.variantId}`} />
          </Card>
        );
      })}
      <Heading>{t("cart.promoHeading")}</Heading>
      {cart.promo ? (
        <Row>
          <Body strong testID="promo-applied">{t("cart.promoApplied", { code: cart.promo.code, label: t(`promo.${cart.promo.code}` as TKey) })}</Body>
          <Button label={t("cart.promoRemove")} testID="promo-remove" kind="ghost" onPress={() => cart.applyPromo(null)} />
        </Row>
      ) : (
        <>
          <Field label={t("cart.promoCode")} testID="promo-input" value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} placeholder="WELCOME10" />
          {promoError ? <Text style={[type.bodyStrong, { color: colors.danger }]} testID="promo-error">{t(promoError.key, { amount: money(promoError.minCents ?? 0) })}</Text> : null}
          <Button label={t("cart.promoApply")} testID="promo-apply" kind="secondary" disabled={!code.trim()} onPress={apply} />
        </>
      )}
      <TotalsCard totals={cart.totals} />
      {cart.totals.subtotalCents < FREE_DELIVERY_FROM_CENTS ? (
        <Body soft testID="free-delivery-hint">{t("cart.freeDeliveryHint", { amount: money(FREE_DELIVERY_FROM_CENTS - cart.totals.subtotalCents) })}</Body>
      ) : null}
      <Button label={t(account ? "cart.checkout" : "cart.signInToCheckout")} testID="cart-checkout" onPress={() => router.push(account ? "/checkout" : "/sign-in?next=checkout")} />
    </Screen>
  );
}
