import clientConfig from "@/config/clientConfig.json";
import { getBaseUrl, getResponseData } from "./client";

export interface SystemInfo {
  frontendMinIndex?: number;
  frontendLatestIndex?: number;
  minVersion?: string;
  latestVersion?: string;
  maintenanceMode?: boolean;
  [key: string]: any;
}

/**
 * Resolves the local frontend build index from `NEXT_PUBLIC_BUILD_INDEX`,
 * falling back to `NEXT_PUBLIC_APP_BUILD_INDEX` or `clientConfig.appBuildIndex`.
 */
export function getLocalBuildIndex(): number {
  const raw =
    process.env.NEXT_PUBLIC_BUILD_INDEX ??
    process.env.NEXT_PUBLIC_APP_BUILD_INDEX ??
    (clientConfig as any)?.appBuildIndex ??
    15;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 15;
}

export const systemService = {
  getLocalBuildIndex,

  /**
   * Fetches system metadata from `GET /api/v1/system/info` bypassing cache.
   */
  getSystemInfo: async (): Promise<SystemInfo | null> => {
    try {
      const response = await fetch(`${getBaseUrl()}/system/info`, {
        method: "GET",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
        },
      });
      if (!response.ok) return null;
      const payload = await response.json();
      return getResponseData(payload) || null;
    } catch (error) {
      console.warn("Failed to fetch /system/info:", error);
      return null;
    }
  },
};
