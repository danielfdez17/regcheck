import { useEffect, useState, type ReactNode } from "react";

import { useAuth } from "./auth/use-auth";
import AppShell, { AppFooter, AppNavbar } from "./components/app-shell";
import AuthPage from "./components/auth-page";
import {
  AssessmentDashboard,
  DashboardMetrics,
  LoadingOverview,
  PageHeader,
  SelectorUnavailable,
} from "./components/home-content";
import GdprPlayground, { type LiveDashboardState } from "./gdpr-playground";
import { type HomePageData, useHomePageData } from "./hooks/use-home-page-data";
import { useAppTranslation } from "./i18n/hooks/use-app-translation";
import {
  getAssessment,
  type AuthUser,
  type AssessmentHistoryItem,
  type AssessmentHistoryResponse,
  type AssessmentSummary,
  type GDPRAssessmentResponse,
} from "./lib/regcheck-api";

type AuthenticatedView = "dashboard" | "editor";
type NavItem = {
  label: string;
  href: string;
  current?: boolean;
  onSelect?: () => void;
};

type AuthenticatedShellProps = {
  children: ReactNode;
  navItems: NavItem[];
  onLogout: () => void;
  user: AuthUser | null;
};

type AuthenticatedContentProps = {
  activeAssessment: GDPRAssessmentResponse | null;
  activeView: AuthenticatedView;
  assessmentHistory: AssessmentHistoryResponse;
  assessmentLoadError: string | null;
  dashboardMetrics: LiveDashboardState | null;
  isInputSidebarOpen: boolean;
  isLoadingAssessment: boolean;
  onAssessmentHistoryChange: (history: AssessmentHistoryResponse) => void;
  onCreateAssessment: () => void;
  onInputSidebarOpenChange: (isOpen: boolean) => void;
  onLiveDashboardChange: (dashboard: LiveDashboardState) => void;
  onOpenAssessment: (assessmentId: string) => void;
  onOpenLatestAssessment: () => void;
  onReturnToDashboard: () => void;
  pageData: HomePageData;
};

function getUserName(user: AuthUser | null): string {
  return user === null ? "" : `${user.first_name} ${user.last_name}`;
}

function emptyAssessmentSummary(): AssessmentSummary {
  return {
    selected_rule_count: 0,
    total_items: 0,
    done_items: 0,
    high_priority_items: 0,
    high_priority_done_items: 0,
    medium_priority_items: 0,
    low_priority_items: 0,
    recommended_rule_count: 0,
    compliance_score_percent: 0,
  };
}

function summaryFromHistoryItem(
  item: AssessmentHistoryItem | undefined,
): AssessmentSummary {
  if (item === undefined) {
    return emptyAssessmentSummary();
  }

  return {
    selected_rule_count: item.selected_rule_count,
    total_items: item.total_items,
    done_items: item.done_items,
    high_priority_items: item.high_priority_items,
    high_priority_done_items: item.high_priority_done_items,
    medium_priority_items: item.medium_priority_items,
    low_priority_items: item.low_priority_items,
    recommended_rule_count: item.selected_rule_count,
    compliance_score_percent:
      item.total_items === 0
        ? 0
        : Math.round((item.done_items / item.total_items) * 100),
  };
}

function defaultProfileOpen(): boolean {
  return globalThis.matchMedia("(min-width: 1025px)").matches;
}

function AuthenticatedShell({
  children,
  navItems,
  onLogout,
  user,
}: Readonly<AuthenticatedShellProps>) {
  return (
    <AppShell>
      <AppNavbar
        enterprise={user?.enterprise ?? ""}
        navItems={navItems}
        onLogout={onLogout}
        userName={getUserName(user)}
      />
      {children}
      <AppFooter />
    </AppShell>
  );
}

