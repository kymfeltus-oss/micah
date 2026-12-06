import { Capacitor } from "@capacitor/core";

export type PlatformName = "ios" | "android" | "web";

export function isNative(): boolean {
  return Capacitor.isNativePlatform();
}

export function getPlatformName(): PlatformName {
  const platform = Capacitor.getPlatform();
  return platform === "ios" || platform === "android" ? platform : "web";
}

export async function triggerHapticFeedback(): Promise<boolean> {
  const platform = getPlatformName();
  if (!isNative() || platform === "web") {
    return false;
  }

  const { Haptics, ImpactStyle } = await import("@capacitor/haptics");
  await Haptics.impact({ style: ImpactStyle.Light });
  return true;
}
