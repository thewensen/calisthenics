/* Who to look for first in the how-to videos. No DOM, no storage.
   ig = Instagram handle. The YouTube search uses the name, so their videos come first and others still fill the gaps. */
export const CREATORS={
heria:{n:'Chris Heria',ig:'chrisheria',d:'Skill tutorials and follow-along workouts'},
faqs:{n:'FitnessFAQs',ig:'fitnessfaqs',d:'Strength for skills, explained by a physiotherapist'},
cali:{n:'Calisthenicmovement',ig:'calimove',d:'Clean form and step-by-step basics'},
saturno:{n:'Saturno Movement',ig:'gabosaturno',d:'Handstands and advanced skills'},
merrick:{n:'Tom Merrick',ig:'thebodyweightwarrior',d:'Mobility, warm-ups and handstands'}};
export const PLACES={yt:'YouTube',ig:'Instagram'};
const youtube=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);
/* Instagram has no public search inside a profile, so Google looks through Instagram for them. */
const instagram=(c,q)=>'https://www.google.com/search?q='+encodeURIComponent(`site:instagram.com ("${c.ig}" OR "${c.n}") ${q}`);
/* Links for one how-to search: {first: {t, url}, all: {t, url} or null when no favourite is set}. */
export function videos(p,q){const c=CREATORS[p.fav],any={t:'Watch on YouTube',url:youtube(q)};
  return c?{first:{t:`Watch ${c.n}`,url:p.favOn==='ig'?instagram(c,q):youtube(c.n+' '+q)},all:{t:'Search everyone',url:any.url}}:{first:any,all:null}}
