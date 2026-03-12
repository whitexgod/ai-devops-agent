import { ParsedIncidentReport } from "../utils/parseAgentResponse";
import { IncidentReport } from "../types/chat";

interface IncidentReportCardProps {
  report: ParsedIncidentReport | IncidentReport;
}

const isLogEvidence = (value: string) => {
  return (
    /log|exception|stack|trace|error|warn/i.test(value) ||
    value.includes("{") ||
    value.includes("}")
  );
};

export function IncidentReportCard({ report }: IncidentReportCardProps) {
  return (
    <div className="rounded-2xl border border-glow bg-bubbleAi p-5 shadow-glow">
      <div className="mb-4 flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-aiCyan/80">
        Incident Report
      </div>
      <div className="space-y-5">
        <section>
          <h3 className="text-sm font-semibold text-mist/70">Root Cause</h3>
          <p className="mt-2 text-xl font-semibold text-mist">
            {"rootCause" in report ? report.rootCause : report.root_cause}
          </p>
        </section>
        <section>
          <div className="h-px w-full bg-white/10" />
          <h3 className="text-sm font-semibold text-mist/70">Evidence</h3>
          <ul className="mt-2 space-y-2 text-sm text-mist/80">
            {(report.evidence ?? []).map((item, index) => (
              <li key={`evidence-${index}`} className="flex gap-2">
                <span className="text-aiCyan">•</span>
                {isLogEvidence(item) ? (
                  <pre className="w-full whitespace-pre-wrap rounded-lg bg-[#0F1626] p-3 text-xs text-mist shadow-glow">
                    {item}
                  </pre>
                ) : (
                  <span>{item}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <div className="h-px w-full bg-white/10" />
          <h3 className="text-sm font-semibold text-mist/70">Suggested Fix</h3>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-mist/80">
            {("suggestedFix" in report ? report.suggestedFix : report.suggested_fix).map(
              (item, index) => (
              <li key={`fix-${index}`}>{item}</li>
              )
            )}
          </ol>
        </section>
        {"reasoning" in report && report.reasoning ? (
          <section>
            <details className="rounded-xl border border-glow bg-white/5 p-3">
              <summary className="cursor-pointer text-xs uppercase tracking-[0.2em] text-mist/70">
                AI Analysis
              </summary>
              <p className="mt-3 text-sm text-mist/80 whitespace-pre-wrap">
                {report.reasoning}
              </p>
            </details>
          </section>
        ) : null}
      </div>
    </div>
  );
}
