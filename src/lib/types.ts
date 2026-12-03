export type Skill = {
  id: string;
  user_id?: string;
  name: string;
  weekly_goal_days: number;
  color: string;
  archived: boolean;
};

export type Session = {
  id: string;
  user_id?: string;
  skill_id: string;
  minutes: number;
  note: string | null;
  logged_on: string; // YYYY-MM-DD
};

export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
};

/** Everything needed to show one friend's progress. */
export type FriendData = {
  profile: Profile;
  skills: Skill[];
  sessions: Session[];
};

export type FriendRequest = {
  id: string;
  profile: Profile;
  direction: "incoming" | "outgoing";
};

export const SKILL_COLORS = ["green", "blue", "purple", "orange", "pink"] as const;
export type SkillColor = (typeof SKILL_COLORS)[number];
