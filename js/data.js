/* ------------------------------------------------------------------
   Content lives here. Add films and reviews by editing these arrays.
   Nothing else on the site needs to change.

   Film fields
     title, year, category ("bollywood" | "south" | "marathi" | "world"),
     language, blurb  — required
     image            — optional poster URL (leave "" for a gradient tile)
     rating           — my rating out of 5, e.g. 4.5 (optional)

   Review fields
     title, category, date, review (array of paragraphs) — required
     image — optional banner URL (leave "" for a gradient banner)
------------------------------------------------------------------ */

const CATEGORIES = [
  {
    id: "bollywood",
    label: "Bollywood",
    blurb: "Hindi cinema — the loud, the quiet and the strange.",
  },
  {
    id: "south",
    label: "South Indian",
    blurb: "Tamil, Telugu, Malayalam, Kannada. Often the best of us.",
  },
  {
    id: "marathi",
    label: "Marathi",
    blurb: "Small films with sharp eyes and long memories.",
  },
  {
    id: "world",
    label: "World / English",
    blurb: "Everything past the border. Subtitles encouraged.",
  },
];

const FILMS = [
  /* ----------------------------- Bollywood ----------------------------- */
  {
    title: "Andhadhun",
    year: 2018,
    category: "bollywood",
    language: "Hindi",
    rating: 4.5,
    image: "",
    blurb:
      "A blind pianist walks into the wrong apartment and the film never lets you get comfortable again. Funny, then not funny at all.",
  },
  {
    title: "3 Idiots",
    year: 2009,
    category: "bollywood",
    language: "Hindi",
    rating: 4,
    image: "",
    blurb:
      "The rare crowd-pleaser that earns its sentiment. Watch it when you need to be told, gently, that the plan is allowed to change.",
  },
  {
    title: "Gangs of Wasseypur",
    year: 2012,
    category: "bollywood",
    language: "Hindi",
    rating: 4.5,
    image: "",
    blurb:
      "Coal, blood and family business across three generations. Long, profane and completely hypnotic — give it a whole evening.",
  },
  {
    title: "Zindagi Na Milegi Dobara",
    year: 2011,
    category: "bollywood",
    language: "Hindi",
    rating: 4,
    image: "",
    blurb:
      "Three friends, one road trip, a lot of unspoken things. The comfort watch I return to when a week has been too loud.",
  },
  {
    title: "Tumbbad",
    year: 2018,
    category: "bollywood",
    language: "Hindi",
    rating: 4.5,
    image: "",
    blurb:
      "Greed as a family inheritance. Visually unlike anything else in Hindi cinema, and it sticks to you for days.",
  },

  /* ------------------------------ South ------------------------------- */
  {
    title: "RRR",
    year: 2022,
    category: "south",
    language: "Telugu",
    rating: 4.5,
    image: "",
    blurb:
      "Pure spectacle with a heart the size of a stadium. Watch it loud, on the biggest screen you can find.",
  },
  {
    title: "Kumbalangi Nights",
    year: 2019,
    category: "south",
    language: "Malayalam",
    rating: 5,
    image: "",
    blurb:
      "Four brothers, one broken house, and the slow repair of all of them. Quietly the best film I watched this year.",
  },
  {
    title: "96",
    year: 2018,
    category: "south",
    language: "Tamil",
    rating: 4,
    image: "",
    blurb:
      "A school reunion and everything that was never said. Devastating in the most gentle way possible.",
  },
  {
    title: "Vikram",
    year: 2022,
    category: "south",
    language: "Tamil",
    rating: 4,
    image: "",
    blurb:
      "A thriller that keeps upgrading itself. When it finally stops, you want to start it again.",
  },
  {
    title: "Baahubali: The Beginning",
    year: 2015,
    category: "south",
    language: "Telugu",
    rating: 4,
    image: "",
    blurb:
      "Myth-making on a budget that shouldn't have worked. The waterfall climb alone is worth the ticket.",
  },

  /* ------------------------------ Marathi ----------------------------- */
  {
    title: "Sairat",
    year: 2016,
    category: "marathi",
    language: "Marathi",
    rating: 5,
    image: "",
    blurb:
      "A love story that refuses to look away from caste. The last twenty minutes changed how I think about endings.",
  },
  {
    title: "Court",
    year: 2014,
    category: "marathi",
    language: "Marathi",
    rating: 4.5,
    image: "",
    blurb:
      "A folk singer, a trial, and a system that grinds slowly. Patient, funny and quietly furious.",
  },
  {
    title: "Kaksparsh",
    year: 2012,
    category: "marathi",
    language: "Marathi",
    rating: 4,
    image: "",
    blurb:
      "A family, a widow, and rules nobody questions out loud. Restrained performances that carry the whole weight.",
  },
  {
    title: "Naal",
    year: 2018,
    category: "marathi",
    language: "Marathi",
    rating: 4,
    image: "",
    blurb:
      "A child discovers the world outside his village. Simple on the surface, very deep underneath.",
  },

  /* --------------------------- World / English ------------------------ */
  {
    title: "Parasite",
    year: 2019,
    category: "world",
    language: "Korean",
    rating: 5,
    image: "",
    blurb:
      "A staircase as a class system. It changes genre twice and earns both turns. Few films are this precise.",
  },
  {
    title: "Whiplash",
    year: 2014,
    category: "world",
    language: "English",
    rating: 4.5,
    image: "",
    blurb:
      "Ambition as a contact sport. Brutal to watch, impossible to stop watching, and the last scene is a knockout.",
  },
  {
    title: "The Grand Budapest Hotel",
    year: 2014,
    category: "world",
    language: "English",
    rating: 4,
    image: "",
    blurb:
      "A pastry box of a film: precise, funny, melancholy underneath. Best watched when the world feels too serious.",
  },
  {
    title: "Everything Everywhere All at Once",
    year: 2022,
    category: "world",
    language: "English",
    rating: 4.5,
    image: "",
    blurb:
      "Chaos that turns into kindness. It sounds exhausting and ends up being the warmest film on the shelf.",
  },
  {
    title: "Spirited Away",
    year: 2001,
    category: "world",
    language: "Japanese",
    rating: 5,
    image: "",
    blurb:
      "Still the standard for imagination. Watch it with someone who has never seen it, just to see their face.",
  },
];

