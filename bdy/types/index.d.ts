export type BuddyId = string | null

declare module 'claude-code' {
  interface PluginState {
    // active: the chosen animal. nudge: goes up by one per `/bdy pet`.
    bdy: { active: BuddyId; nudge: number }
  }
}
