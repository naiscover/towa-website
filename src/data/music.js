// Tokoyami Towa's original songs, as listed on her official channel (Towa Ch. 常闇トワ).
// `id` is the YouTube video id; `length` is the video length shown on YouTube.
export const TRACKS = [
  { id: 'yOI1qMpfuRw', title: 'Rewrite the Answer', length: '3:19' },
  { id: 'Zc05le75CfI', title: 'FACT', length: '3:16' },
  { id: 'Ud73fm4Uoq0', title: 'Palette', length: '3:41' },
  { id: 'TfOx00AOfKo', title: 'ライメイ', length: '3:16' },
  { id: 'ScTHsLH_0js', title: 'サンビタリア', length: '4:57' },
  { id: 'G3J06ircgMA', title: 'ANEMONE', length: '3:18' },
  { id: 'HBmss54l5zc', title: 'U.F.O. - U Feel Overjoyed! -', length: '3:44' },
  { id: 'U8Pl7dXU280', title: 'Twilight', length: '2:05' },
  { id: 'din8MpMohyg', title: 'ChewyChewy', length: '3:22' },
  { id: 'uxjcPq0Y_IA', title: 'バズビバザヴ', length: '3:41' },
  { id: 'PMgjFPqXZV4', title: 'My Abyss', length: '3:53' },
  { id: '3pUNgLPyjPM', title: '不可視', length: '3:38' },
  { id: '5kSJOT5hOVo', title: 'New Order', length: '3:47' },
  { id: 'eUmwR0x55JU', title: 'シルベ', length: '3:30' },
  { id: 'oUd1hLK7p2I', title: '#WeAreTheBest', feat: 'with momosuzu nene', length: '2:44' },
];

export const thumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const watchUrl = id => `https://www.youtube.com/watch?v=${id}`;