const REVIEWS = [
  {
    title: "Sairat, and the cost of a happy ending",
    category: "marathi",
    date: "November 2026",
    image: "",
    review: [
      "I put off Sairat for years because everyone described it as a love story, and I thought I already knew how those go. I did not. It is a love story the way a courtroom sketch is a drawing — accurate, and doing something much harder than it looks.",
      "What stays with me is how ordinary the cruelty is. Nobody in the film thinks of themselves as cruel. That is the point, and it is why the last act lands like a door closing.",
    ],
  },
  {
    title: "Andhadhun lies to you, and you thank it",
    category: "bollywood",
    date: "October 2026",
    image: "",
    review: [
      "A thriller works when you stop trusting the camera, and Andhadhun gets you there in the first ten minutes. Every scene is staged so that what you see and what is true are two different things.",
      "The tone is the real trick. It is genuinely funny for an hour, and when the comedy drains out you realise it was keeping you off balance the whole time.",
    ],
  },
  {
    title: "Kumbalangi Nights and the idea of home",
    category: "south",
    date: "September 2026",
    image: "",
    review: [
      "Four brothers share a house that is falling apart, and the film treats repairing it as the actual plot. No montage, no speech — just people slowly becoming able to stand each other.",
      "It is the rare film about masculinity that does not announce itself as one. The change is in who cooks, who waits up, who finally says sorry.",
    ],
  },
  {
    title: "Whiplash is not a film about music",
    category: "world",
    date: "August 2026",
    image: "",
    review: [
      "The drumming is brilliant, but Whiplash is about the story we tell ourselves to justify what we give up. The mentor is a monster and the student wants to be one; the film never lets either off the hook.",
      "By the final sequence I was gripping the armrest. It is a great ending and a horrible one, and I think that is exactly right.",
    ],
  },
];
