// Four intensity steps per skill color, light → deep.
export const PALETTES: Record<string, string[]> = {
  green: ["#a7e3b9", "#5cc283", "#2f9e57", "#1d6e3b"],
  blue: ["#b5d6fb", "#6aaaf2", "#2f7fd8", "#1c56a0"],
  purple: ["#d6c8fb", "#a68af2", "#7a55df", "#5434a8"],
  orange: ["#ffd5a8", "#ffa654", "#ee7712", "#b5530a"],
  pink: ["#fbc6dc", "#f381b0", "#dc4683", "#a2275b"],
};

export function swatch(color: string): string {
  return (PALETTES[color] ?? PALETTES.green)[2];
}
