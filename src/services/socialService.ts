/**
 * Social Channels & AT Protocol Direct Client
 * Telegram Bot API, Facebook Graph API v19 (+ First Comment Link),
 * Bluesky AT Protocol (`app.bsky.embed.external` rich link card + clickable facets), Pinterest v5.
 */

export interface TelegramCredentials {
  botToken: string;
  chatId: string;
}

export interface FacebookCredentials {
  pageId: string;
  pageAccessToken: string;
}

export interface BlueskyCredentials {
  handle: string;
  appPassword: string;
}

export interface BlueskyLinkCardOptions {
  uri: string;
  title: string;
  description?: string;
  thumbUrl?: string;
}

export interface PinterestCredentials {
  accessToken: string;
  boardId: string;
}

export const postToTelegram = async (
  creds: TelegramCredentials,
  message: string,
  options?: { buttonText?: string; buttonUrl?: string; silent?: boolean }
) => {
  if (!creds.botToken || !creds.chatId) {
    throw new Error('Telegram Bot Token and Channel Chat ID are required.');
  }

  const payload: Record<string, any> = {
    chat_id: creds.chatId,
    text: message,
    parse_mode: 'HTML',
    disable_notification: Boolean(options?.silent),
  };

  if (options?.buttonText && options?.buttonUrl) {
    payload.reply_markup = {
      inline_keyboard: [[{ text: options.buttonText, url: options.buttonUrl }]],
    };
  }

  const res = await fetch(`https://api.telegram.org/bot${creds.botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.description || `Telegram API error: ${res.statusText}`);
  }

  return await res.json();
};

export const postToFacebookPage = async (
  creds: FacebookCredentials,
  message: string,
  options?: { link?: string; firstCommentLink?: string; scheduledUnixTime?: number }
) => {
  if (!creds.pageId || !creds.pageAccessToken) {
    throw new Error('Facebook Page ID and Page Access Token are required.');
  }

  const params: Record<string, any> = {
    message,
    access_token: creds.pageAccessToken,
  };
  if (options?.link) params.link = options.link;
  if (options?.scheduledUnixTime) {
    params.published = false;
    params.scheduled_publish_time = options.scheduledUnixTime;
  }

  const res = await fetch(`https://graph.facebook.com/v19.0/${creds.pageId}/feed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Facebook Graph API error: ${res.statusText}`);
  }

  const created = await res.json();

  if (options?.firstCommentLink && created.id && !options?.scheduledUnixTime) {
    await fetch(`https://graph.facebook.com/v19.0/${created.id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `Read the full breakdown here 👉 ${options.firstCommentLink}`,
        access_token: creds.pageAccessToken,
      }),
    }).catch(() => null);
  }

  return created;
};

const getCachedBlueskySession = (handle: string) => {
  try {
    const raw = localStorage.getItem(`alphastudio_bsky_session_${handle}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Reuse session for up to 90 minutes to avoid repeated createSession logins
    if (parsed?.accessJwt && parsed?.did && Date.now() - (parsed.savedAt || 0) < 90 * 60 * 1000) {
      return parsed;
    }
  } catch {}
  return null;
};

const createBlueskySession = async (creds: BlueskyCredentials, forceRefresh = false) => {
  if (!creds.handle || !creds.appPassword) {
    throw new Error('Bluesky Handle (e.g. name.bsky.social) and App Password are required.');
  }

  const cleanHandle = creds.handle.trim().replace(/^@/, '');
  if (!forceRefresh) {
    const cached = getCachedBlueskySession(cleanHandle);
    if (cached) return cached;
  }

  const sessionRes = await fetch('https://bsky.social/xrpc/com.atproto.server.createSession', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: cleanHandle,
      password: creds.appPassword.trim(),
    }),
  });

  if (!sessionRes.ok) {
    const err = await sessionRes.json().catch(() => ({}));
    throw new Error(err.message || 'Bluesky authentication failed. Check Handle & App Password.');
  }

  const session = await sessionRes.json();
  try {
    localStorage.setItem(
      `alphastudio_bsky_session_${cleanHandle}`,
      JSON.stringify({ accessJwt: session.accessJwt, did: session.did, handle: session.handle, savedAt: Date.now() })
    );
  } catch {}
  return session;
};

const canPostBlueskyLinkToday = (handle: string, maxPerDay = 2): boolean => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const key = `alphastudio_bsky_links_${handle}_${today}`;
    const count = Number(localStorage.getItem(key) || '0');
    return count < maxPerDay;
  } catch {
    return true;
  }
};

const recordBlueskyLinkPost = (handle: string) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const key = `alphastudio_bsky_links_${handle}_${today}`;
    const count = Number(localStorage.getItem(key) || '0');
    localStorage.setItem(key, String(count + 1));
  } catch {}
};

export const testBlueskyConnection = async (creds: BlueskyCredentials) => {
  const session = await createBlueskySession(creds);
  return {
    success: true,
    handle: session.handle,
    did: session.did,
  };
};

