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
  freezes?: string[];
};

export type FriendRequest = {
  id: string;
  profile: Profile;
  direction: "incoming" | "outgoing";
};

export const SKILL_COLORS = ["green", "blue", "purple", "orange", "pink"] as const;
export type SkillColor = (typeof SKILL_COLORS)[number];

export type Reaction = {
  id: string;
  session_id: string;
  user_id: string;
  kind: "fire" | "clap";
  username?: string;
};

export type Challenge = {
  id: string;
  owner: string;
  name: string;
  target_days: number;
  starts_on: string;
  ends_on: string;
  members: { user_id: string; username: string; status: "invited" | "joined"; days: string[] }[];
};
