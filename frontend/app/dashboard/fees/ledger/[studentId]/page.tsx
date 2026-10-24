"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function StudentLedgerRedirect() {
  const params = useParams<{ studentId: string }>();
  const router = useRouter();
  const studentId = params.studentId;

  useEffect(() => {
    if (studentId) {
      router.replace(`/dashboard/fees/ledger?studentId=${studentId}`);
    }
  }, [router, studentId]);

  return null;
}
