"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { authService } from "@/services/auth.service";
import { OtpCapabilities, OtpChannel } from "@/types";
import styles from "@/components/Navbar/Navbar.module.css";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthMode = "login" | "signup" | "forgot";
type ForgotStep = "request" | "verify" | "reset";

function formatChannelLabel(channel: string, isAr: boolean): string {
  if (channel === "whatsapp") return isAr ? "واتساب" : "WhatsApp";
  if (channel === "sms") return isAr ? "رسالة SMS" : "SMS";
  if (channel === "email") return isAr ? "البريد الإلكتروني" : "Email";
  return channel;
}

function formatOtpError(err: any, isAr: boolean): string {
  const msg = String(err?.message || "");
  if (msg.includes("429") || msg.toLowerCase().includes("too many")) {
    return isAr
      ? "تم تجاوز الحد المسموح من المحاولات، يرجى الانتظار قليلاً والمحاولة مجدداً."
      : "Too many attempts. Please wait a moment and try again.";
  }
  return msg || (isAr ? "حدث خطأ، يرجى المحاولة مجدداً" : "An error occurred, please try again");
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const {
    lang,
    t,
    config,
    loginWithPhone,
    signupWithPhone,
    completePasswordReset,
  } = useApp();
  const isAr = lang === "ar";

  const [loginMethod, setLoginMethod] = useState<AuthMode>("login");
  const [phoneInput, setPhoneInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");

  // OTP Forgot Password state
  const [forgotStep, setForgotStep] = useState<ForgotStep>("request");
  const [otpCaps, setOtpCaps] = useState<OtpCapabilities | null>(null);
  const [loadingCaps, setLoadingCaps] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<OtpChannel | "auto">("auto");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [sentDestination, setSentDestination] = useState("");
  const [sentChannel, setSentChannel] = useState<string>("");
  const [otpInput, setOtpInput] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendSeconds]);

  // Load OTP capabilities when entering forgot password mode
  useEffect(() => {
    if (!isOpen || loginMethod !== "forgot") return;
    let active = true;
    setLoadingCaps(true);
    setAuthError("");
    authService
      .getOtpCapabilities(config?.id)
      .then((caps) => {
        if (!active) return;
        setOtpCaps(caps);
        const openChannels = Array.from(
          new Set(
            (caps.availableChannels || []).filter(
              (ch) => caps.channels?.[ch] !== false
            )
          )
        );
        if (openChannels.length === 1) {
          setSelectedChannel(openChannels[0]);
        } else if (caps.primaryChannel) {
          setSelectedChannel(caps.primaryChannel);
        }
      })
      .catch(() => {
        if (!active) return;
        setOtpCaps({
          enabled: false,
          primaryChannel: "auto",
          channels: { whatsapp: false, sms: false, email: false },
          availableChannels: [],
          otpLength: 6,
          expiresInMinutes: 5,
        });
      })
      .finally(() => {
        if (active) setLoadingCaps(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, loginMethod, config?.id]);

  if (!isOpen) return null;

  const resetForgotState = () => {
    setForgotStep("request");
    setOtpInput("");
    setResetToken("");
    setNewPasswordInput("");
    setSentDestination("");
    setSentChannel("");
    setRecoveryEmail("");
    setResendSeconds(0);
    setAuthError("");
  };

  const handleClose = () => {
    resetForgotState();
    setLoginMethod("login");
    onClose();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsSubmitting(true);
    try {
      if (phoneInput.trim().length < 6) {
        throw new Error(isAr ? "رقم الهاتف غير صالح" : "Invalid phone number");
      }
      if (passwordInput.trim().length < 6) {
        throw new Error(
          isAr
            ? "كلمة المرور يجب ألا تقل عن 6 أحرف أو أرقام"
            : "Password must be at least 6 characters"
        );
      }

      if (loginMethod === "login") {
        await loginWithPhone(phoneInput.trim(), passwordInput.trim());
      } else {
        if (!nameInput.trim()) {
          throw new Error(isAr ? "يرجى إدخال الاسم بالكامل" : "Please enter your full name");
        }
        await signupWithPhone(nameInput.trim(), phoneInput.trim(), passwordInput.trim());
      }
      handleClose();
      setNameInput("");
      setPhoneInput("");
      setPasswordInput("");
    } catch (err: any) {
      setAuthError(err.message || t.loginError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAuthError("");
    if (phoneInput.trim().length < 3) {
      setAuthError(
        isAr
          ? "يرجى إدخال رقم الهاتف أو اسم المستخدم"
          : "Please enter your phone number or username"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.requestOtp({
        identifier: phoneInput.trim(),
        organizationId: config?.id,
        channel: selectedChannel,
        recoveryEmail:
          selectedChannel === "email" && recoveryEmail.trim()
            ? recoveryEmail.trim()
            : undefined,
      });
      setSentChannel(res.channel || selectedChannel);
      setSentDestination(res.destination || phoneInput.trim());
      setResendSeconds(60);
      setForgotStep("verify");
    } catch (err: any) {
      setAuthError(formatOtpError(err, isAr));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const expectedLen = otpCaps?.otpLength || 6;
    if (otpInput.trim().length < expectedLen) {
      setAuthError(
        isAr
          ? `يرجى إدخال رمز التحقق المكوّن من ${expectedLen} أرقام`
          : `Please enter the ${expectedLen}-digit verification code`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.verifyOtp(phoneInput.trim(), otpInput.trim());
      setResetToken(res.resetToken);
      setForgotStep("reset");
    } catch (err: any) {
      setAuthError(formatOtpError(err, isAr));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (newPasswordInput.trim().length < 6) {
      setAuthError(
        isAr
          ? "كلمة المرور يجب ألا تقل عن 6 أحرف أو أرقام"
          : "Password must be at least 6 characters"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await completePasswordReset({
        identifier: phoneInput.trim(),
        newPassword: newPasswordInput.trim(),
        resetToken,
      });
      handleClose();
      setPhoneInput("");
      setPasswordInput("");
    } catch (err: any) {
      setAuthError(formatOtpError(err, isAr));
    } finally {
      setIsSubmitting(false);
    }
  };

  const otpLength = otpCaps?.otpLength || 6;
  const expiresInMinutes = otpCaps?.expiresInMinutes || 5;
  const availableChannels = Array.from(
    new Set(
      (otpCaps?.availableChannels || []).filter(
        (ch) => otpCaps?.channels?.[ch] !== false
      )
    )
  );

  return (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div
        className={`${styles.loginModal} ${isAr ? styles.rtl : styles.ltr}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={handleClose} className={styles.modalCloseBtn} aria-label="Close">
          ✕
        </button>

        <h3>
          {loginMethod === "forgot"
            ? isAr
              ? "استعادة كلمة المرور"
              : "Reset Password"
            : loginMethod === "signup"
            ? isAr
              ? "إنشاء حساب جديد"
              : "Create Account"
            : isAr
            ? "تسجيل الدخول"
            : "Log In"}
        </h3>

        {loginMethod !== "forgot" && (
          <div style={{ display: "flex", gap: "0.5rem", margin: "1rem 0", justifyContent: "center" }}>
            <button
              type="button"
              className="glowButton"
              style={{
                padding: "0.4rem 1rem",
                fontSize: "0.85rem",
                background: loginMethod === "login" ? "var(--primary)" : "var(--border)",
                color: loginMethod === "login" ? "#fff" : "var(--fg)",
                boxShadow: "none",
              }}
              onClick={() => {
                setLoginMethod("login");
                setAuthError("");
              }}
            >
              {isAr ? "تسجيل الدخول" : "Log In"}
            </button>
            <button
              type="button"
              className="glowButton"
              style={{
                padding: "0.4rem 1rem",
                fontSize: "0.85rem",
                background: loginMethod === "signup" ? "var(--primary)" : "var(--border)",
                color: loginMethod === "signup" ? "#fff" : "var(--fg)",
                boxShadow: "none",
              }}
              onClick={() => {
                setLoginMethod("signup");
                setAuthError("");
              }}
            >
              {isAr ? "حساب جديد" : "Sign Up"}
            </button>
          </div>
        )}

        {/* LOGIN & SIGNUP FORMS */}
        {loginMethod !== "forgot" && (
          <form onSubmit={handleLoginSubmit} className={styles.loginForm}>
            {loginMethod === "login" && (
              <div className={styles.formGroup}>
                <label>{isAr ? "رقم الهاتف" : "Phone Number"}</label>
                <input
                  type="tel"
                  required
                  placeholder="010xxxxxx"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="customInput"
                />
              </div>
            )}

            {loginMethod === "signup" && (
              <>
                <div className={styles.formGroup}>
                  <label>{isAr ? "الاسم الكامل" : "Full Name"}</label>
                  <input
                    type="text"
                    required
                    placeholder={isAr ? "مثال: أحمد محمد" : "e.g. John Doe"}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="customInput"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>{isAr ? "رقم الهاتف" : "Phone Number"}</label>
                  <input
                    type="tel"
                    required
                    placeholder="010xxxxxx"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="customInput"
                  />
                </div>
              </>
            )}

            <div className={styles.formGroup}>
              <label>{isAr ? "كلمة المرور" : "Password"}</label>
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder={
                    loginMethod === "signup"
                      ? isAr
                        ? "اختر كلمة مرور (6 خانات فأكثر)"
                        : "Choose a password (6+ characters)"
                      : isAr
                      ? "أدخل كلمة المرور"
                      : "Enter your password"
                  }
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="customInput"
                  style={{ width: "100%", paddingInlineEnd: "2.75rem" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  style={{
                    position: "absolute",
                    insetInlineEnd: "0.75rem",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "1rem",
                    opacity: 0.7,
                    color: "inherit",
                  }}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {loginMethod === "login" && (
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "-0.35rem" }}>
                <button
                  type="button"
                  onClick={() => {
                    resetForgotState();
                    setLoginMethod("forgot");
                  }}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "var(--primary)",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  {isAr ? "نسيت كلمة المرور؟" : "Forgot Password?"}
                </button>
              </div>
            )}

            {authError && <p className={styles.errorMessage}>{authError}</p>}
            <button
              type="submit"
              disabled={isSubmitting}
              className="glowButton"
              style={{ width: "100%", justifyContent: "center" }}
            >
              {isSubmitting
                ? isAr
                  ? "جاري التنفيذ..."
                  : "Please wait..."
                : loginMethod === "signup"
                ? isAr
                  ? "إنشاء حساب"
                  : "Sign Up"
                : isAr
                ? "تسجيل الدخول"
                : "Log In"}
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD (OTP FLOW) */}
        {loginMethod === "forgot" && (
          <div className={styles.loginForm} style={{ marginTop: "1rem" }}>
            {loadingCaps ? (
              <p style={{ textAlign: "center", opacity: 0.7, padding: "1rem 0" }}>
                {isAr ? "جاري تحميل خيارات التحقق..." : "Loading verification options..."}
              </p>
            ) : otpCaps && (!otpCaps.enabled || availableChannels.length === 0) ? (
              <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "1rem" }}>
                <p style={{ opacity: 0.8, fontSize: "0.92rem", lineHeight: 1.6 }}>
                  {isAr
                    ? "خدمة استعادة كلمة المرور عبر رمز التحقق (OTP) غير مفعلة حالياً. يرجى التواصل مع الدعم الفني."
                    : "OTP password recovery is currently disabled. Please contact support."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    resetForgotState();
                    setLoginMethod("login");
                  }}
                  className="glowButton"
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  {isAr ? "العودة لتسجيل الدخول" : "Back to Log In"}
                </button>
              </div>
            ) : (
              <>
                {forgotStep === "request" && (
                  <form onSubmit={handleRequestOtp} className={styles.loginForm}>
                    <div className={styles.formGroup}>
                      <label>
                        {otpCaps?.channels?.email
                          ? isAr
                            ? "رقم الهاتف أو البريد الإلكتروني"
                            : "Phone Number or Email"
                          : isAr
                          ? "رقم الهاتف"
                          : "Phone Number"}
                      </label>
                      <input
                        type={otpCaps?.channels?.email ? "text" : "tel"}
                        required
                        placeholder={otpCaps?.channels?.email ? "010xxxxxx / mail@domain.com" : "010xxxxxx"}
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        className="customInput"
                      />
                    </div>

                    {availableChannels.length > 1 && (
                      <div className={styles.formGroup}>
                        <label>{isAr ? "طريقة استلام الرمز" : "Delivery Channel"}</label>
                        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                          {availableChannels.map((ch) => {
                            const active = selectedChannel === ch;
                            return (
                              <button
                                key={ch}
                                type="button"
                                onClick={() => setSelectedChannel(ch)}
                                style={{
                                  flex: 1,
                                  minWidth: "90px",
                                  padding: "0.5rem 0.75rem",
                                  borderRadius: "var(--radius-sm)",
                                  border: `1px solid ${active ? "var(--primary)" : "var(--border)"}`,
                                  background: active ? "color-mix(in srgb, var(--primary) 15%, transparent)" : "transparent",
                                  color: active ? "var(--primary)" : "var(--fg)",
                                  fontWeight: 600,
                                  fontSize: "0.85rem",
                                  cursor: "pointer",
                                }}
                              >
                                {formatChannelLabel(ch, isAr)}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {selectedChannel === "email" && otpCaps?.channels?.email && (
                      <div className={styles.formGroup}>
                        <label>
                          {isAr ? "بريد الاستعادة البديل (اختياري)" : "Recovery Email (optional)"}
                        </label>
                        <input
                          type="email"
                          placeholder="mail@domain.com"
                          value={recoveryEmail}
                          onChange={(e) => setRecoveryEmail(e.target.value)}
                          className="customInput"
                        />
                      </div>
                    )}

                    {authError && <p className={styles.errorMessage}>{authError}</p>}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="glowButton"
                      style={{ width: "100%", justifyContent: "center" }}
                    >
                      {isSubmitting
                        ? isAr
                          ? "جاري الإرسال..."
                          : "Sending..."
                        : isAr
                        ? "إرسال رمز التحقق"
                        : "Send Verification Code"}
                    </button>
                  </form>
                )}

                {forgotStep === "verify" && (
                  <form onSubmit={handleVerifyOtp} className={styles.loginForm}>
                    <p style={{ fontSize: "0.88rem", opacity: 0.85, textAlign: "center", lineHeight: 1.6 }}>
                      {isAr
                        ? `تم إرسال رمز التحقق عبر ${formatChannelLabel(sentChannel, true)} إلى ${sentDestination}. صالح لمدة ${expiresInMinutes} دقائق.`
                        : `Verification code sent via ${formatChannelLabel(sentChannel, false)} to ${sentDestination}. Valid for ${expiresInMinutes} minutes.`}
                    </p>

                    <div className={styles.formGroup}>
                      <label>{isAr ? `رمز التحقق (${otpLength} أرقام)` : `Verification Code (${otpLength} digits)`}</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={otpLength}
                        required
                        placeholder={"•".repeat(otpLength)}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, "").slice(0, otpLength))}
                        className="customInput"
                        style={{ textAlign: "center", letterSpacing: "0.35em", fontSize: "1.15rem", fontWeight: 700 }}
                      />
                    </div>

                    {authError && <p className={styles.errorMessage}>{authError}</p>}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="glowButton"
                      style={{ width: "100%", justifyContent: "center" }}
                    >
                      {isSubmitting
                        ? isAr
                          ? "جاري التحقق..."
                          : "Verifying..."
                        : isAr
                        ? "تأكيد الرمز"
                        : "Verify Code"}
                    </button>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.82rem" }}>
                      <button
                        type="button"
                        disabled={resendSeconds > 0 || isSubmitting}
                        onClick={() => handleRequestOtp()}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: resendSeconds > 0 ? "var(--fg)" : "var(--primary)",
                          opacity: resendSeconds > 0 ? 0.5 : 1,
                          cursor: resendSeconds > 0 ? "not-allowed" : "pointer",
                          fontWeight: 600,
                        }}
                      >
                        {resendSeconds > 0
                          ? isAr
                            ? `إعادة الإرسال بعد ${resendSeconds} ث`
                            : `Resend in ${resendSeconds}s`
                          : isAr
                          ? "إعادة إرسال الرمز"
                          : "Resend Code"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setForgotStep("request");
                          setOtpInput("");
                          setAuthError("");
                        }}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "var(--fg)",
                          opacity: 0.7,
                          cursor: "pointer",
                        }}
                      >
                        {isAr ? "تغيير الرقم" : "Change Number"}
                      </button>
                    </div>
                  </form>
                )}

                {forgotStep === "reset" && (
                  <form onSubmit={handleResetPassword} className={styles.loginForm}>
                    <div className={styles.formGroup}>
                      <label>{isAr ? "كلمة المرور الجديدة" : "New Password"}</label>
                      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                        <input
                          type={showNewPassword ? "text" : "password"}
                          required
                          minLength={6}
                          placeholder={isAr ? "أدخل كلمة المرور الجديدة (6 خانات فأكثر)" : "Enter new password (6+ chars)"}
                          value={newPasswordInput}
                          onChange={(e) => setNewPasswordInput(e.target.value)}
                          className="customInput"
                          style={{ width: "100%", paddingInlineEnd: "2.75rem" }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword((prev) => !prev)}
                          aria-label={showNewPassword ? "Hide password" : "Show password"}
                          style={{
                            position: "absolute",
                            insetInlineEnd: "0.75rem",
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            fontSize: "1rem",
                            opacity: 0.7,
                            color: "inherit",
                          }}
                        >
                          {showNewPassword ? "🙈" : "👁️"}
                        </button>
                      </div>
                    </div>

                    {authError && <p className={styles.errorMessage}>{authError}</p>}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="glowButton"
                      style={{ width: "100%", justifyContent: "center" }}
                    >
                      {isSubmitting
                        ? isAr
                          ? "جاري الحفظ..."
                          : "Saving..."
                        : isAr
                        ? "حفظ وتسجيل الدخول"
                        : "Save & Sign In"}
                    </button>
                  </form>
                )}

                <button
                  type="button"
                  onClick={() => {
                    resetForgotState();
                    setLoginMethod("login");
                  }}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "var(--fg)",
                    opacity: 0.7,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    marginTop: "0.25rem",
                    alignSelf: "center",
                  }}
                >
                  {isAr ? "← العودة لتسجيل الدخول" : "← Back to Log In"}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