function AuthenticatedContent({
  activeAssessment,
  activeView,
  assessmentHistory,
  assessmentLoadError,
  dashboardMetrics,
  isInputSidebarOpen,
  isLoadingAssessment,
  onAssessmentHistoryChange,
  onCreateAssessment,
  onInputSidebarOpenChange,
  onLiveDashboardChange,
  onOpenAssessment,
  onOpenLatestAssessment,
  onReturnToDashboard,
  pageData,
}: Readonly<AuthenticatedContentProps>) {
  const { t } = useAppTranslation("home");
  const { errorMessage, selector } = pageData;
  const latestAssessment = assessmentHistory.items[0];

  if (selector === null) {
    return (
      <>
        <PageHeader
          errorMessage={errorMessage}
          title={t("dashboard.title")}
        />
        <SelectorUnavailable message={t("selectorUnavailable.message")} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        actions={
          activeView === "dashboard" ? (
            <>
              <button
                className="primary-button"
                onClick={onCreateAssessment}
                type="button"
              >
                {t("dashboard.actions.newAssessment")}
              </button>
              <button
                className="secondary-button"
                disabled={latestAssessment === undefined || isLoadingAssessment}
                onClick={onOpenLatestAssessment}
                type="button"
              >
                {isLoadingAssessment
                  ? t("dashboard.actions.loadingAssessment")
                  : t("dashboard.actions.continueLatest")}
              </button>
            </>
          ) : (
            <button
              className="secondary-button"
              onClick={onReturnToDashboard}
              type="button"
            >
              {t("dashboard.backToDashboard")}
            </button>
          )
        }
        errorMessage={errorMessage}
        lead={activeView === "dashboard" ? t("dashboard.lead") : t("editor.lead")}
        title={activeView === "dashboard" ? t("dashboard.title") : t("editor.title")}
      />

      {dashboardMetrics ? (
        <DashboardMetrics
          historyCount={dashboardMetrics.historyCount}
          summary={dashboardMetrics.summary}
        />
      ) : null}

      {activeView === "dashboard" ? (
        <>
          <AssessmentDashboard
            assessments={assessmentHistory.items}
            isLoadingAssessment={isLoadingAssessment}
            onCreateAssessment={onCreateAssessment}
            onOpenAssessment={onOpenAssessment}
          />
          {assessmentLoadError ? (
            <p className="status-note">{assessmentLoadError}</p>
          ) : null}
        </>
      ) : (
        <div id="playground">
          <GdprPlayground
            key={activeAssessment?.assessment_id ?? "new-assessment"}
            initialAssessment={activeAssessment}
            initialHistory={assessmentHistory}
            initialSelector={selector}
            isInputSidebarOpen={isInputSidebarOpen}
            onAssessmentHistoryChange={onAssessmentHistoryChange}
            onInputSidebarOpenChange={onInputSidebarOpenChange}
            onLiveDashboardChange={onLiveDashboardChange}
          />
        </div>
      )}
    </>
  );
}

function AuthenticatedApp() {
  const { logout, user } = useAuth();
  const { t } = useAppTranslation("home");
  const pageData = useHomePageData();
  const [activeView, setActiveView] =
    useState<AuthenticatedView>("dashboard");
  const [activeAssessment, setActiveAssessment] =
    useState<GDPRAssessmentResponse | null>(null);
  const [assessmentHistory, setAssessmentHistory] =
    useState<AssessmentHistoryResponse>({ items: [] });
  const [liveDashboard, setLiveDashboard] = useState<LiveDashboardState | null>(
    null,
  );
  const [isInputSidebarOpen, setIsInputSidebarOpen] = useState(false);
  const [isLoadingAssessment, setIsLoadingAssessment] = useState(false);
  const [assessmentLoadError, setAssessmentLoadError] = useState<string | null>(
    null,
  );

  const navItems = [
    {
      label: t("nav.dashboard", { ns: "common" }),
      href: "#overview",
      current: activeView === "dashboard",
      onSelect: returnToDashboard,
    },
    {
      label: t("nav.assessments", { ns: "common" }),
      href: "#playground",
      current: activeView === "editor",
      onSelect: () => {
        if (activeView === "editor") {
          return;
        }
        const latestAssessment = visibleAssessmentHistory.items[0];
        if (latestAssessment === undefined) {
          openNewAssessment();
          return;
        }
        void openSavedAssessment(latestAssessment.assessment_id);
      },
    },
  ];
  const handleLogout = () => {
    void logout();
  };

  useEffect(() => {
    if (pageData !== null) {
      setAssessmentHistory(pageData.assessmentHistory);
    }
  }, [pageData]);

  if (pageData === null) {
    return (
      <AuthenticatedShell
        navItems={navItems}
        onLogout={handleLogout}
        user={user}
      >
        <main className="app-main">
          <div className="page">
            <LoadingOverview message={t("loading.selector")} />
          </div>
        </main>
      </AuthenticatedShell>
    );
  }

  const visibleAssessmentHistory =
    assessmentHistory.items.length > 0 || pageData.assessmentHistory.items.length === 0
      ? assessmentHistory
      : pageData.assessmentHistory;

  const dashboardMetrics =
    activeView === "editor"
      ? liveDashboard
      : {
          summary: summaryFromHistoryItem(visibleAssessmentHistory.items[0]),
          historyCount: visibleAssessmentHistory.items.length,
        };

  function openNewAssessment() {
    setActiveAssessment(null);
    setActiveView("editor");
    setAssessmentLoadError(null);
    setLiveDashboard(null);
    setIsInputSidebarOpen(defaultProfileOpen());
  }

  async function openSavedAssessment(assessmentId: string) {
    setIsLoadingAssessment(true);
    setAssessmentLoadError(null);

    try {
      const assessment = await getAssessment(assessmentId);
      setActiveAssessment(assessment);
      setActiveView("editor");
      setLiveDashboard(null);
      setIsInputSidebarOpen(defaultProfileOpen());
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : t("dashboard.history.unexpectedLoadError");
      setAssessmentLoadError(message);
    } finally {
      setIsLoadingAssessment(false);
    }
  }

  function returnToDashboard() {
    setActiveView("dashboard");
    setActiveAssessment(null);
    setIsInputSidebarOpen(false);
    setLiveDashboard(null);
  }

  return (
    <AuthenticatedShell navItems={navItems} onLogout={handleLogout} user={user}>
      <main className="app-main">
        <div className="page" id="overview">
          <AuthenticatedContent
            activeAssessment={activeAssessment}
            activeView={activeView}
            assessmentHistory={visibleAssessmentHistory}
            assessmentLoadError={assessmentLoadError}
            dashboardMetrics={dashboardMetrics}
            isInputSidebarOpen={isInputSidebarOpen}
            isLoadingAssessment={isLoadingAssessment}
            onAssessmentHistoryChange={setAssessmentHistory}
            onCreateAssessment={openNewAssessment}
            onInputSidebarOpenChange={setIsInputSidebarOpen}
            onLiveDashboardChange={setLiveDashboard}
            onOpenAssessment={(assessmentId) => {
              void openSavedAssessment(assessmentId);
            }}
            onOpenLatestAssessment={() => {
              const latestAssessment = visibleAssessmentHistory.items[0];
              if (latestAssessment !== undefined) {
                void openSavedAssessment(latestAssessment.assessment_id);
              }
            }}
            onReturnToDashboard={returnToDashboard}
            pageData={pageData}
          />
        </div>
      </main>
    </AuthenticatedShell>
  );
}

export default function App() {
  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useAppTranslation("home");

  if (isLoading) {
    return (
      <AppShell>
        <main className="app-main">
          <div className="page">
            <LoadingOverview message={t("loading.session")} />
          </div>
        </main>
      </AppShell>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return <AuthenticatedApp />;
}
