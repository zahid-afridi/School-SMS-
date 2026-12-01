import axios, { type AxiosInstance, isAxiosError } from "axios";
import { env } from "../../config/env.js";
import { HttpStatus } from "../../constants/httpStatus.js";
import { ApiMessages } from "../../constants/messages.js";
import { AppError } from "../../utils/AppError.js";
import { getPrisma } from "../../lib/prisma.js";
import { toE164Phone } from "./phone.util.js";

export type SessionStatus =
  | "created"
  | "initializing"
  | "qr_ready"
  | "authenticating"
  | "action_required"
  | "ready"
  | "disconnected"
  | "failed"
  | "stopped";

export type GatewaySendResult = {
  chatId: string;
  messageId: string | null;
  raw: unknown;
};

export type GatewaySessionInfo = {
  id: string;
  name: string;
  status: SessionStatus;
  phone: string | null;
  pushName: string | null;
  connectedAt: string | null;
  lastActive: string | null;
  lastError: string | null;
  engineLoaded: boolean;
};

export type GatewayQRResult = {
  qrCode: string;
  status: SessionStatus;
};

export type WhatsAppGatewayConfig = {
  url: string;
  username: string;
  password: string;
  source: "school" | "env";
};

export type WhatsAppConfigView = {
  gatewayConfigured: boolean;
  gatewaySource: "school" | "env" | "none";
  gatewayUrl: string;
  hasApiKey: boolean;
  apiKeyPreview: string | null;
  hasSession: boolean;
  envDefaultsAvailable: boolean;
};

type SchoolWhatsAppRow = {
  id: string;
  name: string;
  whatsappSessionId: string | null;
  whatsappGatewayUrl: string | null;
  whatsappGatewayApiKey: string | null;
};

function parseBasicCreds(raw: string): { username: string; password: string } | null {
  const trimmed = raw.trim();
  const idx = trimmed.indexOf(":");
  if (idx <= 0) return null;
  const username = trimmed.slice(0, idx).trim();
  const password = trimmed.slice(idx + 1);
  if (!username || !password) return null;
  return { username, password };
}

function maskUsername(username: string): string {
  const trimmed = username.trim();
  if (!trimmed) return "••••";
  return `${trimmed} (Basic Auth)`;
}

function normalizeBaseUrl(rawUrl: string): string {
  const clean = rawUrl.trim().replace(/\/+$/, "");
  if (!clean) return "";
  return /^https?:\/\//i.test(clean) ? clean : `http://${clean}`;
}

function normalizeSmsGateUrls(rawUrl: string): { v1Base: string; rootOrigin: string } {
  const clean = normalizeBaseUrl(rawUrl);
  if (clean.endsWith("/3rdparty/v1")) {
    return {
      v1Base: clean,
      rootOrigin: clean.slice(0, -"/3rdparty/v1".length),
    };
  }
  return {
    v1Base: `${clean}/3rdparty/v1`,
    rootOrigin: clean,
  };
}

function createSmsGateClient(gateway: WhatsAppGatewayConfig): AxiosInstance {
  return axios.create({
    timeout: 20_000,
    auth: {
      username: gateway.username,
      password: gateway.password,
    },
    headers: {
      "Content-Type": "application/json",
    },
  });
}

function wrapSmsGateError(err: unknown, operation: string): AppError {
  if (isAxiosError(err)) {
    const status = err.response?.status;
    const data = err.response?.data as { message?: string; error?: string } | undefined;
    const remote = data?.message ?? data?.error ?? err.message;
    if (status === 401 || status === 403) {
      return new AppError(
        "SMSGate authentication failed — check username and password",
        HttpStatus.BAD_GATEWAY
      );
    }
    if (!err.response) {
      return new AppError(
        `Cannot reach SMSGate (${remote}). Ensure your phone and PC are on the same network and SMSGate service is running.`,
        HttpStatus.BAD_GATEWAY
      );
    }
    return new AppError(
      `SMSGate ${operation} error: ${remote}`,
      status === 400 ? HttpStatus.BAD_REQUEST : HttpStatus.BAD_GATEWAY
    );
  }
  if (err instanceof AppError) return err;
  return new AppError(`SMSGate ${operation} failed`, HttpStatus.BAD_GATEWAY);
}

function extractMessageId(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  for (const key of ["id", "messageId"]) {
    const val = obj[key];
    if (typeof val === "string" && val.trim()) return val;
  }
  return null;
}

