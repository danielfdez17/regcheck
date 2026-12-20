import { useState, type FormEvent } from "react";

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  getPasswordPolicyViolations,
} from "../auth/password-policy";
import { useAuth } from "../auth/use-auth";
import LocaleSwitcher from "../i18n/components/locale-switcher";
import { useAppTranslation } from "../i18n/hooks/use-app-translation";
import ThemeToggle from "../theme-toggle";
import AppShell, { AppFooter } from "./app-shell";

type AuthMode = "login" | "signup";
const PASSWORD_POLICY_RULE_IDS = [
  "minLength",
  "lowercase",
  "uppercase",
  "number",
  "symbol",
  "noSpaces",
];
const BRAND_POINT_IDS = ["assess", "evidence", "workspace"] as const;

type AuthFormState = {
  firstName: string;
  lastName: string;
  enterprise: string;
  email: string;
  password: string;
};

const EMPTY_FORM: AuthFormState = {
  firstName: "",
  lastName: "",
  enterprise: "",
  email: "",
  password: "",
};

function getSubmitButtonLabel(
  mode: AuthMode,
  isSubmitting: boolean,
  t: (key: string) => string,
) {
  if (isSubmitting) {
    return t("submit.waiting");
  }
  if (mode === "login") {
    return t("submit.signIn");
  }
  return t("submit.createAccount");
}

export default function AuthPage() {
  const { login, signup } = useAuth();
  const { t } = useAppTranslation("auth");
  const { t: tCommon } = useAppTranslation("common");
  const [mode, setMode] = useState<AuthMode>("login");
  const [form, setForm] = useState<AuthFormState>(EMPTY_FORM);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const passwordPolicyViolations =
    mode === "signup" ? getPasswordPolicyViolations(form.password) : [];
  const submitButtonLabel = getSubmitButtonLabel(mode, isSubmitting, t);

  const updateField = (field: keyof AuthFormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (mode === "signup" && passwordPolicyViolations.length > 0) {
      setErrorMessage(t("passwordPolicy.error"));
      return;
    }

    setIsSubmitting(true);

    try {
      if (mode === "login") {
        await login({
          email: form.email.trim(),
          password: form.password,
        });
        return;
      }

      await signup({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        enterprise: form.enterprise.trim(),
        email: form.email.trim(),
        password: form.password,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("errors.authFailed");
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    setForm(EMPTY_FORM);
  };

  return (
    <AppShell>
      <div className="auth-topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            RC
          </span>
          <span className="brand-copy">
            <strong>{tCommon("brand.name")}</strong>
            <span>{tCommon("brand.tagline")}</span>
          </span>
        </div>
        <div className="app-navbar-actions">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
      <main className="app-main">
        <div className="auth-page">
          <div className="auth-layout">
            <section className="auth-brand-panel">
              <p className="eyebrow">{t("kicker")}</p>
              <h1>{t("brand.title")}</h1>
              <p>{t("brand.lead")}</p>
              <ul className="auth-brand-list">
                {BRAND_POINT_IDS.map((pointId) => (
                  <li key={pointId}>
                    <strong>{t(`brand.points.${pointId}.title`)}</strong>
                    <span>{t(`brand.points.${pointId}.description`)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="auth-form-panel">
              <div className="panel auth-panel">
                <p className="panel-kicker">{t("kicker")}</p>
                <h2>{mode === "login" ? t("login.title") : t("signup.title")}</h2>
                <p className="auth-lead">
                  {mode === "login" ? t("login.lead") : t("signup.lead")}
                </p>

                <div
                  className="auth-mode-toggle"
                  role="tablist"
                  aria-label={t("mode.ariaLabel")}
                >
                  <button
                    type="button"
                    className="auth-mode-button"
                    data-active={mode === "login"}
                    onClick={() => {
                      switchMode("login");
                    }}
                  >
                    {t("mode.login")}
                  </button>
                  <button
                    type="button"
                    className="auth-mode-button"
                    data-active={mode === "signup"}
                    onClick={() => {
                      switchMode("signup");
                    }}
                  >
                    {t("mode.signup")}
                  </button>
                </div>

                <form className="auth-form" onSubmit={(event) => void handleSubmit(event)}>
                  {mode === "signup" ? (
                    <>
                      <label className="auth-field">
                        <span>{t("fields.firstName")}</span>
                        <input
                          autoComplete="given-name"
                          required
                          value={form.firstName}
                          onChange={(event) => {
                            updateField("firstName", event.target.value);
                          }}
                        />
                      </label>
                      <label className="auth-field">
                        <span>{t("fields.lastName")}</span>
                        <input
                          autoComplete="family-name"
                          required
                          value={form.lastName}
                          onChange={(event) => {
                            updateField("lastName", event.target.value);
                          }}
                        />
                      </label>
                      <label className="auth-field">
                        <span>{t("fields.enterprise")}</span>
                        <input
                          autoComplete="organization"
                          required
                          value={form.enterprise}
                          onChange={(event) => {
                            updateField("enterprise", event.target.value);
                          }}
                        />
                      </label>
                    </>
                  ) : null}

                  <label className="auth-field">
                    <span>{t("fields.email")}</span>
                    <input
                      autoComplete="email"
                      required
                      type="email"
                      value={form.email}
                      onChange={(event) => {
                        updateField("email", event.target.value);
                      }}
                    />
                  </label>

                  <label className="auth-field">
                    <span>{t("fields.password")}</span>
                    <input
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      maxLength={PASSWORD_MAX_LENGTH}
                      minLength={mode === "signup" ? PASSWORD_MIN_LENGTH : 1}
                      required
                      type="password"
                      value={form.password}
                      onChange={(event) => {
                        updateField("password", event.target.value);
                      }}
                    />
                  </label>

                  {mode === "signup" ? (
                    <div className="password-policy" aria-live="polite">
                      <p>{t("passwordPolicy.heading")}</p>
                      <ul>
                        {PASSWORD_POLICY_RULE_IDS.map((ruleId) => (
                          <li
                            key={ruleId}
                            data-satisfied={!passwordPolicyViolations.includes(ruleId)}
                          >
                            {t(`passwordPolicy.rules.${ruleId}`)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {errorMessage ? (
                    <p className="status-note auth-error" role="alert">
                      {errorMessage}
                    </p>
                  ) : null}

                  <button className="primary-button" disabled={isSubmitting} type="submit">
                    {submitButtonLabel}
                  </button>
                </form>
                <p className="auth-demo-hint">{t("demoHint")}</p>
              </div>
            </section>
          </div>
        </div>
      </main>
      <AppFooter />
    </AppShell>
  );
}
