import type { ReactNode } from "react";
import { useFeatureEntryVisible } from "@/hooks/useFeatureEntryVisible";
import type { PlanFeature } from "@/types/proto-es/v1/subscription_service_pb";

export function FeatureEntry({
  feature,
  children,
}: {
  feature: PlanFeature;
  children: ReactNode;
}) {
  return useFeatureEntryVisible(feature) ? children : null;
}
