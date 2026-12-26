"use client";
import { useEffect, useState } from "react";
import { authApi } from "../session";
import type { ManagerEnquiry, ManagerEnquiryPage } from "../types";

const OPTION_LIMIT = 100; // the most the backend returns in one page

/** Recent enquiries, used for pick lists. If loading fails, typing still works. */
export function useEnquiryOptions() {
  const [options, setOptions] = useState<ManagerEnquiry[]>([]);
  useEffect(() => {
    authApi<ManagerEnquiryPage>(`/manager/enquiries?size=${OPTION_LIMIT}`)
      .then((page) => setOptions(page.content))
      .catch(() => setOptions([]));
  }, []);
  return options;
}

/** A name when we know it, otherwise a shortened reference number. */
export function enquiryLabel(refNo: string, options: ManagerEnquiry[]) {
  const found = options.find((o) => o.refNo === refNo);
  const short = refNo.length > 14 ? `ENQ …${refNo.slice(-8)}` : refNo;
  return found ? `${found.firstName} ${found.lastName ?? ""} (${short})` : short;
}
