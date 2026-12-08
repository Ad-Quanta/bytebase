import { ShoppingCart, Wrench, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  SETTING_ROUTE_WORKSPACE_GENERAL,
  SETTING_ROUTE_WORKSPACE_SUBSCRIPTION,
} from "@/app/router";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import { resolveAnnouncementTheme } from "@/components/announcement-theme";
import { RouterLink } from "@/components/RouterLink";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  usePlanFeature,
  useServerState,
  useSubscriptionState,
  useWorkspacePermission,
  useWorkspaceProfile,
} from "@/hooks/useAppState";
import {
  EXTERNAL_URL_PRODUCT_INTRO,
  PRODUCT_INTRO_QUERY_KEY,
} from "@/lib/productIntro";
import {
  PlanFeature,
  PlanType,
} from "@/types/proto-es/v1/subscription_service_pb";
import { isDev, urlfy } from "@/utils";

const LICENSE_EXPIRATION_THRESHOLD = 7;

const planLabelKey: Partial<Record<PlanType, string>> = {
  [PlanType.FREE]: "free",
  [PlanType.TEAM]: "team",
  [PlanType.ENTERPRISE]: "enterprise",
};

function planTitleKey(plan: PlanType) {
  return `subscription.plan.${planLabelKey[plan] ?? "enterprise"}.title`;
}

function BannerDismissButton({
  onClick,
  label,
}: {
  readonly onClick: () => void;
  readonly label: string;
}) {
  return (
    <Button
      type="button"
      appearance="secondary"
      size="sm"
      className="text-accent-text hover:bg-accent-text/10 hover:text-accent-text"
      onClick={onClick}
    >
      <span className="sr-only">{label}</span>
      <X className="size-5" />
    </Button>
  );
}

function BannerExternalUrl() {
  const { t } = useTranslation();
  const hasPermission = useWorkspacePermission(
    "bb.settings.setWorkspaceProfile"
  );
  const [show, setShow] = useState(true);

  if (!show) return null;

  return (
    <div className="bg-accent">
      <div className="mx-auto px-3 py-3">
        <div className="flex flex-wrap items-center justify-between">
          <div className="flex w-0 flex-1 items-center">
            <p className="ml-3 truncate font-medium text-accent-text">
              {t("banner.external-url")}
            </p>
          </div>
          {hasPermission ? (
            <div className="order-3 mt-2 w-full shrink-0 sm:order-2 sm:mt-0 sm:w-auto">
              <RouterLink
                to={{
                  name: SETTING_ROUTE_WORKSPACE_GENERAL,
                  hash: "#external-url",
                  query: {
                    [PRODUCT_INTRO_QUERY_KEY]: EXTERNAL_URL_PRODUCT_INTRO,
                  },
                }}
                className={buttonVariants({
                  appearance: "secondary",
                  size: "lg",
                  className:
                    "bg-background pr-2 text-base text-accent shadow-xs hover:bg-control-bg",
                })}
              >
                {t("common.configure-now")}
                <Wrench className="size-5" />
              </RouterLink>
            </div>
          ) : null}
          <div className="order-2 -mr-1 shrink-0 sm:order-3 sm:ml-3">
            <BannerDismissButton
              label={t("common.dismiss")}
              onClick={() => setShow(false)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function BannerSubscription() {
  const { t } = useTranslation();
  const { currentPlan, daysBeforeExpire, expireAt, isExpired, isTrialing } =
    useSubscriptionState();

  const content = useMemo(() => {
    if (currentPlan === PlanType.FREE) return "";

    const plan = t(planTitleKey(currentPlan));
    if (isTrialing) {
      return t("banner.trial-expires", {
        days: daysBeforeExpire,
        expireAt,
        plan,
      });
    }
    if (isExpired) {
      return t("banner.license-expired", { expireAt, plan });
    }
    if (daysBeforeExpire <= LICENSE_EXPIRATION_THRESHOLD) {
      return t("banner.license-expires", {
        days: daysBeforeExpire,
        expireAt,
        plan,
      });
    }
    return "";
  }, [currentPlan, daysBeforeExpire, expireAt, isExpired, isTrialing, t]);

  if (!content) return null;

  return (
    <div className="bg-info">
      <div className="mx-auto px-3 py-1">
        <div className="flex flex-wrap items-center justify-center gap-x-2">
          <p className="ml-3 truncate text-base font-medium text-accent-text">
            {content}
          </p>
          <RouterLink
            to={{ name: SETTING_ROUTE_WORKSPACE_SUBSCRIPTION }}
            className="flex cursor-pointer items-center justify-center py-1 text-base font-medium text-accent-text underline hover:opacity-80"
          >
            {t(
              isTrialing
                ? "subscription.purchase.subscribe"
                : "subscription.purchase.update"
            )}
            <ShoppingCart className="ml-1 size-5 text-accent-text" />
          </RouterLink>
        </div>
      </div>
    </div>
  );
}

function BannerAnnouncement() {
  const workspaceProfile = useWorkspaceProfile();
  const hasAnnouncementFeature = usePlanFeature(
    PlanFeature.FEATURE_DASHBOARD_ANNOUNCEMENT
  );
  const announcement = workspaceProfile?.announcement;
  const text = announcement?.text ?? "";
  const rawLink = announcement?.link ?? "";
  const link = rawLink ? urlfy(rawLink) : "";
  const { background, text: textColor } =
    resolveAnnouncementTheme(announcement);

  if (!text || !hasAnnouncementFeature) return null;

  return (
    <AnnouncementBanner
      text={text}
      link={link}
      background={background}
      textColor={textColor}
    />
  );
}

export function BannersWrapper() {
  const { needConfigureExternalUrl } = useServerState();
  const { currentPlan, daysBeforeExpire, isExpired, isTrialing } =
    useSubscriptionState();

  const shouldShowSubscriptionBanner =
    isExpired ||
    isTrialing ||
    (currentPlan !== PlanType.FREE &&
      daysBeforeExpire <= LICENSE_EXPIRATION_THRESHOLD);
  const shouldShowExternalUrlBanner = !isDev() && needConfigureExternalUrl;

  return (
    <>
      {shouldShowSubscriptionBanner ? <BannerSubscription /> : null}
      {shouldShowExternalUrlBanner ? <BannerExternalUrl /> : null}
      <BannerAnnouncement />
    </>
  );
}
