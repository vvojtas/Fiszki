// Builds the version label shown on the start screen from what git reports when
// the app is built: "v1.2 [a1b2c3d]" for a tagged commit, "[a1b2c3d]" without a
// tag, a "+" after the hash when there were uncommitted changes, and "" when the
// commit is unknown (for example when git is not available).
export interface VersionInfo {
  tag?: string;
  hash?: string;
  dirty?: boolean;
}

export function formatVersion({ tag, hash, dirty }: VersionInfo): string {
  if (!hash) return "";
  const commit = `[${hash}${dirty ? "+" : ""}]`;
  return tag ? `${tag} ${commit}` : commit;
}
