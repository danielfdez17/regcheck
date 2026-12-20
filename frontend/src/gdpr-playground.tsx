import { useEffect, useMemo, useState } from "react";

import { AssessmentCard } from "./components/assessment-card";
import { ChecklistItem as ChecklistItemRow } from "./components/checklist-item";
import { LiveBackendInputSidebar } from "./components/live-backend-input-sidebar";
import { ResponseBlock } from "./components/gdpr-playground-parts";
import { formatDateTime } from "./i18n/format";
import { useAppTranslation } from "./i18n/hooks/use-app-translation";
import i18n from "./i18n";
import {
  createAssessment,
  exportAssessment,
  updateAssessment,
  type AssessmentHistoryResponse,
  type AssessmentSummary,
  type ChecklistItem,
  type ChecklistStatus,
  type EvidenceEntry,
  type GDPRAssessmentResponse,
  type GDPRRuleSelectorResponse,
  type RuleOption,
  updateAssessmentChecklistItem,
} from "./lib/regcheck-api";
import { toAbsoluteEvidenceUrl } from "./evidence-url";
import { buildAssessmentReportHtml } from "./lib/report-export";

type GdprPlaygroundProps = {
  initialSelector: GDPRRuleSelectorResponse;
  initialAssessment: GDPRAssessmentResponse | null;
  initialHistory: AssessmentHistoryResponse;
  isInputSidebarOpen: boolean;
  onAssessmentHistoryChange?: (history: AssessmentHistoryResponse) => void;
  onInputSidebarOpenChange: (isOpen: boolean) => void;
  onLiveDashboardChange?: (dashboard: LiveDashboardState) => void;
};

export type LiveDashboardState = {
  summary: AssessmentSummary;
  historyCount: number;
};

function formatTimestamp(timestamp: string): string {
  return formatDateTime(timestamp);
}

function getChecklistPriority(index: number): ChecklistItem["priority"] {
  if (index === 0) {
    return "high";
  }

  if (index === 1) {
    return "medium";
  }

  return "low";
}

function createChecklistItemPreview(
  rule: RuleOption,
  itemId: string,
  index: number,
): ChecklistItem {
  const priority = getChecklistPriority(index);
  const ruleLabelLower = rule.label.toLowerCase();

  return {
    id: itemId,
    title: i18n.t("checklist.preview.title", {
      ns: "playground",
      ruleLabel: rule.label,
      index: index + 1,
    }),
    description: rule.description,
    priority,
    status: "pending",
    rule_id: rule.id,
    concrete_action: i18n.t("checklist.preview.concreteAction", {
      ns: "playground",
      ruleLabel: ruleLabelLower,
    }),
    evidence_request: i18n.t("checklist.preview.evidenceRequest", {
      ns: "playground",
      ruleLabel: ruleLabelLower,
      index: index + 1,
    }),
    evidence_entries: [],
  };
}

function buildPrioritySummary(checklistItems: ChecklistItem[]) {
  return checklistItems.reduce(
    (summary, item) => ({
      total_items: summary.total_items + 1,
      done_items: summary.done_items + (item.status === "done" ? 1 : 0),
      high_priority_items:
        summary.high_priority_items + (item.priority === "high" ? 1 : 0),
      high_priority_done_items:
        summary.high_priority_done_items +
        (item.priority === "high" && item.status === "done" ? 1 : 0),
      medium_priority_items:
        summary.medium_priority_items + (item.priority === "medium" ? 1 : 0),
      low_priority_items:
        summary.low_priority_items + (item.priority === "low" ? 1 : 0),
    }),
    {
      total_items: 0,
      done_items: 0,
      high_priority_items: 0,
      high_priority_done_items: 0,
      medium_priority_items: 0,
      low_priority_items: 0,
    },
  );
}

function complianceScorePercent(doneItems: number, totalItems: number): number {
  return totalItems === 0 ? 0 : Math.round((doneItems / totalItems) * 100);
}

function normalizeEvidenceDraft(value: string): string {
  return value.trim();
}

function buildEvidenceEntryDraft(entry: EvidenceEntry): {
  notes: string;
  referenceUrl: string;
} {
  return {
    notes: entry.notes ?? "",
    referenceUrl: entry.reference_url ?? "",
  };
}

