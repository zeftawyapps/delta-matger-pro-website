import { AuthPayload, OtpCapabilities, OtpChannel, UserProfile } from "@/types";
import { getResponseData, isObject, requestJson } from "./client";

export function normalizePhone(rawPhone: string): string {
  const arabicDigitsMap: Record<string, string> = {
    "٠": "0",
    "١": "1",
    "٢": "2",
    "٣": "3",
    "٤": "4",
    "٥": "5",
    "٦": "6",
    "٧": "7",
    "٨": "8",
    "٩": "9",
  };

  return rawPhone
    .split("")
    .map((char) => arabicDigitsMap[char] ?? char)
    .join("")
    .replace(/\D/g, "");
}

export function buildCustomerAuthFields(rawPhone: string, orgId?: string) {
  const normalizedPhone = normalizePhone(rawPhone);
  const orgSuffix =
    orgId && orgId.length > 6 ? orgId.slice(-6) : orgId || "";
  const username = orgSuffix
    ? `u_${orgSuffix}_${normalizedPhone}`
    : `u${normalizedPhone}`;
  const email = `${username}@shop.com`;
  return { normalizedPhone, username, email };
}

export const authService = {
  buildCustomerAuthFields,

  getStoredToken: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("domancy_token");
  },

  setStoredToken: (token: string) => {
    if (typeof window === "undefined") return;
    localStorage.setItem("domancy_token", token);
  },

  clearStoredToken: () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("domancy_token");
  },

  login: async (
    emailOrUsername: string,
    password: string,
    organizationId?: string
  ): Promise<AuthPayload> => {
    const payload = await requestJson("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        emailOrUsername,
        password,
        ...(organizationId ? { organizationId } : {}),
      }),
    });
    const data = getResponseData(payload);
    const user = isObject(data?.user) ? data.user : data;
    const token = data?.token || user?.token;
    if (!token) throw new Error("Token missing in login response");
    return { user, token };
  },

  loginByOrg: async (
    orgName: string,
    emailOrUsername: string,
    password: string
  ): Promise<AuthPayload> => {
    const payload = await requestJson(`/auth/${orgName}/login`, {
      method: "POST",
      body: JSON.stringify({ emailOrUsername, password }),
    });
    const data = getResponseData(payload);
    const user = isObject(data?.user) ? data.user : data;
    const token = data?.token || user?.token;
    if (!token) throw new Error("Token missing in login response");
    return { user, token };
  },

  signupCustomer: async (args: {
    name: string;
    phone: string;
    password: string;
    organizationId?: string;
  }) => {
    const { normalizedPhone, username, email } = buildCustomerAuthFields(
      args.phone,
      args.organizationId
    );
    const payload = await requestJson("/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        name: args.name,
        username,
        email,
        phone: normalizedPhone,
        password: args.password,
        role: "customer",
        roles: ["customer"],
        ...(args.organizationId ? { organizationId: args.organizationId } : {}),
      }),
    });
    return getResponseData(payload);
  },

  loginByPhone: async (args: {
    phone: string;
    password: string;
    organizationId?: string;
  }): Promise<AuthPayload> => {
    const normalizedPhone = normalizePhone(args.phone);
    return authService.login(
      normalizedPhone,
      args.password,
      args.organizationId
    );
  },

  getOtpCapabilities: async (
    organizationId?: string
  ): Promise<OtpCapabilities> => {
    const query = organizationId
      ? `?organizationId=${encodeURIComponent(organizationId)}`
      : "";
    try {
      const payload = await requestJson(`/auth/otp-capabilities${query}`, {
        method: "GET",
      });
      const data = getResponseData(payload);
      const caps = data?.otpCapabilities || data;
      if (caps && typeof caps.enabled === "boolean") {
        return caps as OtpCapabilities;
      }
    } catch {
      // Fallback to /system/info
    }

    const sysPayload = await requestJson(`/system/info${query}`, {
      method: "GET",
    });
    const sysData = getResponseData(sysPayload);
    if (sysData?.otpCapabilities) {
      return sysData.otpCapabilities as OtpCapabilities;
    }
    return {
      enabled: false,
      primaryChannel: "auto",
      channels: { whatsapp: false, sms: false, email: false },
      availableChannels: [],
      otpLength: 6,
      expiresInMinutes: 5,
    };
  },

  requestOtp: async (args: {
    identifier: string;
    organizationId?: string;
    channel?: OtpChannel | "auto";
    recoveryEmail?: string;
  }): Promise<{ channel: OtpChannel; destination: string }> => {
    const rawId = args.identifier.trim();
    const identifier = rawId.includes("@")
      ? rawId
      : normalizePhone(rawId) || rawId;
    const payload = await requestJson("/auth/request-otp", {
      method: "POST",
      body: JSON.stringify({
        identifier,
        ...(args.organizationId ? { organizationId: args.organizationId } : {}),
        ...(args.channel ? { channel: args.channel } : {}),
        ...(args.recoveryEmail?.trim()
          ? { recoveryEmail: args.recoveryEmail.trim() }
          : {}),
      }),
    });
    return getResponseData(payload);
  },

  verifyOtp: async (
    identifierInput: string,
    otp: string
  ): Promise<{ resetToken: string }> => {
    const rawId = identifierInput.trim();
    const identifier = rawId.includes("@")
      ? rawId
      : normalizePhone(rawId) || rawId;
    const payload = await requestJson("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({ identifier, otp: otp.trim() }),
    });
    const data = getResponseData(payload);
    if (!data?.resetToken) {
      throw new Error("Reset token missing in OTP verification response");
    }
    return { resetToken: data.resetToken };
  },

  resetPassword: async (args: {
    identifier: string;
    newPassword: string;
    resetToken: string;
  }): Promise<AuthPayload> => {
    const rawId = args.identifier.trim();
    const identifier = rawId.includes("@")
      ? rawId
      : normalizePhone(rawId) || rawId;
    const payload = await requestJson("/auth/reset-password", {
      method: "POST",
      headers: {
        "x-reset-token": args.resetToken,
      },
      body: JSON.stringify({
        identifier,
        newPassword: args.newPassword,
        resetToken: args.resetToken,
      }),
    });
    const data = getResponseData(payload);
    const user = isObject(data?.user) ? data.user : data;
    const token = data?.token || user?.token;
    if (!token) throw new Error("Token missing in password reset response");
    return { user, token };
  },

  getMyProfile: async (token: string): Promise<UserProfile> => {
    const payload = await requestJson("/profiles/me", {
      method: "GET",
      token,
    });
    return getResponseData(payload) || {};
  },

  updateMyProfile: async (
    profile: UserProfile,
    token: string
  ): Promise<UserProfile> => {
    const body: Record<string, any> = {
      name: profile.name || profile.username,
      username: profile.username,
      email: profile.email,
      phone: profile.phone,
      address: profile.address,
      bio: profile.bio,
      website: profile.website,
      socialLinks: profile.socialLinks,
      countryId: profile.countryId,
      governorateId: profile.governorateId,
      cityId: profile.cityId,
    };

    if (
      profile.location &&
      typeof profile.location.latitude === "number" &&
      typeof profile.location.longitude === "number"
    ) {
      body.location = {
        latitude: profile.location.latitude,
        longitude: profile.location.longitude,
      };
    }

    Object.keys(body).forEach((key) => {
      if (body[key] == null) delete body[key];
    });

    const payload = await requestJson("/profiles/me", {
      method: "PUT",
      token,
      body: JSON.stringify(body),
    });
    return getResponseData(payload) || {};
  },
};

