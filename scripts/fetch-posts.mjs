// Pulls Towa's profile and posts from X's public embed endpoint (the one the
// official timeline widget uses) into src/data/posts.json.
// Runs before `dev` and `build`; if X can't be reached, the last saved copy stays.
// `node scripts/fetch-posts.mjs saved.html` parses a saved copy of the page instead.
import { readFile, writeFile } from 'node:fs/promises';

const HANDLE = 'tokoyamitowa';
const OUT = new URL('../src/data/posts.json', import.meta.url);
const URL_ = `https://syndication.twitter.com/srv/timeline-profile/screen-name/${HANDLE}`;

const big = url => url?.replace('_normal.', '_400x400.');

const cleanText = t => {
  let text = t.full_text || t.text || '';
  const [start, end] = t.display_text_range || [0, text.length];
  text = [...text].slice(start, end).join('');
  for (const u of t.entities?.urls || []) text = text.replace(u.url, u.expanded_url);
  for (const m of t.entities?.media || []) text = text.replace(m.url, '');
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
};

async function getPage(file) {
  if (file) return readFile(file, 'utf8');
  const res = await fetch(URL_, {
    headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36' },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`X answered ${res.status}`);
  return res.text();
}

try {
  const html = await getPage(process.argv[2]);
  const json = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s)?.[1];
  if (!json) throw new Error('no timeline data in the page');
  const entries = JSON.parse(json).props.pageProps.timeline.entries.filter(e => e.type === 'tweet');
  if (!entries.length) throw new Error('timeline was empty');

  const user = entries[0].content.tweet.user;
  const posts = entries
    .map(e => {
      const t = e.content.tweet;
      const src = t.retweeted_status || t;
      const media = (src.extended_entities?.media || src.entities?.media || []).map(m => ({
        type: m.type,
        src: m.media_url_https,
        w: m.original_info?.width,
        h: m.original_info?.height,
      }));
      return {
        id: t.id_str,
        url: `https://x.com/${HANDLE}/status/${t.id_str}`,
        date: new Date(t.created_at).toISOString(),
        repost: t.retweeted_status
          ? { name: src.user.name, handle: src.user.screen_name, avatar: big(src.user.profile_image_url_https) }
          : null,
        text: cleanText(src),
        media,
        likes: src.favorite_count ?? 0,
        reposts: src.retweet_count ?? 0,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const data = {
    fetched: new Date().toISOString(),
    profile: {
      name: user.name,
      handle: user.screen_name,
      bio: user.description,
      avatar: big(user.profile_image_url_https),
      banner: user.profile_banner_url ? `${user.profile_banner_url}/1500x500` : null,
      followers: user.followers_count,
    },
    posts,
  };
  await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log(`posts: saved ${posts.length} posts from @${HANDLE}`);
} catch (err) {
  console.warn(`posts: couldn't refresh from X (${err.message}); keeping the saved copy.`);
}
