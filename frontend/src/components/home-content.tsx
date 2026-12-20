import type { ReactNode } from "react";

import { formatDateTime } from "../i18n/format";
import type {
  AssessmentHistoryItem,
  AssessmentSummary,
} from "../lib/regcheck-api";
import { formatChecklistItemsMetricValue } from "../lib/assessment-metrics";
import { useAppTranslation } from "../i18n/hooks/use-app-translation";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  lead?: string;
  errorMessage?: string | null;
  actions?: ReactNode;
};

type DashboardMetricsProps = {
  summary: AssessmentSummary;
  historyCount: number;
};

type LoadingOverviewProps = {
  message: string;
};

type SelectorUnavailableProps = {
  message: string;
};

type AssessmentDashboardProps = {
  assessments: AssessmentHistoryItem[];
  isLoadingAssessment: boolean;
  onCreateAssessment: () => void;
  onOpenAssessment: (assessmentId: string) => void;
};

function assessmentScore(item: AssessmentHistoryItem): number {
  return item.total_items === 0
    ? 0
    : Math.round((item.done_items / item.total_items) * 100);
}

function assessmentStatusClass(item: AssessmentHistoryItem): string {
  if (item.total_items > 0 && item.done_items === item.total_items) {
    return "status-badge status-badge-done";
  }
  if (item.done_items > 0) {
    return "status-badge status-badge-in-progress";
  }
  return "status-badge status-badge-pending";
}

export function PageHeader({
  eyebrow,
  title,
  lead,
  errorMessage,
  actions,
}: Readonly<PageHeaderProps>) {
  return (
    <header className="page-header">
      <div className="page-header-copy">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {lead ? <p className="page-header-lead">{lead}</p> : null}
        {errorMessage ? <p className="status-note">{errorMessage}</p> : null}
      </div>
      {actions ? <div className="page-header-actions">{actions}</div> : null}
    </header>
  );
}

export function LoadingOverview({ message }: Readonly<LoadingOverviewProps>) {
  const { t } = useAppTranslation("home");

  return (
    <>
      <PageHeader title={t("dashboard.title")} lead={message} />
      <section className="panel">
        <p className="panel-kicker">{t("loading.backendStatus")}</p>
        <h2>{t("loading.connecting")}</h2>
        <p>{t("loading.fetching")}</p>
      </section>
    </>
  );
}

export function DashboardMetrics({
  summary,
  historyCount,
}: Readonly<DashboardMetricsProps>) {
  const { t } = useAppTranslation("home");
  const openHighPriority = Math.max(
    0,
    summary.high_priority_items - summary.high_priority_done_items,
  );

  return (
    <section className="metric-grid" aria-label={t("metrics.ariaLabel")}>
      <article className="metric-card metric-card-strong">
        <p className="metric-label">{t("metrics.score.label")}</p>
        <strong>{summary.compliance_score_percent}%</strong>
        <span>{t("metrics.score.description")}</span>
      </article>
      <article className="metric-card">
        <p className="metric-label">{t("metrics.openHighPriority.label")}</p>
        <strong>{openHighPriority}</strong>
        <span>{t("metrics.openHighPriority.description")}</span>
      </article>
      <article className="metric-card">
        <p className="metric-label">{t("metrics.checklistItems.label")}</p>
        <strong>{formatChecklistItemsMetricValue(summary)}</strong>
        <span>
          {t("metrics.checklistItems.description", {
            done: summary.done_items,
            total: summary.total_items,
          })}
        </span>
      </article>
      <article className="metric-card">
        <p className="metric-label">{t("metrics.history.label")}</p>
        <strong>{historyCount}</strong>
        <span>{t("metrics.history.description")}</span>
      </article>
    </section>
  );
}

export function AssessmentDashboard({
  assessments,
  isLoadingAssessment,
  onCreateAssessment,
  onOpenAssessment,
}: Readonly<AssessmentDashboardProps>) {
  const { t } = useAppTranslation("home");

  return (
    <section className="dashboard-layout" aria-label={t("dashboard.ariaLabel")}>
      <article className="panel dashboard-history-card">
        <div className="dashboard-section-header">
          <div>
            <p className="panel-kicker">{t("dashboard.history.kicker")}</p>
            <h2>{t("dashboard.history.title")}</h2>
          </div>
          <span className="status-badge status-badge-pending">
            {t("dashboard.history.count", { count: assessments.length })}
          </span>
        </div>

        {assessments.length === 0 ? (
          <div className="empty-state">
            <p>{t("dashboard.history.empty")}</p>
            <button
              className="primary-button"
              onClick={onCreateAssessment}
              type="button"
            >
              {t("dashboard.actions.newAssessment")}
            </button>
          </div>
        ) : (
          <div className="assessment-table-wrap">
            <table className="assessment-table">
              <thead>
                <tr>
                  <th>{t("dashboard.history.columns.assessment")}</th>
                  <th>{t("dashboard.history.columns.status")}</th>
                  <th>{t("dashboard.history.columns.score")}</th>
                  <th>{t("dashboard.history.columns.date")}</th>
                  <th>{t("dashboard.history.columns.action")}</th>
                </tr>
              </thead>
              <tbody>
                {assessments.map((assessment) => (
                  <tr key={assessment.assessment_id}>
                    <td>
                      <strong>{assessment.company_type}</strong>
                      <p>
                        {assessment.service_description ||
                          t("dashboard.history.noServiceDescription")}
                      </p>
                    </td>
                    <td>
                      <span className={assessmentStatusClass(assessment)}>
                        {t("dashboard.history.summary", {
                          done: assessment.done_items,
                          total: assessment.total_items,
                          rules: assessment.selected_rule_count,
                        })}
                      </span>
                    </td>
                    <td className="assessment-score">{assessmentScore(assessment)}%</td>
                    <td>{formatDateTime(assessment.created_at)}</td>
                    <td>
                      <button
                        className="secondary-button assessment-open"
                        disabled={isLoadingAssessment}
                        onClick={() => {
                          onOpenAssessment(assessment.assessment_id);
                        }}
                        type="button"
                      >
                        {t("dashboard.history.openAssessment")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}

export function SelectorUnavailable({
  message,
}: Readonly<SelectorUnavailableProps>) {
  const { t } = useAppTranslation("home");

  return (
    <section className="panel">
      <p className="panel-kicker">{t("selectorUnavailable.kicker")}</p>
      <h2>{t("selectorUnavailable.title")}</h2>
      <p>{message}</p>
    </section>
  );
}
