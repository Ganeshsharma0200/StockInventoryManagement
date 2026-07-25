import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { SESSION_TOKEN_KEY, USER_INFO_KEY } from "@/constants/oauth";

export type User = {
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  appRole?: "admin" | "staff";
  lastSignedIn: Date;
};

export async function getSessionToken(): Promise<string | null> {
  try {
    // Web platform uses cookie-based auth, no manual token management needed
    if (Platform.OS === "web") {
      console.log("[Auth] Web platform uses cookie-based auth, skipping token retrieval");
      return null;
    }

    // Use SecureStore for native
    console.log("[Auth] Getting session token...");
    const token = await SecureStore.getItemAsync(SESSION_TOKEN_KEY);
    console.log(
      "[Auth] Session token retrieved from SecureStore:",
      token ? `present (${token.substring(0, 20)}...)` : "missing",
    );
    return token;
  } catch (error) {
    console.error("[Auth] Failed to get session token:", error);
    return null;
  }
}

export async function setSessionToken(token: string): Promise<void> {
  try {
    // Web platform uses cookie-based auth, no manual token management needed
    if (Platform.OS === "web") {
      console.log("[Auth] Web platform uses cookie-based auth, skipping token storage");
      return;
    }

    // Use SecureStore for native
    console.log("[Auth] Setting session token...", token.substring(0, 20) + "...");
    await SecureStore.setItemAsync(SESSION_TOKEN_KEY, token);
    console.log("[Auth] Session token stored in SecureStore successfully");
  } catch (error) {
    console.error("[Auth] Failed to set session token:", error);
    throw error;
  }
}

export async function removeSessionToken(): Promise<void> {
  try {
    // Web platform uses cookie-based auth, no manual token management needed
    if (Platform.OS === "web") {
      console.log("[Auth] Web platform uses cookie-based auth, skipping token removal");
      return;
    }

    // Use SecureStore for native
    console.log("[Auth] Removing session token...");
    await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
    console.log("[Auth] Session token removed from SecureStore successfully");
  } catch (error) {
    console.error("[Auth] Failed to remove session token:", error);
    throw error;
  }
}

export async function getUserInfo(): Promise<User | null> {
  try {
    const userJson = await (Platform.OS === "web"
      ? localStorage.getItem(USER_INFO_KEY)
      : SecureStore.getItemAsync(USER_INFO_KEY));

    if (!userJson) {
      console.log("[Auth] No cached user info found");
      return null;
    }

    const user = JSON.parse(userJson) as User;
    if (user.lastSignedIn) {
      user.lastSignedIn = new Date(user.lastSignedIn);
    }
    console.log("[Auth] Retrieved cached user info:", user.name);
    return user;
  } catch (error) {
    console.error("[Auth] Failed to get cached user info:", error);
    return null;
  }
}

export async function setUserInfo(user: User): Promise<void> {
  try {
    const userJson = JSON.stringify(user);
    if (Platform.OS === "web") {
      localStorage.setItem(USER_INFO_KEY, userJson);
    } else {
      await SecureStore.setItemAsync(USER_INFO_KEY, userJson);
    }
    console.log("[Auth] Cached user info:", user.name);
  } catch (error) {
    console.error("[Auth] Failed to cache user info:", error);
    throw error;
  }
}

export async function clearUserInfo(): Promise<void> {
  try {
    if (Platform.OS === "web") {
      localStorage.removeItem(USER_INFO_KEY);
    } else {
      await SecureStore.deleteItemAsync(USER_INFO_KEY);
    }
    console.log("[Auth] Cleared cached user info");
  } catch (error) {
    console.error("[Auth] Failed to clear cached user info:", error);
    throw error;
  }
}
