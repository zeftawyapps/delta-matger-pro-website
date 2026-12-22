"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { useCartSummary } from "@/hooks/useCartSummary";
import { formatPrice } from "@/utils/currency";
import { getCartLineKey } from "@/utils/productPriceOptions";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import AuthModal from "@/components/features/auth/AuthModal";
import CheckoutModal from "@/components/features/checkout/CheckoutModal";
import OrdersHistoryModal from "@/components/features/orders/OrdersHistoryModal";
import styles from "./CartPage.module.css";

function parseColorHex(valueStr: string): string {
  if (!valueStr) return "#888888";
  const hexMatch = valueStr.match(/#([0-9a-fA-F]{3,8})/);
  if (hexMatch) return hexMatch[0];
  const lower = valueStr.toLowerCase().trim();
  if (lower.includes("أحمر") || lower.includes("احمر") || lower.includes("red")) return "#e53935";
  if (lower.includes("أزرق") || lower.includes("ازرق") || lower.includes("blue")) return "#1e88e5";
  if (lower.includes("كحلي") || lower.includes("navy")) return "#0d47a1";
  if (lower.includes("أخضر") || lower.includes("اخضر") || lower.includes("green")) return "#43a047";
  if (lower.includes("أصفر") || lower.includes("اصفر") || lower.includes("yellow")) return "#fdd835";
  if (lower.includes("رمادي") || lower.includes("grey") || lower.includes("gray")) return "#757575";
  if (lower.includes("أسود") || lower.includes("اسود") || lower.includes("black")) return "#212121";
  if (lower.includes("أبيض") || lower.includes("ابيض") || lower.includes("white")) return "#ffffff";
  if (lower.includes("فضي") || lower.includes("silver")) return "#c0c0c0";
  return "#757575";
}

function isColorVariantGroup(name: string): boolean {
  const norm = name.toLowerCase();
  return (
    norm.includes("لون") ||
    norm.includes("الوان") ||
    norm.includes("ألوان") ||
    norm.includes("color") ||
    norm.includes("colour")
  );
}

export default function CartPage() {
  const {
    lang,
    t,
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useApp();

  const {
    cartCount,
    subtotal,
    sliceDiscount,
    shippingFee,
    enableVat,
    taxPercentage,
    vatAmount,
    finalTotal,
    currency,
  } = useCartSummary();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(false);

  const isAr = lang === "ar";

  return (
    <div className={styles.wrapper}>
      <Navbar />

      <main className={`${styles.main} ${isAr ? styles.rtl : styles.ltr}`}>
        <div className={styles.breadcrumbs}>
          <Link href="/">{t.home}</Link>
          <span>/</span>
          <Link href="/store">{t.store}</Link>
          <span>/</span>
          <span>{t.cart}</span>
        </div>

        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>
            <span>🛒 {t.cart}</span>
            {cartCount > 0 && (
              <span className={styles.countPill}>
                {cartCount} {isAr ? "منتج" : cartCount === 1 ? "item" : "items"}
              </span>
            )}
          </h1>

          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className={styles.clearBtn}
            >
              🗑️ {isAr ? "إفراغ السلة" : "Clear Cart"}
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className={`${styles.emptyCard} glassCard animateFadeUp`}>
            <div className={styles.emptyIcon}>🛍️</div>
            <h2 className={styles.emptyTitle}>
              {isAr ? "سلة المشتريات فارغة حالياً" : "Your cart is currently empty"}
            </h2>
            <p className={styles.emptySubtitle}>
              {isAr
                ? "استكشف تشكيلتنا المميزة من المنتجات وأضف ما يناسبك إلى السلة."
                : "Explore our catalog and add your favorite products to get started."}
            </p>
            <Link href="/store" className="glowButton">
              {isAr ? "تصفح المنتجات" : "Browse Products"}
            </Link>
          </div>
        ) : (
          <div className={styles.cartLayout}>
            <div className={styles.itemsCol}>
              {cart.map((item) => {
                const itemKey = getCartLineKey(item.product);
                const nameStr =
                  typeof item.product.name === "string"
                    ? item.product.name
                    : item.product.name?.[lang] || item.product.name?.ar || "";
                const variants = item.product.additionalData?.selectedVariants;
                const addons = item.product.additionalData?.selectedAddons;

                return (
                  <div key={itemKey} className={`${styles.cartItemCard} glassCard`}>
                    <Link href={`/store/${item.product.id}`} className={styles.itemImgLink}>
                      {item.product.imageUrl && (
                        <img
                          src={item.product.imageUrl}
                          alt={nameStr}
                          className={styles.itemImg}
                        />
                      )}
                    </Link>

                    <div className={styles.itemBody}>
                      <div className={styles.itemTopRow}>
                        <Link href={`/store/${item.product.id}`} className={styles.itemTitle}>
                          {nameStr}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(itemKey)}
                          className={styles.removeBtn}
                          aria-label={t.removeFromCart}
                          title={t.removeFromCart}
                        >
                          ✕
                        </button>
                      </div>

                      <div className={styles.specsRow}>
                        {variants &&
                          Object.entries(variants).map(([gName, val]) => (
                            <span key={gName} className={styles.specChip}>
                              <span style={{ opacity: 0.7 }}>{gName}:</span>
                              {isColorVariantGroup(gName) && (
                                <span
                                  className={styles.colorDot}
                                  style={{ backgroundColor: parseColorHex(val) }}
                                />
                              )}
                              <span>{val}</span>
                            </span>
                          ))}

                        {(!variants || Object.keys(variants).length === 0) &&
                          item.product.additionalData?.selectedPriceOptionKey && (
                            <span className={styles.specChip}>
                              <span style={{ opacity: 0.7 }}>
                                {isAr ? "الخيار:" : "Option:"}
                              </span>
                              <span>{item.product.additionalData.selectedPriceOptionKey}</span>
                            </span>
                          )}

                        {(!variants || Object.keys(variants).length === 0) &&
                          item.product.additionalData?.selectedColor && (
                            <span className={styles.specChip}>
                              <span style={{ opacity: 0.7 }}>
                                {isAr ? "اللون:" : "Color:"}
                              </span>
                              <span
                                className={styles.colorDot}
                                style={{
                                  backgroundColor: parseColorHex(
                                    item.product.additionalData.selectedColor
                                  ),
                                }}
                              />
                              <span>{item.product.additionalData.selectedColor}</span>
                            </span>
                          )}

                        {Array.isArray(addons) &&
                          addons.map((addon, aIdx) => (
                            <span key={`addon-${aIdx}`} className={styles.specChip}>
                              {addon.groupName && (
                                <span style={{ opacity: 0.7 }}>{addon.groupName}:</span>
                              )}
                              <span>{addon.name}</span>
                              {addon.price > 0 && (
                                <span style={{ opacity: 0.75 }}>
                                  (+{formatPrice(addon.price, currency, lang)})
                                </span>
                              )}
                            </span>
                          ))}
                      </div>

                      <div className={styles.itemBottomRow}>
                        <div className={styles.stepper}>
                          <button
                            type="button"
                            className={styles.stepperBtn}
                            onClick={() => updateCartQuantity(itemKey, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className={styles.stepperCount}>{item.quantity}</span>
                          <button
                            type="button"
                            className={styles.stepperBtn}
                            onClick={() => updateCartQuantity(itemKey, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <div className={styles.priceGroup}>
                          <span className={styles.lineTotal}>
                            {formatPrice(item.product.price * item.quantity, currency, lang)}
                          </span>
                          {item.quantity > 1 && (
                            <span className={styles.unitPrice}>
                              ({formatPrice(item.product.price, currency, lang)} /{" "}
                              {isAr ? "قطعة" : "pc"})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className={styles.summaryCol}>
              <div className={`${styles.summaryCard} glassCard`}>
                <div className={styles.sheetHandle} aria-hidden />
                <div className={styles.summaryHeaderRow}>
                  <h2 className={styles.summaryTitle}>
                    {isAr ? "ملخص الطلب" : "Order Summary"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSheetExpanded((prev) => !prev)}
                    className={styles.sheetDetailsToggle}
                  >
                    {sheetExpanded
                      ? isAr
                        ? "إخفاء التفاصيل ▾"
                        : "Hide details ▾"
                      : isAr
                      ? "تفاصيل الفاتورة ▴"
                      : "Details ▴"}
                  </button>
                </div>

                <div
                  className={`${styles.summaryRows} ${
                    !sheetExpanded ? styles.summaryRowsCollapsed : ""
                  }`}
                >
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryRowLabel}>
                      {isAr ? "المجموع الفرعي" : "Subtotal"}
                    </span>
                    <span className={styles.summaryRowVal}>
                      {formatPrice(subtotal, currency, lang)}
                    </span>
                  </div>

                  {sliceDiscount > 0 && (
                    <div className={styles.summaryRow}>
                      <span className={styles.summaryRowLabel}>
                        {isAr ? "خصم الشرائح" : "Tier Discount"}
                      </span>
                      <span className={styles.discountVal}>
                        -{formatPrice(sliceDiscount, currency, lang)}
                      </span>
                    </div>
                  )}

                  {shippingFee > 0 && (
                    <div className={styles.summaryRow}>
                      <span className={styles.summaryRowLabel}>
                        {isAr ? "رسوم الشحن التقديرية" : "Estimated Shipping"}
                      </span>
                      <span className={styles.summaryRowVal}>
                        {formatPrice(shippingFee, currency, lang)}
                      </span>
                    </div>
                  )}

                  {enableVat && vatAmount > 0 && (
                    <div className={styles.summaryRow}>
                      <span className={styles.summaryRowLabel}>
                        {isAr ? `الضريبة (${taxPercentage}%)` : `VAT (${taxPercentage}%)`}
                      </span>
                      <span className={styles.summaryRowVal}>
                        {formatPrice(vatAmount, currency, lang)}
                      </span>
                    </div>
                  )}
                </div>

                <div className={styles.summaryTotalRow}>
                  <span>{t.total}</span>
                  <span className={styles.summaryTotalVal}>
                    {formatPrice(finalTotal, currency, lang)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className={`glowButton ${styles.checkoutBtn}`}
                >
                  🚀 {t.checkout}
                </button>

                <Link href="/store" className={styles.continueLink}>
                  {isAr ? "← متابعة التسوق" : "← Continue Shopping"}
                </Link>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />

      <AuthModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onOrderSuccessViewOrders={() => {
          setCheckoutOpen(false);
          setOrdersOpen(true);
        }}
        onContinueShopping={() => setCheckoutOpen(false)}
        onRequireLogin={() => setLoginOpen(true)}
      />

      <OrdersHistoryModal isOpen={ordersOpen} onClose={() => setOrdersOpen(false)} />
    </div>
  );
}
