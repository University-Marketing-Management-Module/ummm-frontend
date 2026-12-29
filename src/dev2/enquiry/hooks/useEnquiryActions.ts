"use client";

import { useCallback, useState } from "react";
import type { ApiError } from "@/shared/types/api";
import {
  checkDuplicateEnquiry,
  checkEnquiryStatus,
  startApplicationFromEnquiry,
  submitEnquiry,
  submitStaffEnquiry,
} from "../api";
import type {
  DuplicateCheckResponse,
  EnquiryCreateRequest,
  EnquiryCreateResponse,
  EnquiryStatusResponse,
  FieldErrors,
  StaffEnquiryCreateRequest,
  StartApplicationResponse,
} from "../types";
import { normalizePhone } from "../utils";

// Encapsulates duplicate checking, public enquiry submission, status lookup, and application start.
export function useEnquiryActions() {
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [duplicateResult, setDuplicateResult] = useState<DuplicateCheckResponse | null>(null);
  const [duplicateError, setDuplicateError] = useState<unknown>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<unknown>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<FieldErrors>({});

  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusResult, setStatusResult] = useState<EnquiryStatusResponse | null>(null);
  const [statusError, setStatusError] = useState<unknown>(null);

  const [startingApp, setStartingApp] = useState(false);
  const [startAppError, setStartAppError] = useState<unknown>(null);

  const runDuplicateCheck = useCallback(async (email: string, phone: string, otpToken?: string) => {
    setCheckingDuplicate(true);
    setDuplicateError(null);
    try {
      const res = await checkDuplicateEnquiry({
        email: email.trim(),
        phone: normalizePhone(phone),
        otpToken: otpToken?.trim() || undefined,
      });
      setDuplicateResult(res);
      return res;
    } catch (err: unknown) {
      setDuplicateError(err);
      return null;
    } finally {
      setCheckingDuplicate(false);
    }
  }, []);

  const clearDuplicate = useCallback(() => {
    setDuplicateResult(null);
    setDuplicateError(null);
  }, []);

  const runSubmitEnquiry = useCallback(
    async (payload: EnquiryCreateRequest): Promise<EnquiryCreateResponse | null> => {
      setSubmitting(true);
      setSubmitError(null);
      setServerFieldErrors({});
      try {
        return await submitEnquiry(payload);
      } catch (err: unknown) {
        setSubmitError(err);
        const apiErr = err as Partial<ApiError>;
        if (apiErr?.fields) {
          setServerFieldErrors(apiErr.fields);
        }
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [],
  );

  const runSubmitStaffEnquiry = useCallback(
    async (payload: StaffEnquiryCreateRequest): Promise<EnquiryCreateResponse | null> => {
      setSubmitting(true);
      setSubmitError(null);
      setServerFieldErrors({});
      try {
        return await submitStaffEnquiry(payload);
      } catch (err: unknown) {
        setSubmitError(err);
        const apiErr = err as Partial<ApiError>;
        if (apiErr?.fields) {
          setServerFieldErrors(apiErr.fields);
        }
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [],
  );

  const runStatusCheck = useCallback(async (refNo: string, otpToken: string) => {
    setCheckingStatus(true);
    setStatusError(null);
    try {
      const res = await checkEnquiryStatus({ refNo: refNo.trim(), otpToken });
      setStatusResult(res);
      return res;
    } catch (err: unknown) {
      setStatusError(err);
      setStatusResult(null);
      return null;
    } finally {
      setCheckingStatus(false);
    }
  }, []);

  const runStartApplication = useCallback(
    async (refNo: string, otpToken: string): Promise<StartApplicationResponse | null> => {
      setStartingApp(true);
      setStartAppError(null);
      try {
        return await startApplicationFromEnquiry(refNo.trim(), otpToken);
      } catch (err: unknown) {
        setStartAppError(err);
        return null;
      } finally {
        setStartingApp(false);
      }
    },
    [],
  );

  return {
    checkingDuplicate,
    duplicateResult,
    duplicateError,
    runDuplicateCheck,
    clearDuplicate,
    submitting,
    submitError,
    serverFieldErrors,
    runSubmitEnquiry,
    runSubmitStaffEnquiry,
    checkingStatus,
    statusResult,
    statusError,
    runStatusCheck,
    startingApp,
    startAppError,
    runStartApplication,
  };
}
