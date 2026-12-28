import type { Individual360Record } from "@/types/360.types";

/** Demo SLA blocks — zone is illustrative; UI derives RAG from days vs ruleThresholdDays. */
export const DEMO_EMPOWERMENT_SLA_GREEN: Individual360Record["empowerment"]["activatableDaysWithoutRegistration"] =
  {
    days: 8,
    zone: "GREEN",
    ruleThresholdDays: 30,
  };

export const DEMO_EMPOWERMENT_SLA_AMBER: Individual360Record["empowerment"]["activatableDaysWithoutRegistration"] =
  {
    days: 26,
    zone: "AMBER",
    ruleThresholdDays: 30,
  };

export const DEMO_EMPOWERMENT_SLA_RED: Individual360Record["empowerment"]["activatableDaysWithoutRegistration"] =
  {
    days: 34,
    zone: "RED",
    ruleThresholdDays: 30,
  };

/** Default search EID — activatable, green headroom on Activation tab KPI. */
export const DEMO_EMPOWERMENT_SLA_GREEN_EID = "784-1999-8392014-5";