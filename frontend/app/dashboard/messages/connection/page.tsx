"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PageLoader from "@/app/components/PageLoader";
import {
  useGetWhatsAppConfigQuery,
  useGetWhatsAppSessionStatusQuery,
  useLogoutWhatsAppMutation,
  useSaveWhatsAppConfigMutation,
} from "@/redux/features/messages/messageApi";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaKey,
  FaMobile,
  FaServer,
  FaSyncAlt,
  FaTimesCircle,
  FaTrashAlt,
  FaUser,
  FaWifi,
} from "react-icons/fa";

function errMessage(err: unknown, fallback: string) {
  const e = err as {
    data?: { message?: string; errors?: string[] };
    error?: string;
    status?: number | string;
    message?: string;
  } | null;
  const fromApi = e?.data?.message?.trim();
  if (fromApi) return fromApi;
  const fromErrors = e?.data?.errors?.filter(Boolean).join("; ");
  if (fromErrors) return fromErrors;
  if (e?.status === "FETCH_ERROR" || e?.status === "TIMEOUT_ERROR") {
    return (
      "Cannot reach the SchoolSMS backend (port 5000). " +
      "Make sure the backend is running, then try again. " +
      `(${e?.error || "network error"})`
    );
  }
  if (e?.status === 403) {
    return "Only an ADMIN account can save SMSGate settings.";
  }
  if (e?.status === 401) {
    return "Your session expired. Log in again, then save SMSGate settings.";
  }
  if (typeof e?.message === "string" && e.message.trim()) return e.message.trim();
  if (typeof e?.error === "string" && e.error.trim()) return e.error.trim();
  return fallback;
}

const LOCAL_PRESET = "http://192.168.1.50:8080";
const CLOUD_PRESET = "https://api.sms-gate.app/3rdparty/v1";

