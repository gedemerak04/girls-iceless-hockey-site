/* ============================================================
   LEAGUE SETTINGS — the only file a board member should edit
   by hand. Day-to-day changes (games, scores, announcements,
   key dates) go in the Google Sheet, not here.
   ============================================================ */
window.GIHA = {
  // Season phase drives the home page button and banner:
  // "offseason" | "registration" | "season" | "complete"
  phase: "registration",
  nextSeason: "2027",
  earlyBirdFee: 110,          // dollars
  regularFee: null,           // set when the board decides
  email: "info@girlsicelesshockey.org",
  instagram: "https://www.instagram.com/girlsiceless",
  facebook: "https://www.facebook.com/girlsicelesshockey",

  // Stripe (or Square) Payment Link for registration. Card numbers
  // never touch this site; families pay on the hosted checkout page.
  paymentLink: "",

  // Google Sheet tabs, each published as CSV
  // (File > Share > Publish to web > choose tab > CSV). Leave blank
  // to use the built-in sample data.
  sheets: {
    games: "",          // Grade, Date, Time, Gym, Home, Away, HomeScore, AwayScore
    announcements: "",  // Message, Start, End
    dates: ""           // Event, Date, Notes
  },

  // Leagues with no standings table (high school uses a weekly blind draw)
  noStandings: ["High School"],

  grades: ["1st/2nd", "3rd/4th", "5th/6th", "7th/8th", "High School"],

  teams: {
    "Barracuda":   "#ffc72c",
    "Wolf Pack":    "#f06aa9",
    "Firebirds":    "#0e9aa7",
    "Road Runners": "#2463d1",
    "Monsters":     "#7a3fc4",
    "Phantoms":     "#b0125f"
  },

  gyms: {
    "Lake Villa Township Hall": "37850 Rte 59, Lake Villa, IL 60046",
    "Grass Lake School":        "26177 W Grass Lake Rd, Antioch, IL 60002",
    "Palombi Middle School - Old Gym": "133 McKinley Ave, Lake Villa, IL 60046",
    "Palombi Middle School - New Gym": "133 McKinley Ave, Lake Villa, IL 60046"
  }
};
