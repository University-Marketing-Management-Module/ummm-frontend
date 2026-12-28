"use client";

import { useCallback, useState } from "react";
import { sendOtp, verifyOtp } from "../api";
import type { OtpChannel } from "../types";
import { normalizePhone, validateOtpCode } from "../utils";

function formatOtpTarget(channel: OtpChannel, rawTarget: string): string {
  return channel === "SMS" ? normalizePhone(rawTarget) : rawTarget.trim();
}

// Manages sending and verifying a one-time code for EMAIL or SMS (FR-ENQ-04, FR-ENQ-09, FR-PORT-04).
export function useOtpChannel(channel: OtpChannel, purpose: string) {
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [verifiedTarget, setVerifiedTarget] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const reset = useCallback(() => {
    setCode("");
    setSentTo("");
    setVerifiedTarget("");
    setOtpToken("");
    setError(null);
  }, []);

  const requestCode = useCallback(
    async (rawTarget: string) => {
      const target = formatOtpTarget(channel, rawTarget);
      if (!target) {
        setError(channel === "EMAIL" ? "Enter your email address first." : "Enter your phone number first.");
        return false;
      }
      setSending(true);
      setError(null);
      try {
        await sendOtp({ channel, target, purpose });
        setSentTo(target);
        setVerifiedTarget("");
        setOtpToken("");
        return true;
      } catch (err: unknown) {
        setError(err);
        return false;
      } finally {
        setSending(false);
      }
    },
    [channel, purpose],
  );

  const confirmCode = useCallback(
    async (rawTarget: string) => {
      const target = formatOtpTarget(channel, rawTarget);
      const validationMessage = validateOtpCode(code);
      if (validationMessage) {
        setError(validationMessage);
        return null;
      }
      setVerifying(true);
      setError(null);
      try {
        const res = await verifyOtp({ channel, target, purpose, code: code.trim() });
        setOtpToken(res.otpToken);
        setVerifiedTarget(target);
        return res.otpToken;
      } catch (err: unknown) {
        setError(err);
        return null;
      } finally {
        setVerifying(false);
      }
    },
    [channel, code, purpose],
  );

  const isVerifiedFor = useCallback(
    (rawTarget: string) => Boolean(otpToken) && verifiedTarget === formatOtpTarget(channel, rawTarget),
    [channel, otpToken, verifiedTarget],
  );

  return {
    code,
    setCode,
    sentTo,
    otpToken,
    sending,
    verifying,
    error,
    requestCode,
    confirmCode,
    isVerifiedFor,
    reset,
  };
}