async function loadSchool(schoolId: string): Promise<SchoolWhatsAppRow> {
  const school = await getPrisma().school.findUnique({
    where: { id: schoolId },
    select: {
      id: true,
      name: true,
      whatsappSessionId: true,
      whatsappGatewayUrl: true,
      whatsappGatewayApiKey: true,
    },
  });
  if (!school) {
    throw new AppError(ApiMessages.SCHOOL_NOT_FOUND, HttpStatus.NOT_FOUND);
  }
  return school;
}

function resolveGateway(school: SchoolWhatsAppRow): WhatsAppGatewayConfig | null {
  const schoolUrl = school.whatsappGatewayUrl?.trim() ?? "";
  const schoolCreds = parseBasicCreds(school.whatsappGatewayApiKey ?? "");
  if (schoolUrl && schoolCreds) {
    return {
      url: schoolUrl.replace(/\/+$/, ""),
      username: schoolCreds.username,
      password: schoolCreds.password,
      source: "school",
    };
  }

  const envUrl = env.smsgateUrl.trim();
  const envUser = env.smsgateUsername.trim();
  const envPass = env.smsgatePassword;
  if (envUrl && envUser && envPass) {
    return {
      url: envUrl.replace(/\/+$/, ""),
      username: envUser,
      password: envPass,
      source: "env",
    };
  }

  return null;
}

async function requireGateway(schoolId: string): Promise<{
  school: SchoolWhatsAppRow;
  gateway: WhatsAppGatewayConfig;
  client: AxiosInstance;
}> {
  const school = await loadSchool(schoolId);
  const gateway = resolveGateway(school);
  if (!gateway) {
    throw new AppError(
      ApiMessages.WHATSAPP_NOT_CONFIGURED,
      HttpStatus.SERVICE_UNAVAILABLE,
      ["Configure SMSGate URL, username, and password in Messages → Connection."]
    );
  }
  return { school, gateway, client: createSmsGateClient(gateway) };
}

export class WhatsAppService {
  static getConfigView(school: SchoolWhatsAppRow): WhatsAppConfigView {
    const gateway = resolveGateway(school);
    const envDefaultsAvailable = Boolean(
      env.smsgateUrl.trim() && env.smsgateUsername.trim() && env.smsgatePassword
    );

    return {
      gatewayConfigured: Boolean(gateway),
      gatewaySource: gateway?.source ?? "none",
      gatewayUrl: gateway?.url ?? school.whatsappGatewayUrl?.trim() ?? env.smsgateUrl.trim(),
      hasApiKey: Boolean(gateway),
      apiKeyPreview: gateway ? maskUsername(gateway.username) : null,
      hasSession: Boolean(gateway),
      envDefaultsAvailable,
    };
  }

  static async getConfig(schoolId: string): Promise<WhatsAppConfigView> {
    const school = await loadSchool(schoolId);
    return WhatsAppService.getConfigView(school);
  }

  static async saveGatewayConfig(
    schoolId: string,
    input: {
      gatewayUrl?: string | null;
      gatewayApiKey?: string | null;
      clearSchoolGateway?: boolean;
    }
  ): Promise<WhatsAppConfigView> {
    const prisma = getPrisma();
    const school = await loadSchool(schoolId);

    if (input.clearSchoolGateway) {
      await prisma.school.update({
        where: { id: schoolId },
        data: {
          whatsappGatewayUrl: null,
          whatsappGatewayApiKey: null,
        },
      });
      return WhatsAppService.getConfig(schoolId);
    }

    const nextUrl =
      input.gatewayUrl === undefined
        ? school.whatsappGatewayUrl
        : normalizeBaseUrl(String(input.gatewayUrl ?? "")) || null;

    let nextKey = school.whatsappGatewayApiKey;
    if (input.gatewayApiKey !== undefined) {
      const raw = String(input.gatewayApiKey ?? "").trim();
      if (raw) {
        if (!parseBasicCreds(raw)) {
          throw new AppError(
            "SMSGate credentials must include both username and password",
            HttpStatus.BAD_REQUEST
          );
        }
        nextKey = raw;
      }
    }

    if ((nextUrl && !nextKey) || (!nextUrl && nextKey)) {
      throw new AppError(
        "SMSGate URL, username, and password are all required",
        HttpStatus.BAD_REQUEST
      );
    }

    await prisma.school.update({
      where: { id: schoolId },
      data: {
        whatsappGatewayUrl: nextUrl,
        whatsappGatewayApiKey: nextKey,
      },
    });

    return WhatsAppService.getConfig(schoolId);
  }

