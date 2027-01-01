const JAYCEE_MASTER_CLASS_MIX_URL =
  "https://www.mixcloud.com/TheListeningRoomATL/dj-jaycee-gives-a-master-class-at-the-listening-room/";

function mixcloudPathParts(mixUrl: string): string[] | null {
  try {
    const url = new URL(mixUrl.trim());
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (host !== "mixcloud.com" && !host.endsWith(".mixcloud.com")) return null;
    return url.pathname.split("/").filter(Boolean);
  } catch {
    return null;
  }
}

const DJ_NAME_STOP_WORDS =
  /^(takes|puts|gives|brings|celebrates|shows|is|makes|opens|reimagines|came|and|at|of|behind|on|in|to|for|with|from|a|delivers|pulls|rocks|spins|steps|headlines|surprises|sends|sets|brought|mixes|hours|debut|breaks)$/i;
const DJ_NAME_CONNECTORS = /^(the|&)$/i;

const TITLE_PREFIX_RE =
  /^(?:legendary producer|award winning producer|grammy winner|newcomer|scratchmaster|party rocker|source material:|listening room curator)\s+/i;
const GENERIC_DJ_NAMES = /^(appearance|set|mix|session|debut)$/i;

function takeDjNameTokens(rest: string): string[] {
  const tokens: string[] = [];
  for (const raw of rest.split(/\s+/)) {
    const token = raw.replace(/^[("'“]+|[)"'”!,.?]+$/g, "");
    if (!token || DJ_NAME_STOP_WORDS.test(token)) {
      break;
    }
    if (DJ_NAME_CONNECTORS.test(token)) {
      if (tokens.length === 0) break;
      tokens.push(token);
      continue;
    }
    if (!/^[A-Z0-9]/.test(token)) {
      break;
    }
    tokens.push(token);
    if (tokens.length >= 4) break;
  }
  return tokens;
}

function leadingTitleName(title: string): string | null {
  const rest = title.replace(TITLE_PREFIX_RE, "").trim();
  if (!rest || /^(?:the|a|an)\b/i.test(rest) || /^\d/.test(rest)) return null;
  const tokens = takeDjNameTokens(rest);
  if (tokens.length === 0) return null;
  if (/^(listening|source)$/i.test(tokens[0])) return null;
  return tokens.join(" ");
}

/** Hide placeholder admin labels and recover a DJ name from the mix title when needed. */
export function publicMixDjName(djName: string | null | undefined, title: string): string | null {
  const name = djName?.trim() ?? "";
  if (name && name.toLowerCase() !== "admin") {
    return name;
  }

  return publicVideoDjName(title);
}

/** Recover a DJ name from a video title when the library row has no DJ field. */
export function publicVideoDjName(title: string): string | null {
  const trimmed = title.trim();
  const djIndex = trimmed.search(/\bDJ\s+/i);
  if (djIndex >= 0) {
    const tokens = takeDjNameTokens(trimmed.slice(djIndex).replace(/^DJ\s+/i, ""));
    if (tokens.length > 0 && !GENERIC_DJ_NAMES.test(tokens[0])) {
      return `DJ ${tokens.join(" ")}`;
    }
  }

  const possessive = trimmed.match(/['’]s\s+(.+)$/);
  if (possessive?.[1]) {
    const tokens = takeDjNameTokens(possessive[1]);
    if (tokens.length >= 2) return tokens.join(" ");
  }

  return leadingTitleName(trimmed);
}

/**
 * Profile-only Mixcloud URLs are not playable shows. The Jaycee homepage embed
 * was saved as the channel URL, so point that listing at the matching show.
 */
export function publicMixUrl(mixUrl: string, title: string): string {
  const trimmed = mixUrl.trim();
  const parts = mixcloudPathParts(trimmed);
  if (parts?.length === 1 && /jaycee/i.test(title)) {
    return JAYCEE_MASTER_CLASS_MIX_URL;
  }
  return trimmed;
}
