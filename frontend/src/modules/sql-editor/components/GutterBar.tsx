import { useEffect } from "react";
import { useAppProject } from "@/hooks/useAppProject";
import { useFeatureEntryVisible } from "@/hooks/useFeatureEntryVisible";
import type { AsidePanelTab } from "@/modules/sql-editor/store";
import { useSQLEditorStore } from "@/modules/sql-editor/store";
import { useSQLEditorEditorState } from "@/modules/sql-editor/store/editor";
import { PlanFeature } from "@/types/proto-es/v1/subscription_service_pb";
import { TabItem } from "./TabItem";

/**
 * Left gutter of the SQL Editor aside panel. Shows 4 tab buttons
 * (SAVED_QUERY, SCHEMA, HISTORY, and optionally ACCESS when the current
 * project allows JIT).
 */
export function GutterBar() {
  const asidePanelTab = useSQLEditorStore((s) => s.asidePanelTab);
  const setAsidePanelTab = useSQLEditorStore((s) => s.setAsidePanelTab);
  const projectName = useSQLEditorEditorState((s) => s.project);

  const resolvedProject = useAppProject(projectName);
  const project = projectName ? resolvedProject : undefined;
  const showAccess = useFeatureEntryVisible(PlanFeature.FEATURE_JIT);
  const showAccessTab = showAccess && project?.allowJustInTimeAccess;

  useEffect(() => {
    if (asidePanelTab === "ACCESS" && !showAccessTab) {
      setAsidePanelTab("SAVED_QUERY");
    }
  }, [asidePanelTab, showAccessTab, setAsidePanelTab]);

  const handleClickTab = (target: AsidePanelTab) => {
    setAsidePanelTab(target);
  };

  return (
    <div className="h-full flex flex-col items-stretch justify-between overflow-hidden text-sm p-1">
      <div className="flex flex-col gap-y-1">
        <TabItem
          tab="SAVED_QUERY"
          onClick={() => handleClickTab("SAVED_QUERY")}
        />
        <TabItem tab="SCHEMA" onClick={() => handleClickTab("SCHEMA")} />
        <TabItem tab="HISTORY" onClick={() => handleClickTab("HISTORY")} />
        {showAccessTab && (
          <TabItem tab="ACCESS" onClick={() => handleClickTab("ACCESS")} />
        )}
      </div>
      <div className="flex flex-col justify-end items-center" />
    </div>
  );
}