  static async isConfiguredForSchool(schoolId: string): Promise<boolean> {
    const school = await loadSchool(schoolId);
    return Boolean(resolveGateway(school));
  }

  static isConfigured(): boolean {
    return Boolean(
      env.smsgateUrl.trim() && env.smsgateUsername.trim() && env.smsgatePassword
    );
  }

  /** Send an SMS via SMSGate (Local Server or Cloud Server). */
  static async sendText(
    phone: string,
    text: string,
    schoolId: string
  ): Promise<GatewaySendResult> {
    const e164Phone = toE164Phone(phone);
    const message = String(text ?? "").trim();
    if (!message) {
      throw new AppError("Message text is required", HttpStatus.BAD_REQUEST);
    }

    const { gateway, client } = await requireGateway(schoolId);
    const { v1Base, rootOrigin } = normalizeSmsGateUrls(gateway.url);
    const payload = {
      textMessage: { text: message },
      phoneNumbers: [e164Phone],
    };

    try {
      const response = await client.post(`${v1Base}/messages`, payload);
      return {
        chatId: e164Phone,
        messageId: extractMessageId(response.data),
        raw: response.data,
      };
    } catch (err) {
      // Fallback for older local-server versions that expose /message at root
      if (isAxiosError(err) && err.response?.status === 404) {
        try {
          const fallback = await client.post(`${rootOrigin}/message`, payload);
          return {
            chatId: e164Phone,
            messageId: extractMessageId(fallback.data),
            raw: fallback.data,
          };
        } catch (fallbackErr) {
          throw wrapSmsGateError(fallbackErr, "sendMessage");
        }
      }
      throw wrapSmsGateError(err, "sendMessage");
    }
  }

  /** Verify SMSGate reachability and credentials. */
  static async getSessionStatus(schoolId: string): Promise<GatewaySessionInfo> {
    const { school, gateway, client } = await requireGateway(schoolId);
    const { v1Base, rootOrigin } = normalizeSmsGateUrls(gateway.url);

    try {
      await client.get(`${v1Base}/devices`, { timeout: 8_000 });
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 404) {
        try {
          await client.get(`${rootOrigin}/health`, { timeout: 8_000 });
        } catch (healthErr) {
          throw wrapSmsGateError(healthErr, "healthCheck");
        }
      } else {
        throw wrapSmsGateError(err, "statusCheck");
      }
    }

    return {
      id: school.id,
      name: "SMSGate",
      status: "ready",
      phone: gateway.url,
      pushName: `SMSGate (${gateway.username})`,
      connectedAt: null,
      lastActive: new Date().toISOString(),
      lastError: null,
      engineLoaded: true,
    };
  }

  static async getQRCode(_schoolId: string): Promise<GatewayQRResult> {
    throw new AppError(
      "QR code is not used with SMSGate. Configure URL, username, and password instead.",
      HttpStatus.BAD_REQUEST
    );
  }

  static async startSession(schoolId: string): Promise<GatewaySessionInfo> {
    return WhatsAppService.getSessionStatus(schoolId);
  }

  static async stopSession(schoolId: string): Promise<GatewaySessionInfo> {
    return {
      id: schoolId,
      name: "SMSGate",
      status: "stopped",
      phone: null,
      pushName: null,
      connectedAt: null,
      lastActive: null,
      lastError: null,
      engineLoaded: false,
    };
  }

  static async reconnectSession(schoolId: string): Promise<GatewaySessionInfo> {
    return WhatsAppService.getSessionStatus(schoolId);
  }

  static async logoutSession(schoolId: string): Promise<GatewaySessionInfo> {
    await getPrisma().school.update({
      where: { id: schoolId },
      data: {
        whatsappSessionId: null,
        whatsappGatewayUrl: null,
        whatsappGatewayApiKey: null,
      },
    });
    return {
      id: schoolId,
      name: "SMSGate",
      status: "disconnected",
      phone: null,
      pushName: null,
      connectedAt: null,
      lastActive: null,
      lastError: null,
      engineLoaded: false,
    };
  }

  static async resetSession(schoolId: string): Promise<WhatsAppConfigView> {
    await getPrisma().school.update({
      where: { id: schoolId },
      data: { whatsappSessionId: null },
    });
    return WhatsAppService.getConfig(schoolId);
  }

  static async requestPairingCode(
    _schoolId: string,
    _phoneNumber: string
  ): Promise<{ pairingCode: string }> {
    throw new AppError(
      "Pairing code is not used with SMSGate.",
      HttpStatus.BAD_REQUEST
    );
  }
}