function downloadBlob(blob: Blob, filename: string) {
  const downloadUrl = globalThis.URL.createObjectURL(blob);
  const downloadLink = document.createElement("a");
  downloadLink.href = downloadUrl;
  downloadLink.download = filename;
  downloadLink.rel = "noopener noreferrer";
  document.body.append(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  globalThis.URL.revokeObjectURL(downloadUrl);
}

export default function GdprPlayground({
  initialSelector,
  initialAssessment,
  initialHistory,
  isInputSidebarOpen,
  onAssessmentHistoryChange,
  onInputSidebarOpenChange,
  onLiveDashboardChange,
}: Readonly<GdprPlaygroundProps>) {
  const { t } = useAppTranslation("playground");
  const { t: tCommon } = useAppTranslation("common");
  const { t: tErrors } = useAppTranslation("errors");
  const [selector] = useState(initialSelector);
  const [currentAssessment, setCurrentAssessment] =
    useState<GDPRAssessmentResponse | null>(initialAssessment);
  const [history, setHistory] = useState(initialHistory.items);

  const initialCompanyProfile = useMemo(
    () => currentAssessment?.request.company_profile,
    [currentAssessment?.request.company_profile],
  );

  const [companyType, setCompanyType] = useState(
    initialCompanyProfile?.company_type ??
      selector.profile_options.company_types[0] ??
      "other",
  );
  const [departmentTypes, setDepartmentTypes] = useState<string[]>(
    initialCompanyProfile?.department_types ?? [],
  );
  const [serviceDescription, setServiceDescription] = useState(
    initialCompanyProfile?.service_description ?? "",
  );
  const [requestedFrameworks, setRequestedFrameworks] = useState<string[]>(
    (initialCompanyProfile?.requested_frameworks ?? ["gdpr"]).filter(
      (framework) => framework !== "iso_27001",
    ),
  );
  const [usesCloud, setUsesCloud] = useState(
    initialCompanyProfile?.uses_cloud ?? false,
  );
  const [hasPhysicalBuildings, setHasPhysicalBuildings] = useState(
    initialCompanyProfile?.has_physical_buildings ?? false,
  );
  const [supportsRemoteWorkVpn, setSupportsRemoteWorkVpn] = useState(
    initialCompanyProfile?.supports_remote_work_vpn ?? false,
  );
  const [selectedRuleIds, setSelectedRuleIds] = useState<string[]>(
    currentAssessment?.selected_rules.map((rule) => rule.id) ??
      [selector.available_rules[0]?.id ?? ""].filter(Boolean),
  );
  const [developmentLifecycleNotes, setDevelopmentLifecycleNotes] = useState(
    initialCompanyProfile?.development_lifecycle_notes ?? "",
  );
  const [cloudProvider, setCloudProvider] = useState(
    initialCompanyProfile?.cloud_provider ?? "",
  );
  const [vpnMfaEnabled, setVpnMfaEnabled] = useState(
    initialCompanyProfile?.vpn_mfa_enabled ?? false,
  );
  const [physicalControlNotes, setPhysicalControlNotes] = useState(
    initialCompanyProfile?.physical_control_notes ?? "",
  );
  const [cyberMonitoringNotes, setCyberMonitoringNotes] = useState(
    initialCompanyProfile?.cyber_monitoring_notes ?? "",
  );
  const [itemEvidenceDrafts, setItemEvidenceDrafts] = useState<
    Record<string, { notes: string; referenceUrl: string }>
  >({});
  const [itemEvidenceEditIds, setItemEvidenceEditIds] = useState<
    Record<string, string | null>
  >({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const liveCompanyProfile = useMemo(
    () => {
      return {
        company_type: companyType,
        department_types: departmentTypes,
        service_description: serviceDescription.trim(),
        requested_frameworks: requestedFrameworks,
        uses_cloud: usesCloud,
        has_physical_buildings: hasPhysicalBuildings,
        supports_remote_work_vpn: supportsRemoteWorkVpn,
        development_lifecycle_notes: developmentLifecycleNotes.trim(),
        cloud_provider: cloudProvider.trim(),
        vpn_mfa_enabled: vpnMfaEnabled,
        physical_control_notes: physicalControlNotes.trim(),
        cyber_monitoring_notes: cyberMonitoringNotes.trim(),
      };
    },
    [
      companyType,
      departmentTypes,
      serviceDescription,
      requestedFrameworks,
      usesCloud,
      hasPhysicalBuildings,
      supportsRemoteWorkVpn,
      developmentLifecycleNotes,
      cloudProvider,
      vpnMfaEnabled,
      physicalControlNotes,
      cyberMonitoringNotes,
    ],
  );

  const liveAssessment = useMemo<GDPRAssessmentResponse>(() => {
    const selectedRules = selector.available_rules.filter((rule) =>
      selectedRuleIds.includes(rule.id),
    );
    const selectedRuleIdsSet = new Set(selectedRuleIds);
    const checklistItems = selectedRules.flatMap((rule) => {
      const sourceItems = currentAssessment?.checklist_items.filter(
        (item) => item.rule_id === rule.id,
      );

      if (sourceItems !== undefined && sourceItems.length > 0) {
        return sourceItems;
      }

      return rule.checklist_item_ids.map((itemId, index) =>
        createChecklistItemPreview(rule, itemId, index),
      );
    });
    const summary = buildPrioritySummary(checklistItems);
    const recommendedRuleIds =
      currentAssessment?.recommended_rule_ids ?? selectedRuleIds;

    return {
      assessment_id: currentAssessment?.assessment_id ?? "draft-preview",
      created_at: currentAssessment?.created_at ?? new Date().toISOString(),
      request: {
        selected_rule_ids: selectedRuleIds,
        company_profile: liveCompanyProfile,
      },
      domain_mode: currentAssessment?.domain_mode ?? selector.domain_mode,
      selected_rules: selectedRules,
      checklist_items: checklistItems,
      recommended_rule_ids: recommendedRuleIds,
      summary: {
        selected_rule_count: selectedRuleIdsSet.size,
        total_items: summary.total_items,
        done_items: summary.done_items,
        high_priority_items: summary.high_priority_items,
        high_priority_done_items: summary.high_priority_done_items,
        medium_priority_items: summary.medium_priority_items,
        low_priority_items: summary.low_priority_items,
        recommended_rule_count: recommendedRuleIds.length,
        compliance_score_percent: complianceScorePercent(
          summary.done_items,
          summary.total_items,
        ),
      },
    };
  }, [
    currentAssessment,
    liveCompanyProfile,
    selector.available_rules,
    selector.domain_mode,
    selectedRuleIds,
  ]);

  const liveDashboard = useMemo<LiveDashboardState>(
    () => ({
      summary: liveAssessment.summary,
      historyCount: history.length,
    }),
    [history.length, liveAssessment.summary],
  );

  useEffect(() => {
    onLiveDashboardChange?.(liveDashboard);
  }, [liveDashboard, onLiveDashboardChange]);

  useEffect(() => {
    onAssessmentHistoryChange?.({ items: history });
  }, [history, onAssessmentHistoryChange]);

  function syncAssessmentHistory(nextAssessment: GDPRAssessmentResponse) {
    setHistory((currentHistory) => {
      return [
        {
          assessment_id: nextAssessment.assessment_id,
          created_at: nextAssessment.created_at,
          company_type:
            nextAssessment.request.company_profile?.company_type ?? "other",
          service_description:
            nextAssessment.request.company_profile?.service_description ?? "",
          selected_rule_labels: nextAssessment.selected_rules.map(
            (rule) => rule.label,
          ),
          selected_rule_count: nextAssessment.summary.selected_rule_count,
          total_items: nextAssessment.summary.total_items,
          done_items: nextAssessment.summary.done_items,
          high_priority_items: nextAssessment.summary.high_priority_items,
          high_priority_done_items:
            nextAssessment.summary.high_priority_done_items,
          medium_priority_items: nextAssessment.summary.medium_priority_items,
          low_priority_items: nextAssessment.summary.low_priority_items,
        },
        ...currentHistory.filter(
          (assessment) =>
            assessment.assessment_id !== nextAssessment.assessment_id,
        ),
      ];
    });
  }

  async function handleGenerateChecklist() {
    setIsSubmitting(true);

    try {
      setErrorMessage(null);
      setStatusMessage(null);
      const saveInput = {
        selectedRuleIds,
        companyProfile: liveCompanyProfile,
      };
      const nextAssessment =
        liveAssessment.assessment_id === "draft-preview"
          ? await createAssessment(saveInput)
          : await updateAssessment(liveAssessment.assessment_id, saveInput);
      setCurrentAssessment(nextAssessment);
      setSelectedRuleIds(nextAssessment.selected_rules.map((rule) => rule.id));
      syncAssessmentHistory(nextAssessment);
      const generatedAt = formatTimestamp(nextAssessment.created_at);
      setStatusMessage(
        tErrors("assessment.savedAt", {
          generatedAt,
          count: nextAssessment.checklist_items.length,
        }),
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : tErrors("assessment.unexpectedGenerate");
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSaveChecklistItem(
    item: ChecklistItem,
    nextStatus: ChecklistStatus,
  ) {
    if (liveAssessment.assessment_id === "draft-preview") {
      setErrorMessage(tErrors("assessment.saveBeforeEdit"));
      return;
    }

    try {
      setErrorMessage(null);
      const nextAssessment = await updateAssessmentChecklistItem({
        assessmentId: liveAssessment.assessment_id,
        checklistItemId: item.id,
        status: nextStatus,
        evidenceEntries: item.evidence_entries,
      });
      setCurrentAssessment(nextAssessment);
      syncAssessmentHistory(nextAssessment);
      setStatusMessage(tErrors("assessment.updatedItem", { title: item.title }));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : tErrors("assessment.unexpectedUpdate");
      setErrorMessage(message);
    }
  }

  function updateEvidenceDraft(
    itemId: string,
    nextDraft: { notes: string; referenceUrl: string },
  ) {
    setItemEvidenceDrafts((currentDrafts) => ({
      ...currentDrafts,
      [itemId]: nextDraft,
    }));
  }

  async function handleSaveEvidenceEntry(item: ChecklistItem) {
    if (liveAssessment.assessment_id === "draft-preview") {
      setErrorMessage(tErrors("assessment.saveBeforeEdit"));
      return;
    }

    const draft = itemEvidenceDrafts[item.id] ?? { notes: "", referenceUrl: "" };
    const notes = normalizeEvidenceDraft(draft.notes);
    const referenceUrl = toAbsoluteEvidenceUrl(draft.referenceUrl);
    if (!notes && !referenceUrl) {
      setErrorMessage(tErrors("assessment.addEvidenceBeforeSave"));
      return;
    }

    const currentEditId = itemEvidenceEditIds[item.id];
    const nextEntry: EvidenceEntry = {
      id: currentEditId ?? `${item.id}-evidence-${Date.now()}`,
      label: t("checklist.operatorEvidenceNote"),
      notes: notes || null,
      reference_url: referenceUrl || null,
      created_at: new Date().toISOString(),
    };

    const nextEvidenceEntries =
      currentEditId === undefined || currentEditId === null
        ? [...item.evidence_entries, nextEntry]
        : item.evidence_entries.map((entry) =>
            entry.id === currentEditId ? nextEntry : entry,
          );

    try {
      setErrorMessage(null);
      const nextAssessment = await updateAssessmentChecklistItem({
        assessmentId: liveAssessment.assessment_id,
        checklistItemId: item.id,
        status: item.status,
        evidenceEntries: nextEvidenceEntries,
      });
      setCurrentAssessment(nextAssessment);
      syncAssessmentHistory(nextAssessment);
      updateEvidenceDraft(item.id, { notes: "", referenceUrl: "" });
      setItemEvidenceEditIds((current) => ({ ...current, [item.id]: null }));
      setStatusMessage(
        currentEditId
          ? tErrors("assessment.evidenceUpdated")
          : tErrors("assessment.evidenceSaved"),
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : tErrors("assessment.unexpectedEvidenceSave");
      setErrorMessage(message);
    }
  }

  async function handleDeleteEvidenceEntry(item: ChecklistItem, entryId: string) {
    if (liveAssessment.assessment_id === "draft-preview") {
      setErrorMessage(tErrors("assessment.saveBeforeEdit"));
      return;
    }

    const nextEvidenceEntries = item.evidence_entries.filter(
      (entry) => entry.id !== entryId,
    );

    try {
      setErrorMessage(null);
      const nextAssessment = await updateAssessmentChecklistItem({
        assessmentId: liveAssessment.assessment_id,
        checklistItemId: item.id,
        status: item.status,
        evidenceEntries: nextEvidenceEntries,
      });
      setCurrentAssessment(nextAssessment);
      syncAssessmentHistory(nextAssessment);
      setItemEvidenceEditIds((current) => ({ ...current, [item.id]: null }));
      updateEvidenceDraft(item.id, { notes: "", referenceUrl: "" });
      setStatusMessage(tErrors("assessment.evidenceDeleted"));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : tErrors("assessment.unexpectedEvidenceDelete");
      setErrorMessage(message);
    }
  }

  function startEditingEvidenceEntry(itemId: string, entry: EvidenceEntry) {
    setItemEvidenceEditIds((current) => ({
      ...current,
      [itemId]: entry.id,
    }));
    updateEvidenceDraft(itemId, buildEvidenceEntryDraft(entry));
  }

  function cancelEditingEvidenceEntry(itemId: string) {
    setItemEvidenceEditIds((current) => ({
      ...current,
      [itemId]: null,
    }));
    updateEvidenceDraft(itemId, { notes: "", referenceUrl: "" });
  }

  function handleExportReport() {
    const reportHtml = buildAssessmentReportHtml({
      selector,
      assessment: liveAssessment,
      history,
    });
    downloadBlob(
      new Blob([reportHtml], { type: "text/html;charset=utf-8" }),
      `regcheck-report-${liveAssessment.assessment_id}.html`,
    );
    setStatusMessage(tErrors("report.exported"));
    setErrorMessage(null);
  }

  async function handleExportAssessment(format: "csv" | "markdown" | "pdf") {
    if (liveAssessment.assessment_id === "draft-preview") {
      setErrorMessage(tErrors("assessment.saveBeforeExport"));
      return;
    }

    try {
      setErrorMessage(null);
      const blob = await exportAssessment(liveAssessment.assessment_id, format);
      const extension = format === "markdown" ? "md" : format;
      downloadBlob(
        blob,
        `regcheck-assessment-${liveAssessment.assessment_id}.${extension}`,
      );
      setStatusMessage(
        format === "csv"
          ? tErrors("report.exportedCsv")
          : format === "pdf"
            ? tErrors("report.exportedPdf")
            : tErrors("report.exportedMarkdown"),
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : tErrors("report.unexpectedExport");
      setErrorMessage(message);
    }
  }

  function toggleRule(ruleId: string) {
    setSelectedRuleIds((currentRuleIds) =>
      currentRuleIds.includes(ruleId)
        ? currentRuleIds.filter((currentRuleId) => currentRuleId !== ruleId)
        : [...currentRuleIds, ruleId],
    );
  }

  function toggleDepartment(departmentType: string) {
    setDepartmentTypes((currentDepartments) =>
      currentDepartments.includes(departmentType)
        ? currentDepartments.filter(
            (currentDepartment) => currentDepartment !== departmentType,
          )
        : [...currentDepartments, departmentType],
    );
  }

  function toggleFramework(framework: string) {
    setRequestedFrameworks((currentFrameworks) =>
      currentFrameworks.includes(framework)
        ? currentFrameworks.filter(
            (currentFramework) => currentFramework !== framework,
          )
        : [...currentFrameworks, framework],
    );
  }

  const isSavedAssessment = liveAssessment.assessment_id !== "draft-preview";

  return (
    <section className="playground-layout">
      <button
        aria-label={t("sidebar.openAria")}
        className="secondary-button profile-drawer-toggle"
        onClick={() => {
          onInputSidebarOpenChange(true);
        }}
        type="button"
      >
        {t("sidebar.openLabel")}
      </button>
      {isInputSidebarOpen ? (
        <button
          aria-label={tCommon("actions.close")}
          className="drawer-backdrop"
          data-open="true"
          onClick={() => {
            onInputSidebarOpenChange(false);
          }}
          type="button"
        />
      ) : null}
      <div className="assessment-workspace">
      <LiveBackendInputSidebar
        cloudProvider={cloudProvider}
        companyType={companyType}
        cyberMonitoringNotes={cyberMonitoringNotes}
        departmentTypes={departmentTypes}
        developmentLifecycleNotes={developmentLifecycleNotes}
        errorMessage={errorMessage}
        hasPhysicalBuildings={hasPhysicalBuildings}
        isOpen={isInputSidebarOpen}
        isSubmitting={isSubmitting}
        onCloudProviderChange={setCloudProvider}
        onClose={() => {
          onInputSidebarOpenChange(false);
        }}
        onCompanyTypeChange={setCompanyType}
        onCyberMonitoringNotesChange={setCyberMonitoringNotes}
        onDevelopmentLifecycleNotesChange={setDevelopmentLifecycleNotes}
        onGenerateAssessment={() => {
          void handleGenerateChecklist();
        }}
        onPhysicalControlNotesChange={setPhysicalControlNotes}
        onServiceDescriptionChange={setServiceDescription}
        onToggleDepartment={toggleDepartment}
        onToggleFramework={toggleFramework}
        onToggleHasPhysicalBuildings={() => {
          setHasPhysicalBuildings((currentValue: boolean) => !currentValue);
        }}
        onToggleRule={toggleRule}
        onToggleSupportsRemoteWorkVpn={() => {
          setSupportsRemoteWorkVpn((currentValue: boolean) => !currentValue);
        }}
        onToggleUsesCloud={() => {
          setUsesCloud((currentValue: boolean) => !currentValue);
        }}
        onToggleVpnMfaEnabled={() => {
          setVpnMfaEnabled((currentValue) => !currentValue);
        }}
        physicalControlNotes={physicalControlNotes}
        requestedFrameworks={requestedFrameworks}
        selectedRuleIds={selectedRuleIds}
        selector={selector}
        serviceDescription={serviceDescription}
        statusMessage={statusMessage}
        supportsRemoteWorkVpn={supportsRemoteWorkVpn}
        usesCloud={usesCloud}
        vpnMfaEnabled={vpnMfaEnabled}
      />

      <div className="playground-main">
        <article className="panel">
          <p className="panel-kicker">{t("output.kicker")}</p>
          {liveAssessment.checklist_items.length === 0 ? (
            <p className="status-note">{t("output.empty")}</p>
          ) : (
            <>
              <h2>{liveAssessment.domain_mode.label}</h2>
              <p className="panel-copy">{liveAssessment.domain_mode.description}</p>

              <ResponseBlock title={t("output.recommendedRules")}>
                {liveAssessment.recommended_rule_ids.map((ruleId) => (
                  <li key={ruleId}>
                    {selector.available_rules.find((rule) => rule.id === ruleId)?.label}
                  </li>
                ))}
              </ResponseBlock>

              {liveAssessment.selected_rules.map((rule) => {
                const ruleItems = liveAssessment.checklist_items.filter(
                  (item) => item.rule_id === rule.id,
                );

                return (
                  <section className="checklist-group" key={rule.id}>
                    <h3>{rule.label}</h3>
                    <ul className="checklist-mini">
                      {ruleItems.map((item) => {
                        const currentDraft = itemEvidenceDrafts[item.id] ?? {
                          notes: "",
                          referenceUrl: "",
                        };
                        const hasUnsavedEvidenceDraft =
                          normalizeEvidenceDraft(currentDraft.notes).length > 0 ||
                          normalizeEvidenceDraft(currentDraft.referenceUrl).length > 0;
                        const isEditingExistingEvidence =
                          itemEvidenceEditIds[item.id] !== undefined &&
                          itemEvidenceEditIds[item.id] !== null;

                        return (
                          <ChecklistItemRow
                            evidenceDraft={currentDraft}
                            hasUnsavedEvidenceDraft={hasUnsavedEvidenceDraft}
                            isEditingExistingEvidence={isEditingExistingEvidence}
                            item={item}
                            key={item.id}
                            onCancelEdit={() => {
                              cancelEditingEvidenceEntry(item.id);
                            }}
                            onDeleteEvidenceEntry={(entryId) => {
                              void handleDeleteEvidenceEntry(item, entryId);
                            }}
                            onEditEvidenceEntry={(entry) => {
                              startEditingEvidenceEntry(item.id, entry);
                            }}
                            onEvidenceNotesChange={(notes) => {
                              updateEvidenceDraft(item.id, {
                                notes,
                                referenceUrl: currentDraft.referenceUrl,
                              });
                            }}
                            onEvidenceUrlChange={(referenceUrl) => {
                              updateEvidenceDraft(item.id, {
                                notes: currentDraft.notes,
                                referenceUrl,
                              });
                            }}
                            onSaveEvidence={() => {
                              void handleSaveEvidenceEntry(item);
                            }}
                            onStatusChange={(nextStatus) => {
                              void handleSaveChecklistItem(item, nextStatus);
                            }}
                          />
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </>
          )}

          {isSavedAssessment ? (
            <div className="export-bar">
              <button
                className="secondary-button"
                onClick={handleExportReport}
                type="button"
              >
                {t("sidebar.exportReport")}
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  void handleExportAssessment("csv");
                }}
                type="button"
              >
                {t("sidebar.exportCsv")}
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  void handleExportAssessment("markdown");
                }}
                type="button"
              >
                {t("sidebar.exportMarkdown")}
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  void handleExportAssessment("pdf");
                }}
                type="button"
              >
                {t("sidebar.exportPdf")}
              </button>
              <p className="status-hint">{t("sidebar.exportHint")}</p>
            </div>
          ) : null}

          <ResponseBlock title={t("output.history")}>
            {history.map((item) => (
              <AssessmentCard item={item} key={item.assessment_id} />
            ))}
          </ResponseBlock>
        </article>
      </div>
      </div>
    </section>
  );
}