export const publishToBluesky = async (
  creds: BlueskyCredentials,
  text: string,
  linkOrCard?: string | BlueskyLinkCardOptions
) => {
  let session = await createBlueskySession(creds);
  const cleanHandle = creds.handle.trim().replace(/^@/, '');

  const rawLinkCard: BlueskyLinkCardOptions | undefined =
    typeof linkOrCard === 'string'
      ? linkOrCard
        ? { uri: linkOrCard, title: linkOrCard, description: 'Read full post on blog.' }
        : undefined
      : linkOrCard;

  // Safe Mode: limit to 2 external link posts per day per account; extra posts go out as safe native text posts
  const allowLink = rawLinkCard?.uri ? canPostBlueskyLinkToday(cleanHandle, 2) : false;
  const linkCard = allowLink ? rawLinkCard : undefined;

  const linkUrl = linkCard?.uri;
  const fullText = linkUrl
    ? text.includes(linkUrl)
      ? text.slice(0, 300)
      : `${text.slice(0, Math.max(0, 295 - linkUrl.length))}\n\n${linkUrl}`.slice(0, 300)
    : text.slice(0, 300);

  // Build proper UTF-8 byte facets for clickable link and #hashtags inside post body
  const facets: any[] = [];
  const encoder = new TextEncoder();
  if (linkUrl && fullText.includes(linkUrl)) {
    const prefixBytes = encoder.encode(fullText.slice(0, fullText.indexOf(linkUrl))).length;
    const linkBytes = encoder.encode(linkUrl).length;
    facets.push({
      index: { byteStart: prefixBytes, byteEnd: prefixBytes + linkBytes },
      features: [{ $type: 'app.bsky.richtext.facet#link', uri: linkUrl }],
    });
  }
  for (const m of fullText.matchAll(/(^|\s)(#[a-zA-Z0-9_]+)/g)) {
    const tagWithHash = m[2];
    const startIdx = (m.index ?? 0) + m[1].length;
    const byteStart = encoder.encode(fullText.slice(0, startIdx)).length;
    const byteEnd = byteStart + encoder.encode(tagWithHash).length;
    facets.push({
      index: { byteStart, byteEnd },
      features: [{ $type: 'app.bsky.richtext.facet#tag', tag: tagWithHash.slice(1) }],
    });
  }

  const recordPayload: Record<string, any> = {
    $type: 'app.bsky.feed.post',
    text: fullText,
    facets: facets.length > 0 ? facets : undefined,
    createdAt: new Date().toISOString(),
  };

  // Attach Rich Website Link Card Embed (`app.bsky.embed.external`) with thumbnail blob when available
  if (linkCard?.uri) {
    let thumbBlob: any = undefined;
    if (linkCard.thumbUrl) {
      try {
        const imgRes = await fetch(linkCard.thumbUrl);
        if (imgRes.ok) {
          const blob = await imgRes.blob();
          if (blob.size > 0 && blob.size < 950000) {
            const upRes = await fetch('https://bsky.social/xrpc/com.atproto.repo.uploadBlob', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${session.accessJwt}`,
                'Content-Type': blob.type || 'image/jpeg',
              },
              body: blob,
            });
            if (upRes.ok) {
              const upData = await upRes.json();
              thumbBlob = upData.blob;
            }
          }
        }
      } catch {
        // Ignore thumbnail upload error; link card still posts cleanly
      }
    }

    recordPayload.embed = {
      $type: 'app.bsky.embed.external',
      external: {
        uri: linkCard.uri,
        title: (linkCard.title || linkCard.uri).slice(0, 140),
        description: (linkCard.description || 'Read the full article on our blog.').slice(0, 300),
        ...(thumbBlob ? { thumb: thumbBlob } : {}),
      },
    };
  }

  const recordRes = await fetch('https://bsky.social/xrpc/com.atproto.repo.createRecord', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.accessJwt}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      repo: session.did,
      collection: 'app.bsky.feed.post',
      record: recordPayload,
    }),
  });

  if (!recordRes.ok) {
    const err = await recordRes.json().catch(() => ({}));
    throw new Error(err.message || 'Bluesky post creation failed.');
  }

  const created = await recordRes.json();
  if (linkCard?.uri) recordBlueskyLinkPost(cleanHandle);
  const rkey = String(created.uri || '').split('/').pop();
  const postUrl = rkey ? `https://bsky.app/profile/${session.handle}/post/${rkey}` : undefined;
  return { ...created, postUrl, handle: session.handle };
};

export const publishToPinterest = async (
  creds: PinterestCredentials,
  options: { title: string; description: string; link?: string; imageBase64?: string }
) => {
  if (!creds.accessToken || !creds.boardId) {
    throw new Error('Pinterest OAuth Access Token and Board ID are required.');
  }

  const mediaSource = options.imageBase64
    ? {
        source_type: 'image_base64',
        content_type: 'image/png',
        data: options.imageBase64.replace(/^data:image\/\w+;base64,/, ''),
      }
    : undefined;

  if (!mediaSource) {
    throw new Error('Pin image is required to publish via Pinterest API v5.');
  }

  const res = await fetch('https://api.pinterest.com/v5/pins', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${creds.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      board_id: creds.boardId,
      title: options.title.slice(0, 100),
      description: options.description.slice(0, 500),
      link: options.link || undefined,
      media_source: mediaSource,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Pinterest API error: ${res.statusText}`);
  }

  return await res.json();
};
