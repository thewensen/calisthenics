/* Who to look for first in the how-to videos. No DOM, no storage.
   ig = Instagram handle, left out when it could not be confirmed. q = the name to search with, when it differs from the plain name. only = the one place to search, when no channel was found on the other. common = many people share the name, so Instagram is searched by handle alone. The YouTube search uses the name, so their videos come first and others still fill the gaps. */
export const CREATORS={
heria:{n:'Chris Heria',ig:'chrisheria',d:'Skill tutorials and follow-along workouts'},
faqs:{n:'FitnessFAQs',ig:'fitnessfaqs',d:'Strength for skills, explained by a physiotherapist'},
cali:{n:'Calisthenicmovement',ig:'calimove',d:'Clean form and step-by-step basics'},
saturno:{n:'Saturno Movement',ig:'gabosaturno',d:'Handstands and advanced skills'},
merrick:{n:'Tom Merrick',ig:'thebodyweightwarrior',d:'Mobility, warm-ups and handstands'},
lin:{n:'Peter Lin',ig:'peter.c.lin',only:'ig',common:true,d:'Yoga, breathwork and movement'},
rep:{n:'The Rep Theory',d:'Tendon strength, static holds and bodyweight basics'},
simon:{n:'Simonster',q:'Simonster Strength',ig:'simonsterstrength',d:'Advanced skills and mobility, from a physiotherapist'},
sky:{n:'Dominik Sky',ig:'dominik_sky',d:'Planche, levers and weighted strength'},
hybrid:{n:'Hybrid Calisthenics',ig:'hybrid.calisthenics',d:'Easier versions of every move, for beginners'},
lucy:{n:'Lucy Lismore',ig:'lucy.lismore.fitness',d:'Follow-along workouts and first pull-ups'}};
export const PLACES={yt:'YouTube',ig:'Instagram'};
const youtube=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);
/* Instagram has no public search inside a profile, so Google looks through Instagram for them. */
const instagram=(c,q)=>'https://www.google.com/search?q='+encodeURIComponent(`site:instagram.com ${c.common?`"${c.ig}"`:`("${c.ig}" OR "${c.n}")`} ${q}`);
/* Where a creator can be searched: the places to offer. */
export const places=c=>Object.keys(PLACES).filter(k=>c.only?k===c.only:k==='yt'||c.ig);
/* Links for one how-to search: {first: {t, url}, all: {t, url} or null when no favourite is set}. */
export function videos(p,q){const c=CREATORS[p.fav],any={t:'Watch on YouTube',url:youtube(q)};
  return c?{first:{t:`Watch ${c.n}`,url:(c.only||(places(c).includes(p.favOn)?p.favOn:'yt'))==='ig'?instagram(c,q):youtube((c.q||c.n)+' '+q)},all:{t:'Search everyone',url:any.url}}:{first:any,all:null}}
