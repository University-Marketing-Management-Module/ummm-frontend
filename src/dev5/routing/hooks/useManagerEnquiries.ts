"use client";
import { useCallback, useState } from "react";
import { exportEnquiriesCsv, listManagerEnquiries } from "../api";
import { explainError, type FriendlyError } from "../components/Ui";
import { EMPTY_ENQUIRY_FILTERS } from "../constants";
import type { EnquiryFilters } from "../types";
import { useProtectedData } from "./useProtectedData";

/** State for the manager list: filters, page, loading and CSV export. */
export function useManagerEnquiries() {
  // Filters and page live together, so one change makes exactly one request
  const [query, setQuery] = useState({ filters: EMPTY_ENQUIRY_FILTERS as EnquiryFilters, page: 0 });
  const loader = useCallback(() => listManagerEnquiries(query.filters, query.page), [query]);
  const list = useProtectedData(loader); // handles loading, errors and sign-in
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<FriendlyError | null>(null);

  // A new search always starts from the first page
  const search = (filters: EnquiryFilters) => { setExportError(null); setQuery({ filters, page: 0 }); };
  const goTo = (page: number) => setQuery((q) => ({ ...q, page }));

  // Exports the searched filters, not half-typed ones
  async function exportCsv() {
    setExporting(true);
    setExportError(null);
    try {
      const url = URL.createObjectURL(await exportEnquiriesCsv(query.filters));
      // A temporary link tells the browser to save the file
      const link = document.createElement("a");
      link.href = url;
      link.download = "enquiries.csv";
      link.click();
      URL.revokeObjectURL(url); // free the memory
    } catch (e) {
      setExportError(explainError(e));
    } finally {
      setExporting(false);
    }
  }

  return { ...list, page: query.page, search, goTo, exportCsv, exporting, exportError };
}