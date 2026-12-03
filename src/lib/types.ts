export type Skill = {
  id: string;
  name: string;
  weekly_goal_days: number;
  color: string;
  archived: boolean;
};

export type Session = {
  id: string;
  skill_id: string;
  minutes: number;
  note: string | null;
  logged_on: string; // YYYY-MM-DD
};

export const SKILL_COLORS = ["green", "blue", "purple", "orange", "pink"] as const;
export type SkillColor = (typeof SKILL_COLORS)[number];
