import { NextResponse } from "next/server";
import { bankIssues, bankSummary } from "@/lib/question-bank";

export function GET() {
  const issues = bankIssues();
  return NextResponse.json({
    ok: issues.length === 0,
    summary: bankSummary(),
    issues: issues.slice(0, 25),
    issueCount: issues.length,
  });
}
