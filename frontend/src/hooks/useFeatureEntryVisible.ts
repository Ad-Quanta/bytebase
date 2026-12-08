import { useAppStore } from "@/stores/app";
import type {
  Instance,
  InstanceResource,
} from "@/types/proto-es/v1/instance_service_pb";
import type { PlanFeature } from "@/types/proto-es/v1/subscription_service_pb";

export function useFeatureEntryVisible(
  feature: PlanFeature,
  instance?: Instance | InstanceResource
) {
  return useAppStore(
    (state) =>
      state.serverInfo?.saas !== false ||
      state.hasInstanceFeature(feature, instance)
  );
}
