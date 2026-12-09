declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    FB: any;
    fbAsyncInit: () => void;
  }
}

const META_APP_ID = process.env.NEXT_PUBLIC_META_APP_ID;
const CONFIG_ID = process.env.NEXT_PUBLIC_EMBEDDED_SIGNUP_CONFIG_ID;

/**
 * Dynamically injects the Facebook JavaScript SDK into the page.
 * Resolves immediately if the SDK is already loaded. Rejects if
 * the required env vars are missing.
 */
export function loadFacebookSDK(): Promise<void> {
  if (!META_APP_ID || !CONFIG_ID) {
    return Promise.reject(
      new Error(
        "NEXT_PUBLIC_META_APP_ID and NEXT_PUBLIC_EMBEDDED_SIGNUP_CONFIG_ID must be set"
      )
    );
  }

  return new Promise((resolve) => {
    if (typeof window.FB !== "undefined") {
      resolve();
      return;
    }

    window.fbAsyncInit = function () {
      window.FB.init({
        appId: META_APP_ID,
        autoLogAppEvents: true,
        xfbml: true,
        // Keep in step with the backend's WHATSAPP_API_VERSION.
        version: "v25.0",
      });
      resolve();
    };

    if (!document.getElementById("facebook-jssdk")) {
      const script = document.createElement("script");
      script.id = "facebook-jssdk";
      script.src = "https://connect.facebook.net/en_US/sdk.js";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });
}

export type EmbeddedSignupResult =
  | { status: "success"; code: string; wabaId: string; phoneNumberId: string; businessId?: string }
  | { status: "cancelled" }
  | { status: "error"; message: string };

// What the popup reported through its WA_EMBEDDED_SIGNUP message events.
// https://developers.facebook.com/docs/whatsapp/embedded-signup/implementation
type SessionInfo =
  | { kind: "finish"; wabaId: string; phoneNumberId: string; businessId?: string }
  | { kind: "no_phone" } // FINISH_ONLY_WABA: account created, number not added
  | { kind: "business_app" } // FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING (coexistence)
  | { kind: "error"; message: string; sessionId?: string }
  | { kind: "cancel"; step?: string };

function sessionInfoToResult(info: SessionInfo | null, code: string | undefined): EmbeddedSignupResult {
  switch (info?.kind) {
    case "no_phone":
      return {
        status: "error",
        message:
          "Your WhatsApp Business Account was created, but no phone number was added. Add a number in the popup, then connect again.",
      };
    case "business_app":
      return {
        status: "error",
        message:
          "Numbers that are also used in the WhatsApp Business app aren't supported yet. Connect a number that isn't in the app.",
      };
    case "error":
      return {
        status: "error",
        message: `Meta reported an error: ${info.message}${info.sessionId ? ` (session ${info.sessionId})` : ""}. Please try again.`,
      };
    case "cancel":
      return { status: "cancelled" };
    case "finish":
      if (!code) return { status: "error", message: "Signup finished but Meta sent no authorization code. Please try again." };
      return { status: "success", code, ...info };
    default:
      if (!code) return { status: "cancelled" };
      return {
        status: "error",
        message:
          "WhatsApp signup completed but WABA or phone number info was not received. Please try again.",
      };
  }
}

/**
 * Opens the Meta Embedded Signup popup. Returns a typed result indicating
 * success (with auth code, wabaId, phoneNumberId, businessId), cancellation,
 * or an error with a message the user can act on.
 *
 * CRITICAL: `response_type: "code"` and `override_default_response_type: true`
 * are REQUIRED. Without them, `authResponse.code` will be undefined and the
 * flow will silently fail at the backend exchange step. The code expires
 * ~30s after the popup closes, so the caller must exchange it right away.
 *
 * The session info listener captures the popup's outcome (and waba_id /
 * phone_number_id / business_id on success), so the backend doesn't need to
 * discover them via API (which requires the business_management permission).
 */
export async function launchEmbeddedSignup(): Promise<EmbeddedSignupResult> {
  await loadFacebookSDK();

  return new Promise((resolve) => {
    let session: SessionInfo | null = null;

    const sessionInfoListener = (event: MessageEvent) => {
      if (
        typeof event.origin !== "string" ||
        !event.origin.endsWith("facebook.com")
      ) {
        return;
      }

      try {
        const data =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data?.type !== "WA_EMBEDDED_SIGNUP") return;
        if (process.env.NODE_ENV !== "production") {
          console.log("WA_EMBEDDED_SIGNUP event:", data);
        }
        const d = data.data ?? {};

        switch (data.event) {
          case "FINISH":
            session = {
              kind: "finish",
              wabaId: d.waba_id ?? "",
              phoneNumberId: d.phone_number_id ?? "",
              businessId: d.business_id || undefined,
            };
            if (!session.wabaId || !session.phoneNumberId) session = null;
            break;
          case "FINISH_ONLY_WABA":
            session = { kind: "no_phone" };
            break;
          case "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING":
            session = { kind: "business_app" };
            break;
          case "ERROR":
          case "CANCEL":
            // A user-reported error arrives as CANCEL (or ERROR) with error_message.
            session = d.error_message
              ? { kind: "error", message: String(d.error_message), sessionId: d.session_id }
              : { kind: "cancel", step: d.current_step };
            break;
        }
      } catch {
        // Non-JSON message from Facebook iframe, ignore
      }
    };

    window.addEventListener("message", sessionInfoListener);

    window.FB.login(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (response: any) => {
        window.removeEventListener("message", sessionInfoListener);
        resolve(sessionInfoToResult(session, response.authResponse?.code));
      },
      {
        config_id: CONFIG_ID,
        response_type: "code",
        override_default_response_type: true,
        extras: {
          setup: {},
          sessionInfoVersion: "3",
        },
      }
    );
  });
}