export default function SmsGateConnectionPage() {
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [gatewayUrl, setGatewayUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const {
    data: config,
    isLoading: configLoading,
    refetch: refetchConfig,
  } = useGetWhatsAppConfigQuery();

  const gatewayReady = Boolean(config?.gatewayConfigured);

  useEffect(() => {
    if (config?.gatewayUrl && !gatewayUrl) {
      setGatewayUrl(config.gatewayUrl);
    }
  }, [config?.gatewayUrl, gatewayUrl]);

  const {
    data: session,
    isLoading: statusLoading,
    isFetching: statusFetching,
    isError: statusError,
    error: statusErrorObj,
    refetch: refetchStatus,
  } = useGetWhatsAppSessionStatusQuery(undefined, {
    skip: !gatewayReady,
  });

  const [saveConfig, { isLoading: saving }] = useSaveWhatsAppConfigMutation();
  const [disconnect, { isLoading: disconnecting }] = useLogoutWhatsAppMutation();

  const isConnected = gatewayReady && !statusError && session?.status === "ready";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let cleanUrl = gatewayUrl.trim().replace(/\/+$/, "");
    const cleanUser = username.trim();
    const cleanPass = password;

    if (!cleanUrl) {
      setError("SMSGate Server URL is required.");
      return;
    }

    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `http://${cleanUrl}`;
      setGatewayUrl(cleanUrl);
    }

    if ((cleanUser && !cleanPass) || (!cleanUser && cleanPass)) {
      setError("Enter both Username and Password from the SMSGate app.");
      return;
    }

    if (!cleanUser && !cleanPass && !config?.hasApiKey) {
      setError("Username and Password from the SMSGate app are required.");
      return;
    }

    try {
      await saveConfig({
        gatewayUrl: cleanUrl,
        gatewayApiKey:
          cleanUser && cleanPass ? `${cleanUser}:${cleanPass}` : undefined,
      }).unwrap();

      setPassword("");
      setShowForm(false);
      toast.success("SMSGate settings saved");
      await refetchConfig();
      if (gatewayReady) {
        await refetchStatus();
      }
    } catch (err) {
      setError(errMessage(err, "Could not save SMSGate settings"));
    }
  };

  const handleDisconnect = async () => {
    setError(null);
    try {
      await disconnect().unwrap();
      setUsername("");
      setPassword("");
      toast.success("SMSGate disconnected");
      await refetchConfig();
    } catch (err) {
      setError(errMessage(err, "Could not disconnect SMSGate"));
    }
  };

  if (configLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <PageLoader compact label="Loading SMSGate setup" />
      </div>
    );
  }

  return (
    <div className="w-full min-w-0">
      <div className="max-w-2xl mx-auto space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-sky-700 mb-1.5">
            Messages
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            SMSGate Connection
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Connect your Android phone running{" "}
            <span className="font-medium text-slate-700">SMSGate</span> to send
            school SMS alerts, fee reminders, and attendance notifications.
          </p>
        </div>

        {/* Status Card */}
        {gatewayReady ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isConnected
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-rose-50 text-rose-600"
                  }`}
                >
                  <FaWifi size={15} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Gateway Status
                  </h2>
                  <p className="text-xs text-slate-500">{config?.gatewayUrl}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void refetchStatus()}
                disabled={statusFetching}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                <FaSyncAlt
                  size={11}
                  className={statusFetching ? "animate-spin" : ""}
                />
                Test Connection
              </button>
            </div>

            {statusLoading && !session ? (
              <PageLoader compact label="Checking SMSGate..." />
            ) : isConnected ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 border border-emerald-100 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-medium text-emerald-800">
                  <FaCheckCircle className="text-emerald-600 shrink-0" />
                  <span>Connected to SMSGate</span>
                  {config?.apiKeyPreview && (
                    <span className="text-xs text-emerald-700 font-normal">
                      · {config.apiKeyPreview}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForm((v) => !v)}
                    className="text-xs font-medium text-sky-700 hover:text-sky-800 cursor-pointer"
                  >
                    {showForm ? "Hide settings" : "Edit settings"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDisconnect()}
                    disabled={disconnecting}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 cursor-pointer disabled:opacity-50"
                  >
                    <FaTrashAlt size={11} />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-rose-50 border border-rose-100 px-4 py-3 space-y-2">
                <div className="flex items-start gap-2 text-sm text-rose-800">
                  <FaTimesCircle className="mt-0.5 shrink-0 text-rose-600" />
                  <div>
                    <p className="font-semibold">Cannot reach SMSGate</p>
                    <p className="text-xs text-rose-700 mt-0.5">
                      {errMessage(
                        statusErrorObj,
                        "Make sure your phone and PC are on the same Wi-Fi and Local Server is started in the SMSGate app."
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowForm((v) => !v)}
                    className="text-xs font-medium text-sky-700 hover:text-sky-800 cursor-pointer"
                  >
                    {showForm ? "Hide settings" : "Update URL / Credentials"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDisconnect()}
                    disabled={disconnecting}
                    className="text-xs font-medium text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex gap-3">
            <FaExclamationTriangle className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">SMSGate is not configured yet</p>
              <p className="mt-0.5 text-xs text-amber-800">
                Open the <strong>SMSGate</strong> app on your Android phone,
                enable <strong>Local Server</strong> (or{" "}
                <strong>Cloud Server</strong>), and enter the URL, Username, and
                Password below.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex gap-2">
            <FaTimesCircle className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {/* Configuration Form */}
        {(!gatewayReady || showForm) && (
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <FaServer className="text-sky-600" size={14} />
                SMSGate Credentials
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setGatewayUrl(LOCAL_PRESET)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Local Wi-Fi
                </button>
                <button
                  type="button"
                  onClick={() => setGatewayUrl(CLOUD_PRESET)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cloud Server
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-600">
                Server URL
              </label>
              <input
                value={gatewayUrl}
                onChange={(e) => setGatewayUrl(e.target.value)}
                placeholder="http://192.168.1.50:8080"
                className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
              />
              <p className="text-xs text-slate-400">
                Local Wi-Fi example: <code>http://192.168.1.50:8080</code> · Cloud
                example: <code>https://api.sms-gate.app/3rdparty/v1</code>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600">
                  Username
                </label>
                <div className="relative">
                  <FaUser
                    size={12}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={
                      config?.hasApiKey ? "Leave blank to keep current" : "SMSGate username"
                    }
                    className="w-full h-11 rounded-xl border border-slate-200 pl-8 pr-3 text-sm text-slate-800 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600">
                  Password
                </label>
                <div className="relative">
                  <FaKey
                    size={12}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      config?.hasApiKey ? "Leave blank to keep current" : "SMSGate password"
                    }
                    className="w-full h-11 rounded-xl border border-slate-200 pl-8 pr-3 text-sm text-slate-800 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-xl bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 disabled:opacity-60 cursor-pointer transition-colors"
            >
              {saving ? "Saving & Testing…" : "Save & Test Connection"}
            </button>
          </form>
        )}

        {/* Mobile App Setup Guide */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <FaMobile className="text-sky-600" size={14} />
            Quick Setup on Your Android Phone
          </h2>
          <ol className="text-sm text-slate-600 space-y-2 list-decimal list-inside">
            <li>
              Open the <strong>SMSGate</strong> app on your phone (connect phone
              and this PC to the same Wi-Fi for Local Server mode).
            </li>
            <li>
              On the app&apos;s <strong>Home</strong> tab, turn on{" "}
              <strong>Local Server</strong> and tap <strong>Start Service</strong>{" "}
              (or enable <strong>Cloud Server</strong> if sending over the internet).
            </li>
            <li>
              Copy the <strong>Local Address / URL</strong>,{" "}
              <strong>Username</strong>, and <strong>Password</strong> shown in
              the app into the form above and click{" "}
              <strong>Save &amp; Test Connection</strong>.
            </li>
            <li>
              Tip: Disable battery optimization for SMSGate in Android Settings so
              it stays active in the background.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
