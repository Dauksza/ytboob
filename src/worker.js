import { DurableObject } from "cloudflare:workers";

const featuredVideo = {id:"ItR7drqsBzU", start:928};
const curatedVideos = [
  ["LOmgwJhVDEg", "Standing Yoga Stretch | 10-Minute Full Body Reset"],
  ["2dn-mcgyC8s", "7 Minute Morning Meditation | Stillness to Start Your Day."],
  ["E9AwOaDbclg", "Halloween Yoga | A Red Riding Hood Adventure"],
  ["BIx5X9c9B_g", "30 Day yoga flow series EMPOWER starts today... and it's not too late to join in the hot sweaty fun."],
  ["3OsBElyha7Y", "Sleep Better Tonight | 10-Minute Bedtime Flow"],
  ["R0__e0QTtQw", "Nervous System Reset | 10 minute yoga practice"],
  ["2vuertFraQI", "25 min Intermediate Yoga Flow - Deepen Your Practice"],
  ["uHfexadxdXI", "15 min Evening Yoga - Wind Down & Stretch Before Bed"],
  ["6o4rwGqxzWs", "20 Min. Full Body Stretch with Piano Music | Melt away Stress & Tension"],
  ["aGcwjh4kETQ", "20 Min. Daily Yoga Stretch | Full Body Routine for All Levels"],
  ["qxIw2jGSiQQ", "15 Min. Yoga Morgenroutine | Dein perfekter Start in den Tag (auch für Anfänger)"],
  ["ni-3HCfAUnk", "12 Min Back Pain Relief Stretch | Release Tension & Feel Better Instantly"],
  ["oIBjTOFVKSE", "Yoga zum Entspannen | Nervensystem beruhigen & Stress loslassen | 30 Min. CALM DOWN YOGA"],
  ["uaWBg9mPDVE", "Yoga Ganzkörper Flow | Unterkörper stärken & Wirbelsäule mobilisieren | 45 Min. ROOT TO RISE"],
  ["VW4d7Lqoz8Q", "20 Min. Pilates Workout for Better Posture | Daily Routine for a Strong Back & Healthy Spine"],
  ["jZ3RMlKU5rE", "10 Min. Pilates Inner Thighs Workout | Lean & Strong Legs for all Levels"],
  ["M5JYsdvygxI", "15 Min. Pilates Booty Workout | Toned & Round Butt without Equipment (no squats)"],
  ["f-vouCZ5FUg", "10 Min. Pilates Abs & Core Workout | Daily Burn for all Levels"],
  ["SPEBWOFleOI", "20 Min. Pilates for Beginners | Full Body Workout for everyday (No Equipment)"],
  ["SAKuq1a1ZKg", "Geführte Meditation für Innere Ruhe & Stressabbau | Entspannung für jeden Tag ✨"],
  ["e01Lfv0CD6k", "20 Min. Yoga Ganzkörper Flow 🇬🇷 | Kraft, Beweglichkeit, Balance | Mittelstufe & sportliche Anfänger"],
  ["4pfCBO3BGvg", "10 Min. Daily Mobility Routine for all Levels | Do this Stretch every day (to stay flexible)"],
  ["LziFPT6BqNA", "Yoga Slow Flow | Hüften öffnen, Ruhe finden & ganzheitlich wohlfühlen | 30 Min."],
  ["DN7HvEGSt10","The BIGGEST Bikini Haul Ever!"],
  ["5KBxNXFpPr0","SUMMER SWIM Try On with Cupshe | Midsize Curvy Size 8–10"],
  ["HvyiwOFhI80","BIKINI TRY ON HAUL 2025 | My Favorite Swimsuits for Summer"],
  ["CmNhv1nC4aU","MINI SKIRT TRY ON HAUL | Lauren Alexis"],
  ["TbKBa7hr-W0","LEATHER MINI SKIRT TRY ON HAUL | Lauren Alexis"],
  ["rdernrQLHRc","PINK MINI SKIRTS TRY ON HAUL | Lauren Alexis"],
  ["n3J2AfAXzfk","Mini Skirt Try On Haul | Cute Outfit Ideas & Styling"],
  ["qHh4spRvAE0","YOGA OUTFITS TRY ON HAUL | Lauren Alexis"],
  ["b1H3xO3x_Js","Full Body Flow | 20-Minute Yoga Practice"],
  ["4TLHLNX65-4","Yoga Flow For Beginners | Intro To Flow"],
  ["s7ryIG-GQr8","Anytime Unwind | Full Yoga Practice"],
  ["PeWuJY7J2Gs","Flow Into Stillness | 30 Minute Yoga Practice"],
  ["x18YTw4xaKk","Stress Buster | 10-Minute Yoga for Instant Stress Relief"],
  ["03JnAr5HsMc","Sexy Summer 2023 Bikini Haul"],
  ["iISi2gagNlY","Cupshe Black Friday Bikini Try on Haul!"],
  ["FuTivMf2yQs","Red Bikini Try On Haul!"],
  ["Iag3alFdaGo","Blue Bikini Try On Haul!"],
  ["VuIf1qJ0_k4","Blackbough Swim Try on Haul!!!"],
  ["4MA43U8FuRM","Trying on Bikinis From ColorSuperSwim!"],
  ["bCfsBu20KeE","Vitae Apparel Active + Swimwear Try on Haul!!"],
  ["gW-X9ar2fpY","Cupshe Blue Bikini Try on Haul!!"],
  ["uNnAKkFJuGc","Trendy Summer 2025 Bikini Haul!"],
  ["5pgN-bYdmJ0","Massive Affordable Bikini Try On Haul!"],
  ["BUQe3XEPpDo","CUPSHE Swimwear Try-On Haul | Kelly’s Life"],
  ["UXdUhDu9s0U","Bikini Try On Haul With Fashion Nova Curve | Lauren Sangster"],
  ["A-xVnykIbhk","Mini Skirt Try On Haul | Burch Twins"],
  ["Eow-2jZUmR4","Mini Skirt & Dress Try On Haul | Lauren Burch"],
  ["WFFXQDV7Cog","Mini Skirt Try On Haul | Lauren Alexis"],
  ["3NsXO4kgF5o","Skirt and Dress Try On Haul | Unzzy Store | Lauren Burch"],
  ["IivoFC_U5gY","Mini Skirt & Stockings Try On Haul | Lauren Alexis"],
  ["jpOnRV5ws3c","Short Skirts Try On Haul"],
  ["xnxlB5YoDcY","Luxury Fashion Try-On Haul | Designer Skirt Edition"],
  ["C3XY67hXAIY","Mini Skirt Try On Haul | Julia Burch"],
  ["WltkvVB_lfM","Power And Balance | 30-Minute Yoga Practice"],
  ["icfwMWYDeac","Yoga To Shift Perspective | 20-Minute Yoga Flow"],
  ["Cl3-Ebtefss","Yoga For Anxiety and Overthinking | 20 Minute Practice"],
  ["7ZQr_Um3Wlk","Yoga For Tight Hamstrings & Lower Back | Yoga With Adriene"],
  ["2IcWJobNDck","Morning Mobility Yoga | Wake Up and Stretch!"],
  ["arydjHTU0iE","Mountain Flow - Hands Free Yoga Practice"],
  ["v7AYKMP6rOE","Yoga For Complete Beginners - 20 Minute Home Yoga Workout!"],
  ["Ho9em79_0qg","Yoga For Hips & Lower Back Release | Yoga With Adriene"],
  ["v7SN-d4qXx0","Bedtime Yoga | 20 Minute Bedtime Yoga Practice | Yoga With Adriene"],
  ["LqXZ628YNj4","Morning Yoga Flow | 20-Minute Morning Yoga Practice"],
  ["Sxddnugwu-8","Yoga For Depression - Yoga With Adriene"],
];

// Preserve submitted embed links during storage outages. Stored titles take precedence.
const submittedVideoIds = [
  "rZB9DW4KvZQ", "fZ6qDllI0WA", "JiybCRed4Q8", "m7IjiYMZnJI", "yTGD3tjyFMY", "yVMpt3WFkf8",
  "14bM1Kos7f0", "Pr56oryZ4U8", "-kuoc0AAoRY", "gYyIwM6-zeQ", "SiFJykCRtA4", "8dvwe3nqrho",
  "LWZNgczcIFg", "5ra7Smr8mqc", "DnIvoRR0S-8", "YB-0casN0IE", "TXjvhEcL6ek", "P9QWdn9C0cs",
  "U2nJ3l8aKV0", "Whne2kfTjCk", "kdlIFHmxSH4", "iQkvAvV_GC0", "75qXn3TCqfU", "ZmDVDsG6MZg",
  "LMSh71qYw8Q", "4LCVtZ57OW8", "C1w9uY0BdnA", "om8CElxj9HQ", "m4oDHFdi-_0", "seggUWNVRh8",
  "F8vnaRiF_-U", "TffX_lWZDQg", "UBBShK15KGg", "G_a1zWhlcmU", "de6KnrB3_HQ", "PyXyfg-cndI",
  "YxOgl3SIj9c", "LYqZ1RFSHQk", "TebS8-V6nqw", "hFCh9GDYP0U", "OzDvMaR20_w", "0omkz6DYF34",
  "Zs5E32k3kl0", "oKnfTr_zDS0", "gpCV82rc1R0", "RuFGmrh4c3g", "5zClWYyw5a8", "Ooaah_XCjPs",
  "4ojuCJ2C34c", "cA9Nyo_tLWc", "0S24P-adwSU", "FKACtgzds0g", "dU1t_JAi-xQ", "pIFqtQzmbZw",
  "9MCHjfNxnx4", "TNjrml8cJ2w", "CouyAHQdfXE", "q85hu7rmCMo", "3whXmIfFS-M", "UihPUFZQ_vM",
  "dnGMSP8WBEk", "JspwdFU8UZQ", "jCLbJIj0tEg", "mCKu9s0PVis", "WAeD6ZuYXAc", "Gzsb_otQd0w",
  "dkI9oh8datU", "UWYelb7GW6k", "LaAwBy69UfM", "6lZKHH1bL1A", "Qyf7XPz5iUY", "BmyqDV-CAws",
  "sA_NJL8SMHo", "pPF4kuBiXU4", "KurcGCGbaSc", "z5PgnvVGF-c", "hf1sW8cFisA", "K7wF_lBY4RQ",
  "b3p-qdcRjes", "7lFhhS4V0nc", "6nWQ4DJphnI", "OO401sswT6c", "iZUlrQKpuEg", "5-2Z6rex4eo",
  "FFCTq4LJUt8", "QGWlRzQ-2zw", "W2YscoAEW3s", "ZiXLhKVS5mc", "Qpf90cB7Kh4", "a48OLq3hsKg",
  "Tm8JlMS5zes", "hXunjp_CGu0", "42kAsuY5LXA", "0MloXVU7GKs", "Cko3-h7gBnw", "Wcztr6-ZODc",
  "Cj6VC9naMeU", "f3HhfG9GHF4", "GPZNXB16ZpI", "H8PVS0PsV7U", "6bmzWpkQNqw", "0oN6tQ32IUQ",
  "7ByAAJORZk4", "qxSjtWhPujE", "CvjqsBvz4io", "X77gC-wOF2w", "tz_pxW3DIew", "66vixOtKOjY",
  "4xeKbFWQqYs", "rJH9vrhshfs", "msZhUQ-IKD8", "ttFo3zgmFz8", "GnNpgeyCwGk", "eTY_hCTmI98",
  "GO78CIhyOf4", "xXrGrsvR3wo", "F0h7w4rhB5E", "wU9K2_IH8mM", "J2HejJs8Hgc", "X6XvWRCW63k",
  "z1K5HD0ywsE", "PgDqvUxDcgA", "VTV6lZS3Sow", "QMXfqThHI9Y", "zwaCh1xgdcQ", "amzhy0eAzyY",
  "xHDoX8Xnvwk", "yDSqBCXl-rc", "Rhnf-xTonYQ", "6V8w16yTxGY", "J4Xew9IH2lw", "NSeinb4M4cA",
  "SKrS9aYJWrY", "cWUHLnz2Nco", "LoAGxXOQ2ao", "u1Dm8V7l-kI", "SjwqYKdqP0M", "hXeuDDILRTY",
  "gSTCXKETQlo", "QDPV-2YCdNU", "PI4tp8j_oR8", "BOc6mgL3wys", "Vwc8gk3C3EQ", "NZFhxLJaEwg",
  "62zKat43ieg", "tmlMYzUY0K4", "36wIcantheQ", "caGTcbt6qHA", "VWbXzvJ1dJs", "HwJVS7mPKTQ",
  "ITBNmArT-Lo", "f7gKneuhVPc", "8WttoeNMrbs", "VtN-GIHdkC4", "A33BSuMuG-k", "48oKtmk3QLI",
  "phCWiBoWc3M", "NWnak30pxZA", "IFfAtqVxwLE", "qkXh1IpeogI", "93HDe-eQ36Y", "UNFDAWRdjkA",
  "Tc3ia6VwlEQ", "_1APdSfgWM8", "1Zg9Xx5Yhqg", "R5tvGNYNFak", "Air2qToJEp4", "-MnG-voSROI",
  "UFyivGYCYdg", "V8bdlN9eSPk", "PviHNcZ5t5Q", "j73EOhnd6Fk", "9tZJOB2wlsY", "Tw-pwHw9IKA",
  "xQGbZtmV8As", "dyyrLDTXUPw", "d3dUhwwUynA", "VEUTslk4VBQ", "GoCcstamsn0", "BXu2ooWdzp4",
  "J_pq1-4VYKE", "-03MkTg5jJI", "_2o07RK9JcY", "bMv5HlGhyLc", "DYCEFX1iLV8", "RChX7yxg2tY",
  "iFxpwAO0US4", "v7QrevbEf3c", "5la4CeRUJD0", "FQl3os6cKdI", "mDocfmKXl3A", "rIpgKHA7lBg",
  "F7Z3l0GYw-U", "6qypaI9mBeY", "2Pr3PcS6UW8", "AdaToctB6tE", "PTrFElnZK9o", "J4qRHH29I3w",
  "8Uokq4KtO4Q", "uh6-nKTAGBc", "02dehbneuyw", "IbRgl0ECrnk", "EgVFiF0cU4k", "gjkQh2_MrmM",
  "5zV2tKuwNdA", "xLpebaSMeyA", "hbqHhrSs9vw", "ioRoxbrHtFE", "veRasGmMpi0", "y3rjngFtAIE",
  "N4yemwxS6kw", "EhdsnE0BR7s", "8KG1T5m6-xo", "2xpw_deFgvI", "ZvIAgnK111k", "bfCIvuoCJFY",
  "_DpBk7iyuAg", "9Edh7xPhLmo", "Yxr_BeGykHA", "u81zHKNPOiM", "xR-Kz1Nqrr4", "qaBKjZ9w5HE",
  "kcUz8PNwTdQ", "pOqKp8LNzzQ", "rh3edEw7-xk", "_0bDgBX9zI4", "pfuP8zbV-80", "9wUXr0fR5jg",
  "8gw8MN1FjRY", "gHVhosU2QOY", "g-TrvW1xBbc", "pgTvvDaAonE", "p2r_8l1c2nQ", "AA5onIY2AZY",
  "H19jByxrqlw", "-nkkUZ6e3jM", "KTsyMBEXTPA", "fdbaN_EEKJU", "TVSWqJWZkUo", "_1V1FjLGYfo",
  "PCpTQLeuzAM", "PH6WDIjKMuc", "AOc0KbFHkr4", "dvh_332hedE", "QeFOdosv7s4", "cdmIMHJFCbw",
  "WqAZ0QM2C70", "I7QuzlvkU7s", "YizJLtvwPGc", "1oj9nMJB1ik", "WEI4TGrgZfU", "Rr4FgSmwdDA",
  "a9KXFV2e6kA", "FxRJg-3U66s", "vi5CnqhxKPE", "ZPdvwooKkHE", "Dfbbu0bMbBU", "YAxJOQTn0kU",
  "-Wtc828gEu4", "QKF7J_DDfS4", "cGZWJ6R09Bk", "nNkBECqs5kU",
];
for (const id of submittedVideoIds) curatedVideos.push([id, "Community video · " + id]);

// Source-linked instructional yoga and non-explicit swimwear reviews, December 2026.
// Creator source lists: yogawithadriene.com/breath-a-30-day-yoga-journey/ and /home-30-days-of-yoga/.
curatedVideos.push(...[
  [
    "ZSIp00SewO8",
    "BREATH Yoga · Day 1: Invite · Yoga With Adriene"
  ],
  [
    "GaL3YF1vY2k",
    "BREATH Yoga · Day 2: Arrive · Yoga With Adriene"
  ],
  [
    "hJjqx6YlcWs",
    "BREATH Yoga · Day 3: Anchor · Yoga With Adriene"
  ],
  [
    "-rjYMUNJsO0",
    "BREATH Yoga · Day 4: Listen · Yoga With Adriene"
  ],
  [
    "jWMtgM_8jAE",
    "BREATH Yoga · Day 5: Replenish · Yoga With Adriene"
  ],
  [
    "aAVOdXvdtk8",
    "BREATH Yoga · Day 6: Burn · Yoga With Adriene"
  ],
  [
    "uxWJRKyUNZo",
    "BREATH Yoga · Day 7: Synchronize · Yoga With Adriene"
  ],
  [
    "18oXIcsTpUY",
    "BREATH Yoga · Day 8: Snuggle · Yoga With Adriene"
  ],
  [
    "JAOUZR3Jw3E",
    "BREATH Yoga · Day 9: Balance · Yoga With Adriene"
  ],
  [
    "upiiNyibfF0",
    "BREATH Yoga · Day 10: Connect · Yoga With Adriene"
  ],
  [
    "hmUAQIxZwXw",
    "BREATH Yoga · Day 11: Flow · Yoga With Adriene"
  ],
  [
    "5sTZMSGurlg",
    "BREATH Yoga · Day 12: Drop · Yoga With Adriene"
  ],
  [
    "_O0z9EBEO6g",
    "BREATH Yoga · Day 13: Feel · Yoga With Adriene"
  ],
  [
    "PVJtNPVq26Q",
    "BREATH Yoga · Day 14: Space · Yoga With Adriene"
  ],
  [
    "uZ0J5Sj_0Yw",
    "BREATH Yoga · Day 15: Enter · Yoga With Adriene"
  ],
  [
    "mnw2-SUbcCI",
    "BREATH Yoga · Day 16: Discipline · Yoga With Adriene"
  ],
  [
    "sqbavY4lOyI",
    "BREATH Yoga · Day 17: Explore · Yoga With Adriene"
  ],
  [
    "RfJseP0-Tys",
    "BREATH Yoga · Day 18: Center · Yoga With Adriene"
  ],
  [
    "z0q2K-ot_R4",
    "BREATH Yoga · Day 19: Strength · Yoga With Adriene"
  ],
  [
    "_aCNiRAyOlI",
    "BREATH Yoga · Day 20: Pause · Yoga With Adriene"
  ],
  [
    "iTvFko3tOKY",
    "BREATH Yoga · Day 21: Control · Yoga With Adriene"
  ],
  [
    "T1VJBw0vL_Q",
    "BREATH Yoga · Day 22: Renew · Yoga With Adriene"
  ],
  [
    "mfjo2dCuU9s",
    "BREATH Yoga · Day 23: Dedicate · Yoga With Adriene"
  ],
  [
    "d1jKp2mZkSQ",
    "BREATH Yoga · Day 24: Rejuvenate · Yoga With Adriene"
  ],
  [
    "DRNdD9c7HMc",
    "BREATH Yoga · Day 25: Love · Yoga With Adriene"
  ],
  [
    "jc27Unjv_tM",
    "BREATH Yoga · Day 26: Expand · Yoga With Adriene"
  ],
  [
    "-j9o8sxTnbs",
    "BREATH Yoga · Day 27: Heal · Yoga With Adriene"
  ],
  [
    "ZvX-N5c0pVA",
    "BREATH Yoga · Day 28: Trust · Yoga With Adriene"
  ],
  [
    "_j0zxr9RZwM",
    "BREATH Yoga · Day 29: Believe · Yoga With Adriene"
  ],
  [
    "TVwyEtS_7OQ",
    "BREATH Yoga · Day 30: Begin · Yoga With Adriene"
  ],
  [
    "--jhKVdZOJM",
    "HOME Yoga · Day 1: Recognize · Yoga With Adriene"
  ],
  [
    "UcZ3O1e0ejA",
    "HOME Yoga · Day 2: Intend · Yoga With Adriene"
  ],
  [
    "ejDUxMbsjOo",
    "HOME Yoga · Day 3: Awaken · Yoga With Adriene"
  ],
  [
    "8PO95Jy8LUQ",
    "HOME Yoga · Day 4: Activate · Yoga With Adriene"
  ],
  [
    "NVeNMX8WDeQ",
    "HOME Yoga · Day 5: Soften · Yoga With Adriene"
  ],
  [
    "qIWOSQZAvTo",
    "HOME Yoga · Day 6: Ignite · Yoga With Adriene"
  ],
  [
    "iQKrWQB_Mi4",
    "HOME Yoga · Day 7: Stretch · Yoga With Adriene"
  ],
  [
    "b5fxInaetEQ",
    "HOME Yoga · Day 8: Heal · Yoga With Adriene"
  ],
  [
    "sT5OAAYPHkc",
    "HOME Yoga · Day 9: Inquire · Yoga With Adriene"
  ],
  [
    "VPMqn8OJii8",
    "HOME Yoga · Day 10: Ground · Yoga With Adriene"
  ],
  [
    "m0PAyp7QM1M",
    "HOME Yoga · Day 11: Dig · Yoga With Adriene"
  ],
  [
    "E_Xxqv_tBgU",
    "HOME Yoga · Day 12: Nurture · Yoga With Adriene"
  ],
  [
    "9DlVaq_-KjA",
    "HOME Yoga · Day 13: Grow · Yoga With Adriene"
  ],
  [
    "A2I-G651IQg",
    "HOME Yoga · Day 14: Return · Yoga With Adriene"
  ],
  [
    "aU0KYsCTbyM",
    "HOME Yoga · Day 15: Reset · Yoga With Adriene"
  ],
  [
    "8KrY1ePvguw",
    "HOME Yoga · Day 16: Savor · Yoga With Adriene"
  ],
  [
    "LGEMzfXfj-g",
    "HOME Yoga · Day 17: Synchronize · Yoga With Adriene"
  ],
  [
    "79gRqVTtTK0",
    "HOME Yoga · Day 18: Believe · Yoga With Adriene"
  ],
  [
    "cQQvsEUlhfM",
    "HOME Yoga · Day 19: Balance · Yoga With Adriene"
  ],
  [
    "Dh5oLHetZ1Y",
    "HOME Yoga · Day 20: Still · Yoga With Adriene"
  ],
  [
    "O8BlybmA9SU",
    "HOME Yoga · Day 21: Boost · Yoga With Adriene"
  ],
  [
    "mdsZzKK19Ko",
    "HOME Yoga · Day 22: Stir · Yoga With Adriene"
  ],
  [
    "-1jGG62K0Dk",
    "HOME Yoga · Day 23: Focus · Yoga With Adriene"
  ],
  [
    "jQPraKYoH54",
    "HOME Yoga · Day 24: Uplift · Yoga With Adriene"
  ],
  [
    "ZZ7ID_-8OkY",
    "HOME Yoga · Day 25: Unwind · Yoga With Adriene"
  ],
  [
    "O0gD1v8ob-s",
    "HOME Yoga · Day 26: Keep · Yoga With Adriene"
  ],
  [
    "tYfg3x9oFgo",
    "HOME Yoga · Day 27: Integrate · Yoga With Adriene"
  ],
  [
    "Lnvt4jj9Ajg",
    "HOME Yoga · Day 28: Nourish · Yoga With Adriene"
  ],
  [
    "xAc-c7-suRc",
    "HOME Yoga · Day 29: Intuit · Yoga With Adriene"
  ],
  [
    "4VSqbSCcvuU",
    "HOME Yoga · Day 30: Journey · Yoga With Adriene"
  ],
  [
    "1VM3a2ojlEM",
    "30 min beginner yoga: gentle stretch and flow · Yoga with Kassandra"
  ],
  [
    "oBu-pQG6sTY",
    "30 Days of Yoga · Day 1: Ease Into It · Yoga With Adriene"
  ],
  [
    "ii-Qj5-jsdg",
    "TRUE Yoga · Day 1: Motive · Yoga With Adriene"
  ],
  [
    "WsSClYV6pBA",
    "DEDICATE Yoga · Day 2: Foundation · Yoga With Adriene"
  ],
  [
    "gCUfKcuxa5c",
    "Bikini swimwear try-on haul · Stephanie Cooks"
  ],
  [
    "MJq_bSwE3ns",
    "Swimwear and bathing suit haul and review 2026 · Helena Ryan"
  ],
  [
    "ME15KeEfghE",
    "Swimwear try-on haul"
  ]
]);

// Keep the first built-in title when submitted IDs overlap curated entries.
// Additional indexed public yoga classes and swimwear fit reviews.
curatedVideos.push(...[
  [
    "yg0bm_KGYcA",
    "20-minute yoga and Pilates fusion · Yoga with Kassandra"
  ],
  [
    "jBIo5yCt__E",
    "30-minute beginner yoga flow · Yoga with Kassandra"
  ],
  [
    "-RjQrXNdvPI",
    "10-minute morning flexibility yoga · Yoga with Kassandra"
  ],
  [
    "Xtc57FydKSM",
    "20-minute full-body vinyasa yoga · Yoga with Kassandra"
  ],
  [
    "bcl0G_HqjFs",
    "15-minute evening yoga for relaxation · Yoga with Kassandra"
  ],
  [
    "ITRvSHLcwis",
    "20-minute full-body morning yoga · Yoga with Kassandra"
  ],
  [
    "gneXT7f3V5M",
    "15-minute gentle neck and shoulder yoga · Yoga with Kassandra"
  ],
  [
    "V5DjVzCCijI",
    "15-minute full-body yoga stretch · Yoga with Kassandra"
  ],
  [
    "44HtKnUI5dU",
    "30-minute gentle yoga for tired legs · Yoga with Kassandra"
  ],
  [
    "A83spinhZGs",
    "20-minute all-levels vinyasa yoga · Yoga with Kassandra"
  ],
  [
    "RIgB-LpWBKE",
    "30-minute morning yoga flow · Yoga with Kassandra"
  ],
  [
    "fUM0r-_zYKo",
    "10-minute morning yoga energy boost · Yoga with Kassandra"
  ],
  [
    "bgUUZVdPTdk",
    "30-minute deep-stretch yoga · Yoga with Kassandra"
  ],
  [
    "9n5EMxd1eco",
    "20-minute morning yoga sun salutations · Yoga with Kassandra"
  ],
  [
    "kq-UQWErr1o",
    "10-minute morning yoga intention practice · Yoga with Kassandra"
  ],
  [
    "4pR1rzpU1_s",
    "30-minute gentle stress relief yoga · Yoga with Kassandra"
  ],
  [
    "7IJmT1G69AM",
    "15-minute neck and shoulder yoga release · Yoga with Kassandra"
  ],
  [
    "2_Z8usjTflU",
    "30-minute yoga Pilates fusion · Yoga with Kassandra"
  ],
  [
    "lJUAPGeLrl0",
    "15-minute peaceful morning yoga · Yoga with Kassandra"
  ],
  [
    "S6PQeVpmSfY",
    "30-minute gentle flexibility yoga · Yoga with Kassandra"
  ],
  [
    "102qo93kWDg",
    "10-minute hands-free morning yoga · Yoga with Kassandra"
  ],
  [
    "aA9EI3NKUS4",
    "Full-body flexibility yoga · Yoga With Adriene"
  ],
  [
    "oqqcuzv0wJ4",
    "Yoga for healthy feet · Yoga With Adriene"
  ],
  [
    "eQeNhnAHXP4",
    "Yoga for posture, chest and shoulders · Yoga With Adriene"
  ],
  [
    "eHhPe_eiCiA",
    "Grounding morning yoga · Yoga With Adriene"
  ],
  [
    "g6DdOHaAmSQ",
    "Gentle 10-minute morning yoga · Yoga With Adriene"
  ],
  [
    "nrqH_qyBMLk",
    "Gentle yoga for tight hips · Yoga With Adriene"
  ],
  [
    "rPcBPTrPsgU",
    "Yoga for overstimulation · Yoga With Adriene"
  ],
  [
    "a-sZbOfau6c",
    "Yoga for people who sit all day · Yoga With Adriene"
  ],
  [
    "9SbbL2ghoXY",
    "CUPSHE swimwear haul and fit review · Jamie Leigh Gagnon"
  ],
  [
    "JCFfIih_dGQ",
    "CUPSHE vacation swimwear haul and fit review · Beatrice Hannan"
  ]
]);

// Carry forward prior reviewed candidate links; live embed status is not independently verified.
curatedVideos.push(...[
  [
    "reZZP3f01Oc",
    "MOVE yoga journey introduction · Yoga With Adriene"
  ],
  [
    "tLcHTdzykgk",
    "MOVE yoga day 1: Here · Yoga With Adriene"
  ],
  [
    "MKuZOwYukho",
    "7-minute pre-run yoga · Yoga With Adriene"
  ],
  [
    "vhLbp8ibmEE",
    "7-minute post-run yoga · Yoga With Adriene"
  ],
  [
    "0hTllAb4XGg",
    "Runner's yoga · Yoga With Adriene"
  ],
  [
    "Fgz7Ikf7ATk",
    "Yoga for runners: warm-up sequence · Yoga With Adriene"
  ],
  [
    "nzCMptGGZt8",
    "Yoga for runners: cool-down sequence · Yoga With Adriene"
  ],
  [
    "LTe3CO7Vtxs",
    "Pyramid pose: yoga foundations · Yoga With Adriene"
  ],
  [
    "AF9d2Icl4fA",
    "Yoga stretch · Yoga With Adriene"
  ],
  [
    "ea4MF7IqILA",
    "Yoga for the feet · Yoga With Adriene"
  ],
  [
    "0pbuvhbg7po",
    "Grounding into gratitude yoga · Yoga With Adriene"
  ],
  [
    "2137wAXvufE",
    "Yoga for tired legs · Yoga With Adriene"
  ],
  [
    "-Mirm7LKvKk",
    "Yoga for hamstrings · Yoga With Adriene"
  ],
  [
    "hJbRpHZr_d0",
    "Yoga for anxiety and stress · Yoga With Adriene"
  ],
  [
    "jsLAc-2y0bE",
    "Gentle 25-minute morning yoga · Yoga With Adriene"
  ],
  [
    "plL13JF5BHA",
    "Yoga for runners: physical and mental stamina · Yoga With Adriene"
  ],
  [
    "V_ZLiTLCdXs",
    "15-minute quad release yoga · Yoga With Adriene"
  ],
  [
    "BiWDsfZ3zbo",
    "12-minute wind-down yoga · Yoga With Adriene"
  ],
  [
    "xLS9uQQQyB0",
    "6-minute relaxing yoga · Yoga With Adriene"
  ],
  [
    "VpW33Celubg",
    "10-minute restorative yoga · Yoga With Adriene"
  ],
  [
    "qiKJRoX_2uo",
    "7-minute yoga for stress relief · Yoga With Adriene"
  ],
  [
    "Ba0fweKUwIc",
    "Calming yoga · Yoga With Adriene"
  ],
  [
    "RQyX48NtDrQ",
    "Introduction to yin yoga · Yoga With Adriene"
  ],
  [
    "_OQEIiZLY-0",
    "Legs up the wall: yoga foundations · Yoga With Adriene"
  ],
  [
    "8VwufJrUhic",
    "Alternate nostril yoga breathing · Yoga With Adriene"
  ],
  [
    "XOTGz-1vizY",
    "Bedtime yoga sequence · Yoga With Adriene"
  ],
  [
    "LI9upn4t9n8",
    "7-minute bedtime yoga · Yoga With Adriene"
  ],
  [
    "Enz98dDXQfY",
    "Movement medicine: calming yoga · Yoga With Adriene"
  ],
  [
    "zJOCGSwB8v4",
    "25-minute wind-down yoga · Yoga With Adriene"
  ],
  [
    "FXPGuNU-BYA",
    "Vin yin: relax and flow yoga · Yoga With Adriene"
  ],
  [
    "au4g9pWygJY",
    "15-minute morning yoga stretch · Yoga With Bird"
  ],
  [
    "GULWyxdhpmI",
    "10-minute morning yoga stretch · Yoga With Bird"
  ],
  [
    "lT_dNUpDvUE",
    "20-minute full-body yoga to recharge · Yoga With Bird"
  ],
  [
    "98rmMgBwJXE",
    "20-minute everyday yoga flow · Move With Nicole"
  ],
  [
    "wtVyZmHnlxM",
    "30-minute Pilates workout for beginner to moderate levels · Move With Nicole"
  ]
]);

// Additional public creator-linked fitness and fashion uploads; availability may change.
curatedVideos.push(...[
  [
    "AFrWtw7YNlA",
    "DEDICATE Yoga day 0: Introduction · Yoga With Adriene"
  ],
  [
    "IHkpIh7nj3M",
    "DEDICATE Yoga day 1: Discern · Yoga With Adriene"
  ],
  [
    "vPgfotShE5s",
    "DEDICATE Yoga day 3: Observe · Yoga With Adriene"
  ],
  [
    "d7pxa4A5kX8",
    "DEDICATE Yoga day 4: Feel · Yoga With Adriene"
  ],
  [
    "VEPOOMwpu4g",
    "DEDICATE Yoga day 5: Flow · Yoga With Adriene"
  ],
  [
    "vOjzbNAaNaU",
    "DEDICATE Yoga day 6: Core · Yoga With Adriene"
  ],
  [
    "BB9dJrLazBQ",
    "DEDICATE Yoga day 7: Surya · Yoga With Adriene"
  ],
  [
    "lHwYuOWiGBI",
    "DEDICATE Yoga day 8: Meditate · Yoga With Adriene"
  ],
  [
    "gYYk16l6FmE",
    "DEDICATE Yoga day 9: Divine · Yoga With Adriene"
  ],
  [
    "mMd9CGIhqDY",
    "DEDICATE Yoga day 10: Expand · Yoga With Adriene"
  ],
  [
    "5_5q_vIgPkA",
    "DEDICATE Yoga day 11: Courage · Yoga With Adriene"
  ],
  [
    "3kou4Oilgc4",
    "DEDICATE Yoga day 12: Curate · Yoga With Adriene"
  ],
  [
    "an4YPhQKrw0",
    "DEDICATE Yoga day 13: Space · Yoga With Adriene"
  ],
  [
    "yilBM-v5lho",
    "DEDICATE Yoga day 14: Grace · Yoga With Adriene"
  ],
  [
    "fBRd9-PoVDU",
    "DEDICATE Yoga day 15: Reveal · Yoga With Adriene"
  ],
  [
    "mcOVayjqVFE",
    "DEDICATE Yoga day 16: Dulce · Yoga With Adriene"
  ],
  [
    "xDr-czC0PE4",
    "DEDICATE Yoga day 24: Balance · Yoga With Adriene"
  ],
  [
    "aJKN6lg9pHA",
    "DEDICATE Yoga day 28: Dedicate · Yoga With Adriene"
  ],
  [
    "nCHgh0HfFC0",
    "TRUE Yoga day 2: Trust · Yoga With Adriene"
  ],
  [
    "bsuMjccUA4A",
    "TRUE Yoga day 3: Stretch · Yoga With Adriene"
  ],
  [
    "ZR9AlxBkpHg",
    "TRUE Yoga day 4: Floor · Yoga With Adriene"
  ],
  [
    "2A0fxH7AqAU",
    "TRUE Yoga day 5: High · Yoga With Adriene"
  ],
  [
    "BIdiMg7r7S4",
    "TRUE Yoga day 6: Kindle · Yoga With Adriene"
  ],
  [
    "tmkZmRcmhhQ",
    "TRUE Yoga day 7: Salud · Yoga With Adriene"
  ],
  [
    "qmI_ygVOoLU",
    "TRUE Yoga day 8: Salve · Yoga With Adriene"
  ],
  [
    "cl5--sM3yAQ",
    "TRUE Yoga day 9: Open · Yoga With Adriene"
  ],
  [
    "AXu8klNl7aw",
    "TRUE Yoga day 10: Detox · Yoga With Adriene"
  ],
  [
    "6JTyRzegq1k",
    "TRUE Yoga day 11: Soften · Yoga With Adriene"
  ],
  [
    "sPueBjDLRq8",
    "TRUE Yoga day 12: Center · Yoga With Adriene"
  ],
  [
    "cNMCZGBquzI",
    "TRUE Yoga day 13: Strength and Harmony · Yoga With Adriene"
  ],
  [
    "FTo07ejsYoQ",
    "TRUE Yoga day 14: Listen · Yoga With Adriene"
  ],
  [
    "LLDhuUNTQbw",
    "TRUE Yoga day 15: Believe · Yoga With Adriene"
  ],
  [
    "nlUbK7uUnd4",
    "TRUE Yoga day 16: Self Love · Yoga With Adriene"
  ],
  [
    "COyq-InVLWA",
    "TRUE Yoga day 18: Surrender · Yoga With Adriene"
  ],
  [
    "6Mvm3g9PV8Q",
    "TRUE Yoga day 19: Thought · Yoga With Adriene"
  ],
  [
    "SZUf4PYXjUg",
    "TRUE Yoga day 24: Be Kind · Yoga With Adriene"
  ],
  [
    "Q1oJy3pWTyA",
    "Revolution yoga day 11: Align practice · Yoga With Adriene"
  ],
  [
    "n4tQ6eN3k5E",
    "Revolution yoga day 12: In Sync practice · Yoga With Adriene"
  ],
  [
    "BPobdbmzY9o",
    "Deep Core Yoga · Yoga With Adriene"
  ],
  [
    "RiDhzDhsQU8",
    "Yoga for Abdominal Wall · Yoga With Adriene"
  ],
  [
    "a83LhW_CX4g",
    "10-minute core yoga workout · Yoga With Adriene"
  ],
  [
    "rgeTSarKZ8c",
    "Yoga: Finding Your Center · Yoga With Adriene"
  ],
  [
    "ypbT6ctKdZI",
    "Moon practice yoga · Yoga With Adriene"
  ],
  [
    "tL5xfikyJgI",
    "Yoga for New Beginnings · Yoga With Adriene"
  ],
  [
    "HtSSMx-LbQ4",
    "Yoga to Slow Your Roll · Yoga With Adriene"
  ],
  [
    "aKsu112bzHE",
    "Yoga for Tension Relief · Yoga With Adriene"
  ],
  [
    "FvaE0KofQEA",
    "Healing Yoga Break · Yoga With Adriene"
  ],
  [
    "y2RcYo36boM",
    "20-minute express Pilates workout for beginner to moderate levels · Move With Nicole"
  ],
  [
    "dF2dXejdKHM",
    "20-minute Pilates core workout · Move With Nicole"
  ],
  [
    "TbYkJXqdUP0",
    "30-minute full-body beginner Pilates · Move With Nicole"
  ],
  [
    "ywzZXO-A7Pg",
    "30-minute Pilates for beginners · Move With Nicole"
  ],
  [
    "fTDtVGmJ_Jc",
    "CHANEL Fall-Winter 2025/26 ready-to-wear fashion show"
  ],
  [
    "WCnuqnEkPfM",
    "CHANEL Cruise 2025/26 fashion show: Lake Como"
  ],
  [
    "QALjeAXxDbY",
    "CHANEL Cruise 2024/25 fashion show"
  ],
  [
    "guedmbnJAZM",
    "Gucci Fall Winter 2025 fashion show"
  ]
]);

// Owner-supplied IDs, not independently verified for content or playback.
const ownerSubmittedIds = [
  "jucPp2qw4vY", "-vmWV_9yu5w", "MhJzsoCH9Wc", "q5eqtkZjjSw", "cjSXRwVz8O8", "dc7dsnqd_1U",
  "qOVI06Q3T5Q", "zcX-KHTfhfY", "fqDBTctBlms", "kMMFVGirbAo", "vgplnEhVRtY", "1P8rc5RnaYk",
  "OoFDG70A_ko", "1sDoEYKrRhA", "T0m7Jfmp3_M", "j1Akoh1rRhE", "a7SPvpW26QI", "FXx1BU3cLDE",
  "UQDeKLLxH6g", "9Nx6npjWFlQ", "MIWnrEVpYcs", "UC1T_9cSUh0", "7-_pThr7Ed0", "kV2lsdHlXOc",
  "aS3YZ9Xyy-o", "3JxkZXxvscE", "kq4PYYjP5Lg", "x0HFMRqBrjQ", "7vm8N2OeXJg", "X8eT4bA9USc",
  "3EMqreCZWGg", "b-Zulw4Rjak", "LkLSCgJnwAU", "hyaAMx3Ptjs", "WgTuDR2WipM", "JZk4nVeh1UU",
  "3rQwYeVcvu4", "Zusg8j6lVx0", "t5wrJzD54Sw", "RRlf0yILHYU", "ZerLQvTu44k", "bBk_BRAh1nc",
  "IIfyMOEg78s", "YHMHnFrqZ_E", "vnVRBFqhRjU", "qJ8uM19Za0Y", "pO6Wh6WEhuM", "J-_XYUlkPQ0",
  "90m5dq6TXZA", "IJMds3WzrZ8", "24Bzf3EZC34", "x26mV0T-9TE", "7CLJhP_6eg0", "-Bl6rvNPUaI",
  "NdztwsvJmJY", "baqISvsEJW8", "6TCZv3cvkNg", "SQGseIQUh1M", "R6W508uQCaw", "hSvd7rg7bqc",
  "W4wUKztApV0", "HaJjXJZOHiI", "J4ubQe6xvYk", "U-rBf7cIN9M", "czLWM3btIQU", "WEZgbUhFY0k",
  "H4wsOtDSkHU", "qC2ypxZBsZI", "mKAoflJ95LQ", "T5LjUQ9n0lg", "lxHmqyU2TSc", "fHXxqKxGjCk",
  "qocwZBQVvJc", "wB2UK8X3egw", "Pv7rqnTGjXE", "S_oMXunmB1M", "zcUK3s7I31E", "fYjk5Bz3R70",
  "aeQXaJSpNZw", "Gv7E8jEB6bA", "PasJld_oseQ", "jrdVrazWLI4", "va8ppsHZblk", "Zj_sjh8pS_w",
  "svSNCyfwVF8", "Jd7tD7yaZ-M", "P5myiyazLzk", "qkdI6PsF4xI", "jxwk9rne5_I", "P8bhLlYiEEQ",
  "hhKeo_ImvjE", "rSvMG28dPqk", "FwS8pT8YhXA", "IH7Szz9O8p0", "FbBaYfT3k_g", "DLbV44n-oBQ",
  "hHcPYI-wsl4", "gwC4woKcHls", "Av8lSCqXHHk", "wKTxesKG7Qo", "BzBLsMiLDFU", "jiVkJAy6jkE",
];
for (const id of ownerSubmittedIds) curatedVideos.push([id, "Unverified community video · " + id]);

// Additional owner-supplied IDs; content and playback unverified.
const additionalOwnerIds = [
  "lQUWzAI8CjI",
  "tGHvC7K9-eg",
  "dmXJXzSYr-Y",
  "tHm2fgr4FBQ",
  "QOMOdxGxi8U",
  "WtexvrDBTtI",
  "sjHN8WleMFw",
  "ZnkXCYOquZQ",
  "BOlftXKUB_M",
  "3lUf2aUz6bo",
  "Zue1Ffj8weQ",
  "luMk2FgskFI",
  "C5LT0lZ2aRg"
];
for (const id of additionalOwnerIds) curatedVideos.push([id, "Unverified community video · " + id]);

// Verified creator-channel additions (oldest to newest for the recent sort).
const officialVideoAdditions = [
["u5QbMDvSK3w","20 MIN MORNING YOGA FLOW || Yoga Flow To Stretch & Feel Good (Pregnancy Friendly)","Yoga"],
["NXtxjMjMs0Y","45 MIN FULL BODY WORKOUT || At-Home Intermediate Pilates (No Equipment)","Yoga"],
["V79hmrotg3A","You'll use this perspective idea all the time","Figure drawing"],
["-RO1pX5yaaA","How 4 Skills Let You Draw Anything","Figure drawing"],
["FCc5rdM40sY","A Closer Look at Whistler's Fire Wheel","Documentary"],
["yRIUy-st9Vc","25 MIN PILATES WORKOUT || Express Pilates With Weights (Intermediate)","Yoga"],
["pjAYCCxMvqg","Watercolour Owl for the Sketchbook 🦉","Figure drawing"],
["yA8jddCB6xg","Under the surface of Whistler's paintings 🔍","Documentary"],
["sNo703a7ZIo","Let's Make Perspective Intuitive & Stress Free","Figure drawing"],
["CR3fJewgA4w","Simeon Barclay on performance, memory and the Yorkshire Moors | Turner Prize 2026 Nominee","Documentary"],
["N8VeLWag2l0","Danny Boyle Taught Him How to Direct a Movie in ONE HOUR | Kevin Macdonald","Film"],
["DOiR9QRplNQ","The #1 Thing GREAT Directors Do Differently! What 40 Years in Hollywood Taught Me | Kyra Sedgwick","Film"],
["0-nVLWwh09Y","20 Minute Full Body Yoga","Yoga"],
["4bfwNmWdT_8","8 Min Yoga Stretch and Strengthen to FEEL INCREDIBLE!","Yoga"],
["VprvLdfSWvQ","Sketchbook frogs in ink!","Figure drawing"],
["zgSc4Mybgm8","10 Min Simple Yoga Stretch","Yoga"],
["dWsFkFBPDuA","Stop Waiting for Hollywood—MAKE YOUR MOVIE! | Thomas Jane","Film"],
["QpHTMv0LxF0","20 Min Yin Yoga Restorative Blend for Nervous System Relaxation","Yoga"],
["eHncD1PBfhU","13 Min Yoga Flow and Stretch to FEEL INCREDIBLE!","Yoga"],
["E9zLvdffGfk","30 MIN PILATES WORKOUT || Intermediate Pilates (No Equipment)","Yoga"],
["hz64NUiG69s","The Ellipse Rule Pros Never Break","Figure drawing"],
["GhQG_zse1Jg","He Went From BLOCKBUSTER to Writing SAW & Directing Horror Films | Marcus Dunstan","Film"],
["F_54M42aU-w","The BRUTAL Truth About Directing an Indie Film | Katie Aselton","Film"],
["bVsnvKSU4Ks","This artist was also a chess master | Art Institute Shorts","Documentary"],
["evb1FUMu04c","Public Notice 3 | Artwork Spotlight","Documentary"],
["v0rXPX8r1PE","5 Minute Gentle Yoga Full Body Stretch","Yoga"],
["3CP1AYOJOZg","Conversation: Material Manipulation — Deconstructing Willem de Kooning's Drawings","Documentary"],
["XGoaGA9o44w","The BRUTAL Truth About Indie Film Distribution | John Kim","Film"],
["D4ss5EqBNqY","A Guide to Pens and Pencils for Drawing","Figure drawing"],
["4esjO5RU8T4","How QUENTIN TARANTINO MENTORED Her: Typing INGLOURIOUS BASTERDS at 18 | Krystin Ver Linden","Film"],
["RsJMmye8iRk","8 Min Morning Yoga to FEEL INCREDIBLE!","Yoga"],
["_9W1_cuE26k","8 Min Easy Going Morning Yoga to Start Your Day Feeling Your Best!","Yoga"],
["tRl5OP9ZnQs","How JOHN SINGLETON Risked EVERYTHING to Make HUSTLE & FLOW | Craig Brewer","Film"],
["VZ56n-vThxM","Vespa sketching with ink 🛵","Figure drawing"],
["iGbBmfW1XwY","Accessible Yoga for wheel chair users, this who need to need to sit, or have injury","Yoga"],
["kYQ6Ctg9Mik","Spa day for the lions | Art Institute Shorts","Documentary"],
["N2MRML-Dk2I","30 MIN PILATES WORKOUT || Intermediate Mat Pilates (No Equipment)","Yoga"],
["n7tHH1oRFUc","How an Indie Film Made $30K in ONE MONTH on YOUTUBE | Linda Nelson","Film"],
["nZe82iC-Ehw","2 Min Yoga Stretch for Upper Body Tension","Yoga"],
["geh7tpY0xqg","Everything I know about LINE WEIGHT","Figure drawing"],
["kTaXXE1cF68","6 Min Glorious Full Body Morning Yoga","Yoga"],
["e7PH72vmqyE","5 Min Morning Yoga Gentle Wake Up","Yoga"],
["et6cNcpOzdA","What Hollywood Was REALLY Like During Its Golden Age | George Stevens Jr.","Film"],
["bZJpVWrwkQ8","Lecture: Ray Johnson’s Books as Social Objects","Documentary"],
["4QAa60wgPiM","The DUMBEST “NO” in Film History: Blockbuster REJECTED Netflix for $50 MILLION | Taylor Morden","Film"],
["3DJE97YsY5k","Drawing Icons with Stephen Bauman and Steve Forster","Figure drawing"],
["AtDA1f2U5p0","Conversation: New Stories for Ancient Art","Documentary"],
["s91s6sapec0","How to Sketch a Face in Pen and Ink Portrait Drawing Tips","Figure drawing"],
["zLM_SsHR3HE","Fast Portrait Sketches by Vladimir London","Figure drawing"],
["8TLvlp4m0gE","The Master Study Course: Norman Rockwell","Figure drawing"],
["GjB-EXyTTck","The INSANE Rise and Fall of THE BOONDOCK SAINTS Director | Troy Duffy","Film"],
["LLBDT2xc2lY","Inking Brainiac with Ryan Benjamin and Todd Beats","Figure drawing"],
["wAhBFC9mDkg","Tove Lo: Tiny Desk Concert","Music"],
["_dqmtzrWokU","How to Sketch a Face in Three Quarters View Portrait Drawing Tips","Figure drawing"],
["3_5B6LiHH3E","A Graphic Dialogue | LOUIS VUITTON","Fashion"],
["cpJYkP8whwI","Hunter Schafer Breaks Down 18 Looks, From The Hunger Games to Euphoria | Life in Looks | Vogue","Fashion"],
["f4v7uAepfnY","The Keith Haring Collection | LOUIS VUITTON","Fashion"],
["J9eTPXSkQUw","3 Skull Forms that Transform Your Portraits","Figure drawing"],
["LEITa76TZDw","The Secret to Perfect Ellipses","Figure drawing"],
["SG8TNtj8UWE","20 MIN PILATES CORE & ABS WORKOUT || Intermediate Pilates (No Equipment)","Yoga"],
["6pf5ArMjFoY","Sketching Mechas and Line Weight Tips with Len Nicholas","Figure drawing"],
["r5W4W6aWw_M","Mike D: Tiny Desk Concert","Music"],
["1nAUs7uA6_o","How to Sketch a Face in Three Quarters View Using Ink Pen","Figure drawing"],
["KObmyIZHH-I","Parsifal: In Apprentices' Hands – Lily","Dance"],
["t0lx8uzoefM","David Eugene Edwards’ voice offers gravitas to the heavy metal genre.","Music"],
["0T4LbXGHGiw","A dream come to life 🩰✨ The Nutcracker – Sugarplum Pas de Deux (Mayara Magri and Reece Clarke)","Dance"],
["_l1DbqVacBc","Will Liverman: Tiny Desk Concert","Music"],
["C3A0t_2FGlU","Sketchbook tour   Vladimir London Portrait Drawings","Figure drawing"],
["QSgg3_Mo1tY","The 3 Shadows That Make Drawings Look 3D with Brent Eviston","Figure drawing"],
["R8UlMsSuZaE","Paint Less, Say More: Sterling Hundley's Lift-Out Method","Figure drawing"],
["tZ26rvzAhE4","The Producer Behind GOOD WILL HUNTING Reveals How Hollywood Really Works | Chris Moore","Film"],
["U1_ehWFng6A","Connor Storrie's Best Dressed Vogue Cover","Fashion"],
["lN96f4SwJyk","Patti Smith: Tiny Desk Concert","Music"],
["whJTqbfXLRQ","Monogram Rouge I LOUIS VUITTON","Fashion"],
["YWH1kgRWHgk","A voice that commands the night 🌙 The Magic Flute – Queen of the Night aria (Kathryn Lewek)","Dance"],
["qN1VMEKgvWY","The Nutcracker – Hans and Clara in Waltz of the Snowflakes","Dance"],
["LJg5dTCNXK0","More than a fairytale 📖 The Magic Flute #Mozart #Opera #RoyalBalletAndOpera #TheMagicFlute","Dance"],
["lWS8vWzFYsU","How to Sketch a Face in Pen and Ink Using Ink Pen","Figure drawing"],
["EKHdWp1MNOs","Inside the Home of Carolina Herrera’s Creative Director, Filled with Wonderful Objects | Vogue","Fashion"],
["V0inPIhTeZQ","Vibrant Color Mixing with Broken Color with Tiffanie Mang","Figure drawing"],
["a2SZXL1at0I","Kim Gordon: Tiny Desk Concert","Music"],
["exXWwCq6wxg","Ella Newton Severgnini on her Sugar Plum Fairy debut","Dance"],
["Lo4Xt8orRfA","Artist Conversation: KAWS and Chris Ware on Comics, Cartoons, and Willem de Kooning","Documentary"],
["Mtc-k6eeXVo","KATSEYE's Lara Reveals Her Pop Star Beat | Beauty Secrets | Vogue","Fashion"],
["uny_guEaVaI","How SWISS ARMY MAN Got Made When Hollywood Wouldn't Take the Risk | Miranda Bailey","Film"],
["vnb4ZqB-UM8","What Norman Rockwell Can Teach You with Court Jones","Figure drawing"],
["_VaJHsyRqfE","Member Lecture: Embroidered Traditions from Morocco to Afghanistan","Documentary"],
["0yCqzu1eikk","Dior Fall 2027 Show at Trinity College Dublin","Fashion"],
["6GVf3QVv_1M","Fujifilm X-T6 Hands-On: It Looks the Same. It Isn't. | Omar Gonzalez","Photography"],
["8qynmwB49sQ","The CHANEL Métiers d’art 2027 Show in Rome — CHANEL Shows","Fashion"],
["J5vFMnMvW78","Chanel Beads - Full Performance (Live on KEXP)","Music"],
["K1PbJvrKInw","9 Min Everyday Yoga to FEEL INCREDIBLE!","Yoga"],
["sOOXpMinBRI","The Star-Studded Chanel Front Row","Fashion"],
["UPZgfuQfqBc","Insights: Sir Peter Wright and The Nutcracker","Dance"],
["wFcy3MTd2C4","FUJIFILM X-T6: Here’s What You Need to Know","Photography"],
["xHSdE7xah7Y","Blocking In a Scene: Light, Color, and Value with Marco Bucci","Figure drawing"],
["_Wxk-A7awBw","Spend a little time getting to know the new Nikon Z70 APS-C camera 👆","Photography"],
["0qoESt5Khm4","CHANEL Métiers d'art 2027 Show - Looking for a Hat at Maison Michel — CHANEL Shows","Fashion"],
["3qb1JBPsHLw","How to Get More Out of Quick Gestures with Josh Black","Figure drawing"],
["5E-yIjq2U-8","Interpol: Tiny Desk Concert","Music"],
["b4h-5TnPxGo","Nikon Just Built a Wildlife Photographer’s Dream Camera","Photography"],
["bwM82Lzu2to","The Finale of the CHANEL Métiers d’art 2027 Show in Rome — CHANEL Shows","Fashion"],
["dgJ2h7Zt78E","Drawing Expressions Without Losing Your Character with Lucas Peinador","Figure drawing"],
["Fb7MS_6oeAc","What’s not to love about a @LeicaCameraGlobal release? Introducing the Q3 43 Monochrom","Photography"],
["fTw-6l0wI5M","Art + History","Documentary"],
["iSsytTGpCpg","How to be a great art teacher to yourself","Figure drawing"],
["JaihVxiw1mI","Zendaya Cover Shoot Behind the Scenes","Fashion"],
["jY0bP49Qjzo","Nikon Finally Made a Pro Crop Sensor Camera? | Z70 Hands-On | Joe McNally","Photography"],
["Kg2t6fz4gQw","Inside Zendaya's Louis Vuitton Bag | In the Bag | Vogue","Fashion"],
["lOBDbNtyWkk","Why Some Character Designs Are So Iconic","Figure drawing"],
["Oft2cFCbIf4","CHANEL Métiers d'art 2027 Show - Opening Scene — CHANEL Shows","Fashion"],
["XUfvcJkOLHQ","Fashion Editorial Photography | Carly Starnes | Coffee with Creators","Photography"],
["z1nJfFkJG6Q","Member Lecture: Mary Cassatt—After Impressionism","Documentary"],
["_GIdlLHWwag","CHANEL Métiers d'art 2027 Show - At le19M with Mariacarla Boscono — CHANEL Shows","Fashion"],
["4uOOgPu439c","Inside LISA’s Las Vegas Residency Looks | Vogue","Fashion"],
["BcMG_pn5_HM","How to Create Dreamy, Glamorous & Dramatic Winter Portraits | Samuel Bouret","Photography"],
["cJUaMIKfYKM","Fall 2027 Show","Fashion"],
["h--czNM1elc","Backstage moments at the #DiorFall27 show","Fashion"],
["J6ePxLpaEMQ","Bags from the #DiorFall27 show at Trinity College Dublin","Fashion"],
["KrMbLnCGEpY","Nick Hakim - Barii (Live on KEXP)","Music"],
["L1ga4tqnMDo","The Royal Opera – Un ballo in maschera (A Masked Ball) trailer","Dance"],
["ScRohB8gfKs","What does it take to become a character artist? 🎭 Spotlight On Bennet Gartside #RoyalBalletAndOpera","Dance"],
["ZlzHXgDY2mU","Nick Hakim - Full Performance (Live on KEXP)","Music"],
["8he0Wf7-bF4","Details from the #DiorFall27 collection","Fashion"],
["BCb6AxWayXA","CHANEL Métiers d'art 2027 Show - On the Other Side at Atelier Montex — CHANEL Shows","Fashion"],
["JjS6uzb5N6o","Look 40 from the #DiorFall27 collection","Fashion"],
["KCJgJemoY84","CHANEL Métiers d'art 2027 Show - Petal by Petal at Lemarié — CHANEL Shows","Fashion"],
["KLWgyCaLqTs","A guaranteed white Christmas ❄️ The Making of The Nutcracker: Snow #RoyalBalletAndOpera","Dance"],
["PVzAh7w0sE8","How to Sketch a Face from Imagination Using Ink Pen","Figure drawing"],
["RlTNacabeK8","Michael in Paris! Trinity Fashion Society’s chair discovers #DiorFall27 ahead of the show in Dublin","Fashion"],
["hp9eSzY19mA","A lesson in beetling #DiorFall27","Fashion"],
["K4hRIvs_iNU","Who needs baubles when you have ballet shoes? 🎄🩰","Dance"],
["8NCnsNBmgBA","‘If you think you don’t like classical music, think again.’ Emily Bear and Jakub Hrůša on Behemoth!","Dance"],
["DgCzjp8odEM","Turn Your Astrophotos Into This | Complete Editing Workflow","Photography"],
["E6Ag5IWUtNE","Vertical or Horizontal Headshots? | Ask David Bergman","Photography"],
["ePSkkM3U2HU","The Animeros  - La Camita (Live on KEXP)","Music"],
["J5bL-HVm53k","A friendly face? Go to Idris. A talented photographer? Idris also.","Photography"],
["kucLcpuwcY4","Erykah Badu & The Alchemist: Tiny Desk Concert","Music"],
["Lc_BtsLYOa4","How to Sketch a Face Step by Step for Beginners","Figure drawing"],
["MDcDXzkODBI","The Animeros - Full Performance (Live on KEXP)","Music"],
["O4fh5_m3G78","Brittany Snow’s “Home for the Holidays” Makeup Look | Beauty Secrets | Vogue","Fashion"],
["qnXLKtlGChc","10 min Morning Yoga - Spine Health & Better Posture","Yoga"],
["TevazGGDBbQ","Donegal tweeds woven by Magee 1866 on the #DiorFall27 runway","Fashion"]
];
// Independently corroborated publisher descriptions from the supplied CSV.
const reviewedSourceMetadata = new Map([
 ["QR26ZzodW68",{author:"Inside The Music",year:2025,summary:"A licensed documentary about a rap duo, its fan community and a legal dispute involving the FBI."}],
 ["yTsEBxvUHg0",{author:"EvenfloMexico",year:2025,summary:"Spanish-language manufacturer instructions for operating and cleaning an electric double breast pump."}]
]);
for(const entry of [
 ["QR26ZzodW68","The FBI's Most Targeted Band | Insane Clown Posse | Music Documentary","Documentary"],
 ["yTsEBxvUHg0","Tutorial Extractor de leche doble de Evenflo® Advanced","Other"]
]) if(!officialVideoAdditions.some(([id])=>id===entry[0]) && !curatedVideos.some(([id])=>id===entry[0])) officialVideoAdditions.push(entry);
const officialVideoCategories = new Map(officialVideoAdditions.map(([id,,category]) => [id,category]));
for (const [id,title] of officialVideoAdditions) curatedVideos.push([id,title]);

function placeholderTitle(title) {
  return /^(?:Unverified )?community video · /i.test(title);
}
function curatedCatalog() {
  const entries = new Map();
  for (const [id,title] of curatedVideos) {
    if (/^[\w-]{11}$/.test(id) && (!entries.has(id) || (placeholderTitle(entries.get(id)) && !placeholderTitle(title)))) entries.set(id,title);
  }
  return entries;
}
function videoId(input) {
  let url;
  try { url = new URL(input); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const host = url.hostname;
  let id = null;
  if (host === "youtu.be") id = url.pathname.slice(1);
  if (["www.youtube.com", "youtube.com", "m.youtube.com"].includes(host)) {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else id = /^\/(?:shorts|live)\/([\w-]{11})\/?$/.exec(url.pathname)?.[1];
  }
  return /^[\w-]{11}$/.test(id || "") ? id : null;
}

// Read bounded request bodies even when Content-Length is absent.
async function boundedText(request, maxBytes) {
  if (Number(request.headers.get("Content-Length")) > maxBytes) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0, text = "";
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) return text + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return null;
      }
      text += decoder.decode(value, {stream:true});
    }
  } finally {
    reader.releaseLock();
  }
}

const importHeaders = {"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
function firstString(...values) {
  for (const value of values) if (typeof value === "string" && value.trim()) return value.trim();
  return "";
}
function importVideoId(value) {
  if (typeof value !== "string") return null;
  const clean = value.trim();
  if (/^[\\w-]{11}$/.test(clean)) return clean;
  return videoId(clean);
}
function importRow(row) {
  if (typeof row === "string") {
    const id = importVideoId(row);
    return id ? {id,title:"Community video · "+id,author:"",authorUrl:""} : null;
  }
  if (!row || typeof row !== "object" || Array.isArray(row)) return null;
  const urlValue = firstString(row.youtube_url,row.youtubeUrl,row.video_url,row.videoUrl,row.watch_url,row.watchUrl,row.url,row.link,row.href);
  const explicitId = firstString(row.video_id,row.videoId,row.youtube_id,row.youtubeId,row.id);
  const fromUrl = importVideoId(urlValue);
  const fromId = importVideoId(explicitId);
  if (fromUrl && fromId && fromUrl !== fromId) return null;
  const id = fromUrl || fromId;
  if (!id) return null;
  const suppliedTitle = firstString(row.youtube_title,row.youtubeTitle,row.video_title,row.videoTitle,row.title,row.name);
  const title = (suppliedTitle || "Community video · "+id).slice(0,200);
  const context=[title,row.reddit_title,row.redditTitle,row.sub_collection,row.subCollection,row.category,row.author_name,row.authorName,row.creator,row.channel].filter(v=>typeof v==="string").join(" ");
  if (/\\b(?:porn\\w*|sex\\s*act|fetish\\w*|upskirt|voyeur\\w*|leak\\w*|underage|minors?|children|child|kids?|junior)\\b/i.test(context)) return null;
  const author=firstString(row.author_name,row.authorName,row.creator,row.channel,row.channel_name,row.channelName).slice(0,160);
  const rawAuthorUrl=firstString(row.author_url,row.authorUrl,row.channel_url,row.channelUrl,typeof row.author==="object"?row.author?.url:"");
  let authorUrl="";
  try {
    const u=new URL(rawAuthorUrl);
    if(u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&["www.youtube.com","youtube.com"].includes(u.hostname)&&/^\\/(?:@[^/]+|channel\\/[\\w-]+|c\\/[^/]+|user\\/[^/]+)\\/?$/.test(u.pathname)) authorUrl=u.origin+u.pathname;
  } catch {}
  return {id,title,author,authorUrl};
}
function importRows(payload) {
  const rows = Array.isArray(payload) ? payload :
    payload && typeof payload === "object" ?
      (Array.isArray(payload.videos) ? payload.videos :
       Array.isArray(payload.items) ? payload.items :
       Array.isArray(payload.records) ? payload.records :
       Array.isArray(payload.results) ? payload.results :
       Array.isArray(payload.data) ? payload.data : [payload]) : [];
  return rows;
}
async function reviewImport(request,env) {
  const respond=(data,status=200)=>Response.json(data,{status,headers:importHeaders});
  if (!["GET","POST"].includes(request.method)) return respond({error:"Method not allowed"},405);
  let event={kind:"importPublishStatus"};
  if(request.method==="POST"){
    if(request.headers.get("Origin")!==new URL(request.url).origin)return respond({error:"Forbidden"},403);
    if(!request.headers.get("Content-Type")?.startsWith("application/json"))return respond({error:"Expected JSON"},415);
    const raw=await boundedText(request,1048576);
    if(raw===null)return respond({error:"Maximum upload size is 1 MiB."},413);
    let payload;try{payload=JSON.parse(raw);}catch{return respond({error:"Invalid JSON"},400);}
    const rows=importRows(payload);
    if(!rows.length||rows.length>1000)return respond({error:"Expected one record or an array/wrapper containing at most 1000 records."},400);
    const accepted=new Map();let rejected=0,duplicates=0;
    for(const row of rows){
      const clean=importRow(row);
      if(!clean){rejected++;continue;}
      if(accepted.has(clean.id)){duplicates++;continue;}
      accepted.set(clean.id,clean);
    }
    event={kind:"importPublishBatch",rows:[...accepted.values()],rejected,duplicates};
  }
  try{
    const store=env.COUNTER.get(env.COUNTER.idFromName("community-links"));
    const r=await store.fetch("https://directory.internal/",{method:"POST",body:JSON.stringify(event)});
    if(!r.ok)return respond({error:"Import store unavailable"},503);
    return respond(await r.json());
  }catch{return respond({error:"Import store unavailable"},503);}
}

const trafficSources = ["direct","internal","google","bing","other-search","social","referral","unknown"];
function validSource(value) { return trafficSources.includes(value) ? value : "unknown"; }
function unavailable(message) {
  return Response.json({error:message}, {
    status:503, headers:{"Cache-Control":"no-store","Retry-After":"30"}
  });
}
function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

const categories = ["Bikini haul","Skirt haul","Yoga","Figure drawing","Body painting","Photography","Music","Film","Documentary","Fashion","Dance","Other"];

// Tracking aliases do not change the catalog content. Keep them usable and
// consolidate their indexing signals through the clean canonical URL.
function directoryTrackingParam(key) {
  return /^utm_[a-z0-9_]+$/i.test(key) || ["gclid","gbraid","wbraid","fbclid","msclkid","dclid"].includes(key);
}
function directoryCanonicalAlias(url) {
  const params = url.searchParams;
  // Do not alter tracking, search, submission feedback, or unsupported inputs.
  if ([...params.keys()].some(key=>!["category","page"].includes(key))) return null;
  if (params.getAll("category").length > 1 || params.getAll("page").length > 1) return null;
  const category = params.get("category");
  const page = params.get("page");
  if (category !== null && category !== "" && !categories.includes(category)) return null;
  if (page !== null && (!/^\d+$/.test(page) || Number(page)<1 || Number(page)>1000000)) return null;
  const clean = new URLSearchParams();
  if (category) clean.set("category",category);
  if (page !== null && Number(page)>1) clean.set("page",String(Number(page)));
  const query = clean.size ? "?" + clean.toString().replaceAll("+","%20") : "";
  return query !== url.search ? "https://ytboob.net/directory" + query : null;
}


const topicCollections = [
  {
    "path": "/yoga/beginner-practice",
    "category": "Yoga",
    "title": "Beginner Yoga Videos and Practice Guide",
    "description": "Compare beginner yoga classes from Yoga With Adriene and learn how to choose a manageable first practice, with links to original sources.",
    "intro": [
      "A first yoga class should be easy to follow rather than impressive to watch. The selections below focus on foundational instruction from the original publisher, not on advanced poses or demanding sequences. Both video sessions are presented by Yoga With Adriene; their titles describe roughly twenty-minute practices, but the actual playback length can vary.",
      "Before beginning, clear a space where you can move freely, choose comfortable clothing, and check the instructor’s equipment recommendations. A mat can help provide a stable surface. Pause whenever you need time to understand a cue. You do not have to finish every movement or match the instructor’s range of motion.",
      "Choose the complete-beginner session if you want an introduction to the physical practice. The later foundational class offers another way to practice breathing, controlled movement and common positions. Repeat a familiar session before increasing difficulty. Stop if you experience pain, dizziness or other concerning symptoms, and seek appropriate medical guidance if you have a condition or injury that affects exercise."
    ],
    "items": [
      {
        "title": "Yoga For Complete Beginners",
        "url": "https://www.youtube.com/watch?v=v7AYKMP6rOE",
        "meta": "Yoga With Adriene · 2013 · about 20 minutes (title)",
        "summary": "An introduction for people who have not practiced yoga before. The creator’s companion page also explains the intended audience."
      },
      {
        "title": "20-Minute Yoga For Beginners | Start Yoga Here",
        "url": "https://www.youtube.com/watch?v=vNyJuQuuMC8",
        "meta": "Yoga With Adriene · 2022 · 20-minute class",
        "summary": "A foundation-focused session covering breathing and common movements, including the hips, spine and shoulders."
      },
      {
        "title": "Original beginner class library",
        "url": "https://yogawithadriene.com/free-yoga-videos/yoga-for-beginners/",
        "meta": "Yoga With Adriene · publisher resource",
        "summary": "Browse the instructor’s own beginner resources when you want an alternative class."
      }
    ]
  },
  {
    "path": "/yoga/morning-mobility",
    "category": "Yoga",
    "title": "10–20 Minute Morning Yoga and Mobility Videos",
    "description": "Compare short morning yoga sessions from the original instructor and choose a gentle routine that fits your schedule and mobility.",
    "intro": [
      "Morning movement does not need to be a long workout. A short session may be easier to fit into a regular routine, particularly when you have limited time before work or other responsibilities. This guide separates a gentle ten-minute option from a longer morning flow so you can decide what suits the day.",
      "Start with the shorter class if you are new to yoga or feel stiff after waking. Give yourself enough time to move gradually, and avoid forcing stretches. If you want a longer practice and are comfortable with its movements, choose the twenty-minute flow. Read the original instructor’s description before starting to check the intended level and any equipment needs.",
      "A morning routine is a personal preference, not a requirement for health or fitness. You can practice at another time if that works better for you. Use the beginner guide if you are still learning basic movements. Stop if a movement causes pain or other concerning symptoms, and seek qualified advice about exercises if you have an injury or medical condition."
    ],
    "items": [
      {
        "title": "Wake Up | Gentle 10 Minute Morning Yoga",
        "url": "https://www.youtube.com/watch?v=g6DdOHaAmSQ",
        "meta": "Yoga With Adriene · 2026 · 10-minute class",
        "summary": "The instructor describes this as a gentle session intended for the start of the day."
      },
      {
        "title": "Morning Yoga Flow | 20-Minute Morning Yoga Practice",
        "url": "https://www.youtube.com/watch?v=LqXZ628YNj4",
        "meta": "Yoga With Adriene · 2021 · about 20 minutes (title)",
        "summary": "A longer, breath-centered morning flow that includes strengthening movements."
      },
      {
        "title": "10-Minute Morning Yoga",
        "url": "https://yogawithadriene.com/10-minute-morning-yoga/",
        "meta": "Yoga With Adriene · original publisher page",
        "summary": "An additional short practice from the same instructor’s website."
      }
    ]
  },
  {
    "path": "/film/classic-cinema-scenes",
    "category": "Film",
    "title": "Classic Cinema and Silent Film Archive Guide",
    "description": "Find classic cinema and silent film collections through the Library of Congress, with practical guidance on source context and rights.",
    "intro": [
      "Early cinema is easier to explore when you know where the footage came from. A repost may leave out the original title, production year, restoration information or credits. This guide points to the Library of Congress, where collections preserve historical motion pictures and related records. These are archival viewing resources, not a claim that every title is on YouTube.",
      "Start with the National Screening Room for a broad selection of historical films. If your interest is silent cinema, the Library’s article on silent movie preservation introduces several ways to explore its holdings. The National Film Registry viewing guide is useful for finding films selected for preservation and identifying legitimate viewing sources.",
      "When you choose a film, note its original date and the archive’s description. Compare different versions where possible: a restoration may include music, subtitles or a revised presentation. Check the rights information attached to each item before copying or republishing it. An archive making a film available to watch does not automatically mean every version is free to reuse. Use the related documentary collection for other video discovery topics."
    ],
    "items": [
      {
        "title": "National Screening Room",
        "url": "https://www.loc.gov/collections/national-screening-room/about-this-collection/",
        "meta": "Library of Congress · archival collection",
        "summary": "Explore the institution’s moving-image holdings, which include historical and cultural material in different formats."
      },
      {
        "title": "Opening the Treasure Chest: National Silent Movie Day",
        "url": "https://blogs.loc.gov/now-see-hear/2021/09/opening-the-treasure-chest-national-silent-movie-day/",
        "meta": "Library of Congress · 2021",
        "summary": "An archive article introducing silent film resources and examples from the collection."
      },
      {
        "title": "Watch Films on the National Film Registry Online",
        "url": "https://www.loc.gov/programs/national-film-preservation-board/film-registry/watch-films-on-the-national-film-registry/",
        "meta": "Library of Congress · viewing guide",
        "summary": "Find viewing links for selected registry films and explore their historical significance."
      }
    ]
  }
];
function topicLinks(category) {
  const matches=topicCollections.filter(p=>p.category===category);
  return matches.length ? '<nav aria-label="Topic guides"><strong>Topic guides:</strong> '+matches.map(p=>'<a href="'+escapeHtml(p.path)+'">'+escapeHtml(p.title)+'</a>').join(" · ")+'</nav>' : "";
}
function topicPage(request,topic) {
  const parent="/directory?category="+encodeURIComponent(topic.category);
  const crumbs=[{name:"Home",item:"https://ytboob.net/"},{name:topic.category,item:"https://ytboob.net"+parent},{name:topic.title,item:"https://ytboob.net"+topic.path}];
  const ld=JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:crumbs.map((c,i)=>({"@type":"ListItem",position:i+1,...c}))}).replaceAll("<","\\u003c");
  const sources=topic.items.map(item=>'<li><article><h3><a href="'+escapeHtml(item.url)+'" rel="noopener noreferrer">'+escapeHtml(item.title)+'</a></h3><p>'+escapeHtml(item.meta)+'</p><p>'+escapeHtml(item.summary)+'</p></article></li>').join("");
  const siblings=topicCollections.filter(p=>p.category===topic.category&&p.path!==topic.path).map(p=>'<a href="'+p.path+'">'+escapeHtml(p.title)+'</a>').join(" · ");
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeHtml(topic.title)+' | YTBOOB.net</title><meta name="description" content="'+escapeHtml(topic.description)+'"><link rel="canonical" href="https://ytboob.net'+topic.path+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+ld+'</script></head><body><section id="age-notice" role="dialog" aria-modal="true" aria-labelledby="age-title"><div class="entry-card"><h2 id="age-title">18+ site notice</h2><p>These resources are non-explicit, but other parts of the site contain mature material. By entering you confirm you are at least 18 and accept the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</p><button id="age-accept" type="button">ENTER</button><a class="entry-exit" href="about:blank">Leave site</a></div></section><main data-age-gated inert style="max-width:780px;margin:2rem auto;padding:1rem;line-height:1.65"><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="'+parent+'">'+escapeHtml(topic.category)+'</a> / <span aria-current="page">'+escapeHtml(topic.title)+'</span></nav><h1>'+escapeHtml(topic.title)+'</h1>'+topic.intro.map(p=>'<p>'+escapeHtml(p)+'</p>').join("")+'<h2>Selected original sources</h2><ul>'+sources+'</ul><p>Source descriptions checked December 11, 2026. Availability and playback restrictions may change. Links open the original publisher.</p><nav aria-label="Related resources">'+(siblings?siblings+' · ':"")+'<a href="'+parent+'">More in '+escapeHtml(topic.category)+'</a> · <a href="/directory">Full 18+ directory</a> · <a href="/browse-guide">Source evaluation guide</a></nav></main><script defer src="/age-notice.js?v=20261211-single"></script><script defer src="/traffic.js"></script></body></html>';
  return navigationProtection(new Response(request.method==="HEAD"?null:html,{headers:{"Content-Type":"text/html; charset=utf-8"}}));
}

function directoryOptions(url) {
  const params = url.searchParams;
  return {
    q: (params.get("q") || "").trim().slice(0, 160),
    category: categories.includes(params.get("category")) ? params.get("category") : "",
    sort: ["title", "recent"].includes(params.get("sort")) ? params.get("sort") : "mixed",
    page: Math.max(1, Math.min(1000000, parseInt(params.get("page"), 10) || 1))
  };
}

function stableMix(value) {
  let hash=2166136261;
  for (const char of value) hash=Math.imul(hash ^ char.charCodeAt(0),16777619);
  return hash >>> 0;
}

function classifyTitle(title,id="") {
  if (officialVideoCategories.has(id)) return officialVideoCategories.get(id);
  const text=String(title||"").toLowerCase();
  if (text.includes("bikini") || text.includes("swimwear") || text.includes("swimsuit") || text.includes("swim ")) return "Bikini haul";
  if (text.includes("skirt")) return "Skirt haul";
  if (text.includes("yoga")) return "Yoga";
  if (text.includes("drawing") || text.includes("croquis")) return "Figure drawing";
  if (text.includes("bodypaint") || text.includes("body paint")) return "Body painting";
  if (text.includes("documentary")) return "Documentary";
  if (text.includes("photoshoot") || text.includes("photography") || text.includes("photo shoot")) return "Photography";
  if (text.includes("music video") || ["6iaxDxHUWP8","16N8Zhhhins","_SmSQHhf20k","_EVKy35L7MM"].includes(id)) return "Music";
  if (text.includes("film")) return "Film";
  if (text.includes("runway") || text.includes("fashion") || text.includes("try on haul") || text.includes("try-on haul")) return "Fashion";
  if (text.includes("dance") || text.includes("dancing")) return "Dance";
  return "Other";
}

function browseForm(options) {
  const choices = categories.map(name => `<option${options.category === name ? " selected" : ""}>${name}</option>`).join("");
  return `<form method="get" action="/directory" role="search"><label>Search titles <input type="search" name="q" placeholder="Search video titles" value="${escapeHtml(options.q)}" maxlength="160"></label>
    <label>Category <select name="category"><option value="">All categories</option>${choices}</select></label>
    <label>Sort <select name="sort"><option value="mixed">Mixed</option><option value="recent"${options.sort === "recent" ? " selected" : ""}>Newest added</option><option value="title"${options.sort === "title" ? " selected" : ""}>Title A–Z</option></select></label>
    <button>Search</button> <a href="/directory">Clear</a></form>`;
}

function renderVideoCards(rows, nested = false) {
  const heading = nested ? "h3" : "h2";
  return rows.map((row, index) => {
    const title = escapeHtml(row.title);
    const source = reviewedSourceMetadata.get(row.id);
    const sourceDetails = source ? '<p class="source-attribution">'+escapeHtml(source.author)+' · YouTube upload '+source.year+'</p><p>'+escapeHtml(source.summary)+'</p>' : "";
    const start = row.id === featuredVideo.id ? featuredVideo.start : 0;
    return `<li id="video-${row.id}" class="feed-card">
      <button type="button" data-play-video aria-label="Play ${title}" style="position:relative;width:100%;padding:0;border:0;background:#111;color:#fff;overflow:hidden">
        <img alt="" width="480" height="270" loading="${index < 4 ? "eager" : "lazy"}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ""} data-preview-src="https://i.ytimg.com/vi/${row.id}/hqdefault.jpg" style="display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover">
        <span aria-hidden="true" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#000c;border-radius:12px;padding:.4em .8em;font-size:1.8rem">▶</span>
      </button>
      <iframe title="${title}" data-click-src="https://www.youtube-nocookie.com/embed/${row.id}?autoplay=1${start ? "&amp;start=" + start : ""}" hidden loading="lazy"
        style="width:100%;aspect-ratio:16/9;border:0" referrerpolicy="strict-origin-when-cross-origin"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
      <div class="feed-meta"><${heading}><button type="button" class="feed-title-trigger" data-play-trigger>${title}</button></${heading}>${sourceDetails}<p><a class="feed-cat-link" href="/directory?category=${encodeURIComponent(row.category)}">${escapeHtml(row.category)}</a></p><a target="_blank" rel="ugc nofollow noopener noreferrer" href="https://www.youtube.com/watch?v=${row.id}${start ? "&amp;t=" + start + "s" : ""}">Watch on YouTube</a></div></li>`;
  }).join("");
}
// The entire final second of New Year's Eve CST is eligible.
const CONTEST_CLOSE = Date.parse("2027-01-01T06:00:00Z");
const contestOpen = () => Date.now() < CONTEST_CLOSE;
async function directory(request, env) {
  const url = new URL(request.url);
  if (!["GET","HEAD","POST"].includes(request.method)) return new Response("Method not allowed",{status:405,headers:{"Allow":"GET, HEAD, POST"}});
  const listing = env.COUNTER.get(env.COUNTER.idFromName("community-links"));
  if (request.method === "POST") {
    if (request.headers.get("Origin") !== url.origin) return new Response("Forbidden", {status:403});
    if (!request.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded")) return new Response("Use the submission form.", {status:415});
    const body = await boundedText(request, 4096);
    if (body === null) return new Response("Link too long.", {status:413});
    const fields = new URLSearchParams(body);
    const id = videoId(fields.get("video"));
    const handle = (fields.get("handle") || "").trim().toLowerCase();
    if (handle && !/^[a-z0-9_][a-z0-9_-]{2,23}$/.test(handle)) {
      return new Response("Use a contest handle of 3–24 letters, numbers, underscores or hyphens.", {status:400});
    }
    if (!id) return new Response("Enter a direct HTTPS YouTube video link. Use Back to try again.", {status:400});
    const watch = "https://www.youtube.com/watch?v=" + id;
    let info;
    try {
      const lookup = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(watch), {signal:AbortSignal.timeout(5000)});
      if (lookup.ok) info = await lookup.json();
    } catch {}
    if (!info?.title) return new Response("YouTube could not confirm a public title for this video. Use Back to try another link.", {status:422});
    const saved = await listing.fetch("https://directory.internal/", {method:"POST",body:JSON.stringify({kind:"addLink",id,handle,title:String(info.title).slice(0,200)})});
    if (!saved.ok) return new Response("The directory could not save this link.", {status:503});
    const {added,credited} = await saved.json();
    const outcome = !added ? "duplicate" : credited ? "credited" : handle ? "contest-closed" : "added";
    return Response.redirect(url.origin + "/directory?submission=" + outcome + "#submit-video",303);
  }
  if (!["GET","HEAD"].includes(request.method)) return new Response("Method not allowed",{status:405});
  const options = directoryOptions(url);
  let rows,total,page,pages,leaders,fallbackUsed=false;
  try {
    const result = await listing.fetch("https://directory.internal/", {method:"POST",body:JSON.stringify({kind:"browseLinks",...options})});
    if (!result.ok) throw new Error("Link store returned " + result.status);
    const data = await result.json();
    if (!Array.isArray(data.rows)) throw new Error("Link store returned an invalid listing");
    rows = data.rows;
    total = Number.isFinite(data.total) ? data.total : rows.length;
    pages = Math.max(1,Math.ceil(total/24));
    page = Math.max(1,Math.min(pages,Number(data.page) || options.page));
    leaders = Array.isArray(data.leaders) ? data.leaders : [];
  } catch (error) {
    console.error("Directory listing failed; serving curated fallback",error);
    fallbackUsed = true;
    let available = Array.from(curatedCatalog(), ([id,title],index)=>({id,title,category:classifyTitle(title,id),added:index}));
    if (options.q) available = available.filter(row=>row.title.toLowerCase().includes(options.q.toLowerCase()));
    if (options.category) available = available.filter(row=>row.category===options.category);
    if (options.sort === "title") available.sort((a,b)=>a.title.localeCompare(b.title));
    else if (options.sort === "recent") available.reverse();
    else available.sort((a,b)=>stableMix(a.id)-stableMix(b.id));
    available.sort((a,b)=>Number(placeholderTitle(a.title))-Number(placeholderTitle(b.title)));
    total = available.length;
    pages = Math.max(1,Math.ceil(total/24));
    page = Math.max(1,Math.min(pages,options.page));
    rows = available.slice((page-1)*24,page*24);
    leaders = [];
  }
  const recoveryNotice = fallbackUsed ? '<p role="status">The community link store is temporarily unavailable; showing built-in videos for now.</p>' : "";
  const feedback = new Map([
    ["duplicate", "This video is already listed. Your contest total stayed the same."],
    ["credited", "Video added and credited to your contest handle."],
    ["added", "Video added."],
    ["contest-closed", "Video added. The contest has ended; standings are final."]
  ]).get(url.searchParams.get("submission"));
  const standings = leaders.length
    ? '<ol class="contest-ranks">' + leaders.map(row => `<li><strong>${escapeHtml(row.handle)}</strong><span>${Number(row.additions)} new link${Number(row.additions) === 1 ? "" : "s"}</span></li>`).join("") + "</ol>"
    : fallbackUsed ? "<p>Standings temporarily unavailable.</p>" : "<p>No contest entries yet.</p>";
  const contestPanel = '<section class="contest-panel" aria-labelledby="contest-heading"><div class="contest-top"><div><p class="contest-kicker">COMMUNITY LINK CONTEST</p><h2 id="contest-heading">Link contest leaderboard</h2></div><div class="contest-clock"><span>Ends Dec 31, 2026 · 23:59:59 CST</span><time datetime="2027-01-01T05:59:59Z" id="contest-countdown" data-close="' + CONTEST_CLOSE + '">' + (contestOpen() ? "Countdown loading…" : "Contest ended") + '</time></div></div><p class="contest-thanks">Shoutout to <strong>dance, majicke, cd1, music, carolzinha and mystery-box</strong> for helping build our community. Thank you for every new link!</p>' + standings + '<a class="contest-cta" href="#submit-video">' + (contestOpen() ? "Join the contest · Submit a link" : "Share a link · Contest ended") + '</a></section>';
  const canonicalParams = new URLSearchParams();
  if (options.category) canonicalParams.set("category", options.category);
  if (page > 1) canonicalParams.set("page", String(page));
  const browsePath = "/directory" + (canonicalParams.size ? "?" + escapeHtml(canonicalParams.toString().replaceAll("+","%20")) : "");
  const collection = options.category || "18+ YouTube Video Directory";
  const searchTitles = {
    "Documentary":"Documentary Videos and Original Creators",
    "Film":"Film Videos and Original Filmmakers",
    "Body painting":"Body Painting Art and Techniques",
    "Figure drawing":"Figure Drawing and Art Demonstrations",
    "Photography":"Photography Videos and Visual Art",
    "Yoga":"Yoga Videos and Fitness Resources",
    "Music":"Music Videos and Performances",
    "Fashion":"Fashion Videos and Apparel Reviews",
    "Dance":"Dance Videos and Performances",
    "Bikini haul":"Swimwear Reviews and Bikini Hauls",
    "Skirt haul":"Skirt Hauls and Apparel Reviews"
  };
  const pageTitle = escapeHtml((searchTitles[options.category] || collection) + (page > 1 ? " · Page " + page : "") + " | YTBOOB.net");
  const descriptions = {
    "Documentary":"Explore documentary videos from original YouTube uploads. Browse the collection by title or date and visit the original creator on YouTube.",
    "Body painting":"Browse body painting videos and demonstrations from original YouTube uploads, with links to the original videos and creators.",
    "Figure drawing":"Explore figure drawing videos and art demonstrations, including studies of proportion, form and drawing techniques.",
    "Photography":"Browse photography videos and demonstrations from original YouTube uploads, with links to their original sources.",
    "Yoga":"Explore yoga videos from original YouTube uploads. Browse by title, date or category, or visit the separate fitness resources page.",
    "Film":"Browse film-related videos from original YouTube uploads. Search titles and follow links to the original videos.",
    "Music":"Explore music-related videos from original YouTube uploads, with links back to the original sources.",
    "Fashion":"Browse fashion videos and apparel demonstrations from original YouTube uploads.",
    "Dance":"Explore dance-related videos from original YouTube uploads and visit the original creators.",
    "Bikini haul":"Browse swimwear review and try-on videos from original YouTube uploads, with links to the original creators.",
    "Skirt haul":"Browse skirt and apparel review videos from original YouTube uploads, including creator perspectives on fit, sizing and fabric."
  };
  const categoryDescription = descriptions[options.category] || "";
  const editorialTips = {
    "Documentary":"For a documentary, check the original publisher, publication date, and whether the title identifies the subject accurately. Compare claims with independent sources; edited footage may omit context. For additional background, consult the creator's description and references.",
    "Film":"When exploring film clips, distinguish a trailer, excerpt, review and complete film. Follow the original publisher to find credits, release context and authorized viewing options. A clip alone does not establish its full story.",
    "Body painting":"Body painting is a visual-art practice using temporary color on the skin. Artists work with composition, color contrast and lighting; for practical demonstrations, look for cosmetic-grade products and clearly explained application methods.",
    "Figure drawing":"A useful figure-drawing study starts with gesture, then checks proportions, balance and negative space. Short sketches develop observation; longer studies allow time for light and form. Choose demonstrations appropriate to your experience.",
    "Photography":"Compare examples of composition, lighting, framing and perspective. Look for creators who explain their choices and distinguish edited photographs from camera originals. Respect the consent and usage rights of subjects and photographers.",
    "Yoga":"Choose instructor-led sessions that match your mobility and experience. A short beginner session is a better starting point than an advanced pose sequence. Use the separate fitness resources page for additional guided classes.",
    "Music":"Check whether a result is an official music video, live performance, interview or fan upload. Original artist and label channels are useful starting points when looking for authorized recordings.",
    "Fashion":"Useful apparel reviews identify sizing, fabric, fit and how an item behaves in ordinary use. Compare multiple sources, and check original product information before buying.",
    "Dance":"Look for the style, tempo and difficulty of a demonstration before practicing. Start with the basic rhythm and footwork, then build toward a full sequence; choose an appropriate practice space."
  };
  const guide = editorialTips[options.category] || (!options.category ? "Browse by topic to narrow the directory, or search for words in the original video titles. Use the sorting controls to browse recently added links or titles alphabetically. Each result includes a link to its original upload so you can check the creator, description and current availability. If an embedded video cannot play, use the original link to check its status." : "");
  const related = {
    "Documentary":["Film","Photography"],"Film":["Documentary","Music"],
    "Figure drawing":["Body painting","Photography"],"Body painting":["Figure drawing","Photography"],
    "Photography":["Figure drawing","Documentary"],"Yoga":["Dance"],
    "Music":["Dance","Film"],"Dance":["Music","Yoga"],"Fashion":["Bikini haul","Skirt haul"],
    "Bikini haul":["Fashion","Skirt haul"],"Skirt haul":["Fashion","Bikini haul"]
  };
  const relatedLinks = (related[options.category] || ["Documentary","Film","Figure drawing","Photography","Music","Yoga"]).map(name=>'<a href="/directory?category='+encodeURIComponent(name)+'">'+escapeHtml(name)+'</a>').join(" · ");
  const browseLinks = '<nav aria-label="Directory navigation"><a href="/">YTBOOB home</a> · <a href="/directory">All video collections</a></nav>';
  const guideLinks = '<p><a href="/browse-guide">How to evaluate and share video sources</a>'+(options.category==="Yoga"?' · <a href="/fitness">Yoga and Pilates resources</a>':"")+'</p><p>Related collections: '+relatedLinks+'</p>';
  const editorialPanel = guide && page === 1 && !options.q && options.sort === "mixed" ? '<section class="category-guide" aria-labelledby="category-guide-title"><h2 id="category-guide-title">How to use this collection</h2><p>' + escapeHtml(guide) + '</p>' + guideLinks + '</section>' : "";
  const description = escapeHtml((categoryDescription || (options.category ? "Browse "+options.category.toLowerCase()+" videos from original YouTube uploads on YTBOOB.net." : "Browse original YouTube uploads in the YTBOOB.net 18+ video directory, including figure drawing, body painting, music and film.")) + (page>1?" Page "+page+" of the collection.":""));
  const retryCanonicalBrowse = fallbackUsed && !options.q && options.sort === "mixed";
  const nonCanonical = [...url.searchParams.keys()].some(key=>!["category","page"].includes(key) && !directoryTrackingParam(key)) || (url.searchParams.has("category") && url.searchParams.get("category") !== options.category) || url.searchParams.getAll("category").length > 1 || url.searchParams.getAll("page").length > 1 || (url.searchParams.has("page") && (!/^\d+$/.test(url.searchParams.get("page")) || Number(url.searchParams.get("page")) !== options.page)) || options.category === "Other";
  const robotsMeta = nonCanonical || !retryCanonicalBrowse && (options.q || options.sort !== "mixed" || fallbackUsed || total === 0 || options.page !== page) ? '<meta name="robots" content="noindex,follow">' : "";
  const metadata = url.searchParams.get("format") === "json";
  if (metadata) {
    const videos = rows.map(({id,title,category}) => ({
      id, title, category, url: "https://www.youtube.com/watch?v=" + id
    }));
    return new Response(request.method === "HEAD" ? null : JSON.stringify({page,pages,total,videos,...(fallbackUsed ? {degraded:true} : {})}), {
      headers: {"Content-Type":"application/json; charset=utf-8","X-Robots-Tag":"noindex","Cache-Control":"no-store"}
    });
  }
  const navLink = (n,label) => {
    const query = new URLSearchParams();
    if (options.q) query.set("q", options.q);
    if (options.category) query.set("category", options.category);
    if (options.sort !== "mixed") query.set("sort", options.sort);
    if (n > 1) query.set("page", String(n));
    return `<a href="/directory${query.size ? "?" + escapeHtml(query.toString().replaceAll("+","%20")) : ""}">${label}</a>`;
  };
  const pageNumbers = [...new Set([1,...Array.from({length:5},(_,i)=>page+i-2).filter(n=>n>0&&n<=pages),pages])].sort((a,b)=>a-b);
  const navigation = `<nav aria-label="Result pages">${page > 1 ? navLink(page-1,"Previous") : ""} ${pages>1?pageNumbers.map((n,i)=> (i&&n-pageNumbers[i-1]>1?" … ":"")+(n===page?`<span aria-current="page">${n}</span>`:navLink(n,String(n)))).join(" "):""} ${page < pages ? navLink(page+1,"Next") : ""}</nav>`;
  const items = renderVideoCards(rows);

  const chips = ["", ...categories].map(category => {
    const query = new URLSearchParams();
    if (category) query.set("category", category);
    if (options.q) query.set("q",options.q);
    if (options.sort !== "mixed") query.set("sort", options.sort);
    return '<a class="feed-chip"'+(category===options.category?' aria-current="page"':'')+' href="/directory'+(query.size?'?'+escapeHtml(query.toString().replaceAll("+","%20")):'')+'">'+escapeHtml(category||"All")+'</a>';
  }).join("");
  const sortNav = [["mixed","Browse"],["recent","Newest"],["title","A–Z"]].map(([value,label]) => {
    const params = new URLSearchParams();
    if (options.q) params.set("q", options.q);
    if (options.category) params.set("category", options.category);
    if (value !== "mixed") params.set("sort", value);
    return '<a href="/directory'+(params.size?'?'+escapeHtml(params.toString().replaceAll("+","%20")):'')+'"'+(options.sort===value?' aria-current="page"':'')+'>'+label+'</a>';
  }).join("");
  const enabledFormats = String(env.DIRECTORY_AD_FORMATS ?? "native,rectangle").split(",").map(s=>s.trim()).filter(s=>trafficStarsFormats.has(s));
  const approval = env.DIRECTORY_ADS_ENABLED === "true" && !fallbackUsed ? ' data-ads-approved="true" data-ad-formats="' + escapeHtml([...new Set(enabledFormats)].join(",")) + '"' : '';
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + pageTitle + '</title>' + robotsMeta + '<meta name="rating" content="adult"><meta name="description" content="' + description + '"><link rel="canonical" href="https://ytboob.net' + browsePath + '"><meta property="og:site_name" content="YTBOOB.net"><meta property="og:type" content="website"><meta property="og:title" content="' + pageTitle + '"><meta property="og:description" content="' + description + '"><meta property="og:url" content="https://ytboob.net' + browsePath + '"><meta property="og:image" content="https://ytboob.net/og-image.png"><meta name="twitter:card" content="summary_large_image"><link rel="alternate" type="application/json" title="Directory catalog" href="/directory?format=json"><link rel="stylesheet" href="/style.css?v=20261211-heading"><link rel="stylesheet" href="/v2-layout.css?v=1"></head><body class="directory-overlay-gate v2-layout"><section id="age-notice" role="dialog" aria-modal="true" aria-labelledby="age-title"><div class="entry-card"><p class="entry-brand">YT<span>BOOB</span>.NET</p><p class="entry-rating">18+ ONLY · CONTENT NOTICE</p><h2 id="age-title">Before you enter</h2><p>YTBOOB is an independent directory of links to videos uploaded to YouTube by third parties. We do not host or own the linked videos and are not affiliated with YouTube or Google.</p><p>Linked videos may contain nudity, mature themes or material some viewers find offensive. YouTube maintains its own content policies and moderation procedures. We do not independently verify every video or guarantee its content, availability, accuracy or suitability.</p><p>External websites may have separate privacy practices, terms and advertising. To the extent permitted by applicable law, YTBOOB disclaims liability arising from your voluntary access to third-party content.</p><p class="entry-confirm"><strong>By clicking ENTER, you affirm that you are at least 18 years old, understand this notice and voluntarily choose to continue under our <a href="/terms">Terms of Use</a> and <a href="/privacy">Privacy Policy</a>.</strong></p>' + '<p>Advertising helps cover hosting and maintenance.</p><button id="age-accept" type="button">ENTER</button>' + '<a class="entry-exit" href="about:blank">Leave site</a><noscript><p>JavaScript is required to acknowledge this notice.</p></noscript></div></section><script defer src="/age-notice.js?v=20261211-single"></script><div class="feed-shell feed-videos-first" inert data-age-gated' + approval + '><header class="feed-header"><div class="v2-brand-group"><button type="button" class="v2-menu" aria-label="Toggle navigation" aria-controls="v2-sidebar" aria-expanded="true" hidden><span aria-hidden="true">☰</span><span class="v2-menu-label">Menu</span></button><a class="brand" href="/" aria-label="YTBOOB home">YT<span>BOOB</span><small>.NET</small></a></div><form class="feed-search" action="/directory" method="get" role="search"><input aria-label="Search video titles" type="search" name="q" value="' + escapeHtml(options.q) + '" placeholder="Search videos" maxlength="160"><button type="submit">Search</button></form><a class="feed-submit" href="#submit-video">+ Submit</a></header><div class="feed-body"><aside class="v2-sidebar" id="v2-sidebar"><nav aria-label="Site navigation"><p class="v2-nav-label">Explore</p><a href="/">Home</a><a href="/directory">All videos</a><a href="/directory?sort=recent">Recently added</a><a href="/directory?sort=title">Browse A–Z</a><p class="v2-nav-label">Community</p><a href="/directory#submit-video">Submit a link</a><a href="/browse-guide">Directory guide</a><a href="/fitness">Fitness resources</a><p class="v2-nav-label">Site</p><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav></aside><main class="feed-main">' + (headerBannerEnabled(env) && !fallbackUsed ? headerBannerSlot : "") + '<nav class="feed-chips" aria-label="Video categories">' + chips + '</nav><div class="feed-intro"><div><h1 class="feed-heading" id="browse-videos">' + escapeHtml(collection) + '</h1><p class="feed-count">' + total + ' videos</p>' + (categoryDescription ? '<p class="category-description">' + escapeHtml(categoryDescription) + '</p>' : '') + '</div><nav class="feed-sort" aria-label="Video sort">' + sortNav + '</nav></div>' + (page===1 && !options.q && options.sort==="mixed" ? topicLinks(options.category) : "") + contestPanel + recoveryNotice + '<ul class="video-feed" aria-labelledby="browse-videos">' + items + '</ul>' + (items ? '' : '<p>No matching videos. <a href="/directory">Clear filters and browse all videos</a>.</p>') + '<div class="feed-pagination">' + navigation + '</div>' + editorialPanel + '<details class="feed-submission" id="submit-video"' + (feedback ? ' open' : '') + '><summary>Submit a video · Link contest</summary><form method="post" action="/directory"><label for="video">YouTube video URL</label><input required id="video" name="video" type="url" maxlength="2048" placeholder="https://www.youtube.com/watch?v=…"><label>Public contest handle (optional)<input name="handle" minlength="3" maxlength="24" placeholder="your-handle"></label><button type="submit">Share link</button></form>' + (feedback ? '<p role="status">' + feedback + '</p>' : '') + '</details><footer>' + browseLinks + '<p id="traffic">Loading traffic totals…</p><a href="/terms">Terms</a> · <a href="/privacy">Privacy</a> · <a href="/fitness">Fitness resources</a> · <a href="/browse-guide">Directory guide</a> · <a href="/directory?format=json">Catalog JSON</a></footer></main></div></div><script defer src="/traffic.js"></script><script defer src="/directory-player.js?v=20261210-contest"></script><script defer src="/v2-navigation.js?v=1"></script><script defer src="/feed-ad-engine.js?v=20261211-delivery"></script>' + (oneTagEnabled(env) && !fallbackUsed ? oneTagLoader : "") + (headerBannerEnabled(env) && !fallbackUsed ? headerBannerLoader : "") + '</body></html>';
  // Keep the built-in library usable without treating a partial catalog as the indexed page.
  return new Response(request.method === "HEAD" ? null : html,{status:retryCanonicalBrowse ? 503 : 200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store",...(retryCanonicalBrowse ? {"Retry-After":"120"} : {})}});
}

export class Counter extends DurableObject {
  async fetch(request) {
    const event = await request.json();
    const sql = this.ctx.storage.sql;
    if(event.kind==="importPublishBatch"||event.kind==="importPublishStatus"){
      sql.exec("CREATE TABLE IF NOT EXISTS links (id TEXT NOT NULL UNIQUE, title TEXT NOT NULL)");
      if(event.kind==="importPublishStatus"){
        return Response.json({published:sql.exec("SELECT COUNT(*) AS n FROM links").one().n,status:"live"});
      }
      const existing=curatedCatalog();
      let published=0,duplicates=event.duplicates||0,rejected=event.rejected||0;
      this.ctx.storage.transactionSync(()=>{
        for(const row of event.rows){
          if(existing.has(row.id)){duplicates++;continue;}
          const inserted=sql.exec("INSERT OR IGNORE INTO links(id,title) VALUES (?,?) RETURNING id",row.id,row.title).toArray().length;
          if(inserted) published++; else duplicates++;
        }
      });
      if(published){this.catalog=undefined;this.leaders=undefined;}
      return Response.json({published,duplicates,rejected,status:"live"});
    }
    if (event.kind === "addLink" || event.kind === "listLinks" || event.kind === "browseLinks") {
      if (!this.linkTablesReady) {
      sql.exec("CREATE TABLE IF NOT EXISTS links (id TEXT NOT NULL UNIQUE, title TEXT NOT NULL)");
      sql.exec("CREATE TABLE IF NOT EXISTS contest_entries (video_id TEXT PRIMARY KEY, handle TEXT NOT NULL)");
      this.linkTablesReady = true;
      }
      if (event.kind === "addLink") {
        if (curatedVideos.some(([id]) => id === event.id)) return Response.json({added:false});
        const eligibleHandle = contestOpen() ? event.handle : "";
        const added = this.ctx.storage.transactionSync(() => {
          const inserted = sql.exec("INSERT OR IGNORE INTO links(id,title) VALUES (?,?) RETURNING id", event.id, event.title).toArray().length > 0;
          if (inserted && eligibleHandle) {
            sql.exec("INSERT INTO contest_entries(video_id,handle) VALUES (?,?)", event.id, eligibleHandle);
          }
          return inserted;
        });
        if (added) { this.catalog = undefined; this.leaders = undefined; }
        return Response.json({added,credited: Boolean(added && eligibleHandle)});
      }
      if (event.kind === "browseLinks") {
        if (!this.catalog) {
          const saved = sql.exec("SELECT id,title FROM links ORDER BY rowid").toArray();
          const combined = curatedCatalog();
          for (const {id,title} of saved) {
            // Stored entries are newer and their verified titles take precedence.
            combined.delete(id);
            combined.set(id,title);
          }
          this.catalog = Array.from(combined, ([id,title]) => ({id,title,category:classifyTitle(title,id)}));
        }
        const query = event.q.toLowerCase();
        const matches = this.catalog.filter(row =>
          (!event.category || row.category === event.category) && row.title.toLowerCase().includes(query)
        );
        if (event.sort === "recent") matches.reverse();
        else if (event.sort === "title") matches.sort((a,b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
        else matches.sort((a,b) => {
          if (!query && !event.category) {
            const featured = Number(b.id === featuredVideo.id) - Number(a.id === featuredVideo.id);
            if (featured) return featured;
          }
          return stableMix(a.id) - stableMix(b.id) || a.id.localeCompare(b.id);
        });
        matches.sort((a,b)=>Number(placeholderTitle(a.title))-Number(placeholderTitle(b.title)));
        const total = matches.length;
        const pages = Math.max(1,Math.ceil(total/24));
        const page = Math.min(event.page,pages);
        const rows = matches.slice((page-1)*24,page*24);
        this.leaders ??= sql.exec("SELECT handle, COUNT(*) AS additions FROM contest_entries GROUP BY handle ORDER BY additions DESC, handle LIMIT 25").toArray();
        return Response.json({rows,total,page,pages,leaders:this.leaders});
      }
      return Response.json(sql.exec("SELECT id,title FROM links ORDER BY rowid DESC LIMIT 100").toArray());
    }
    if (!this.statsTablesReady) {
      sql.exec("CREATE TABLE IF NOT EXISTS totals (key TEXT PRIMARY KEY, n INTEGER NOT NULL)");
      sql.exec("CREATE TABLE IF NOT EXISTS seen (day TEXT, id TEXT, PRIMARY KEY(day,id))");
      this.statsTablesReady = true;
    }
    const day = new Date().toISOString().slice(0,10);
    const uniqueKey = "unique:"+day;
    const inc = key => sql.exec("INSERT INTO totals VALUES (?,1) ON CONFLICT(key) DO UPDATE SET n=n+1",key);
    const read = key => sql.exec("SELECT n FROM totals WHERE key=?",key).toArray()[0]?.n || 0;
    // Bootstrap only once per UTC day, including when upgrading an existing database.
    // Keep initialization and event mutation atomic so duplicate IDs cannot inflate counts.
    this.ctx.storage.transactionSync(() => {
      if (this.statsDay !== day) {
        if (!sql.exec("SELECT n FROM totals WHERE key=?",uniqueKey).toArray().length) {
          const count = sql.exec("SELECT COUNT(*) AS n FROM seen WHERE day=?",day).one().n;
          sql.exec("INSERT INTO totals(key,n) VALUES (?,?)",uniqueKey,count);
        }
      }
      if(event.kind==="view"){
        inc("views");inc("views:"+day);
        inc("source:"+day+":"+validSource(event.source));
        if(event.id && sql.exec("INSERT OR IGNORE INTO seen(day,id) VALUES (?,?) RETURNING id",day,event.id).toArray().length) inc(uniqueKey);
      } else if(["eligible","adFree","adRequest","adFilled"].includes(event.kind)) inc(event.kind+":"+day);
      else if(event.kind==="play"||event.kind==="video"||event.kind==="store"||event.kind==="sponsor") inc(event.kind);
      if (this.statsDay !== day) {
        sql.exec("DELETE FROM seen WHERE day < ?",day);
      }
    });
    this.statsDay = day;
    if (event.minimal === true && ["play","video","store","sponsor","eligible","adFree","adRequest","adFilled"].includes(event.kind)) {
      return new Response(null,{status:204});
    }
    const keys = ["views","views:"+day,uniqueKey,"eligible:"+day,"adFree:"+day,"adRequest:"+day,"adFilled:"+day,"video","play","store","sponsor",...trafficSources.map(source=>"source:"+day+":"+source)];
    const counts = new Map(sql.exec("SELECT key,n FROM totals WHERE key IN ("+keys.map(()=>"?").join(",")+")",...keys).toArray().map(row=>[row.key,row.n]));
    const count = key => counts.get(key) || 0;
    return Response.json({total:count("views"),today:count("views:"+day),uniqueToday:count(uniqueKey),eligibleToday:count("eligible:"+day),adFreeToday:count("adFree:"+day),adRequestsToday:count("adRequest:"+day),adFilledToday:count("adFilled:"+day),videoClicks:count("video"),embeddedPlayClicks:count("play"),storeClicks:count("store"),sponsorClicks:count("sponsor"),sourcesToday:Object.fromEntries(trafficSources.map(source=>[source,count("source:"+day+":"+source)]))});
  }
}
const adHost = "ytboob.chrisdauksza.workers.dev";
const trafficStarsFormats = new Set(["native","rectangle","additional"]);
function retiredAdFrame(request) {
  return new Response(request.method === "HEAD" ? null : "Ad wrapper retired", {
    status:410,
    headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}
  });
}
const headerBannerLoader = '<script defer src="/header-banner.js?v=20261211-delivery"></script>';
const headerBannerSlot = '<aside class="ts-header-banner" data-ts-header-banner aria-label="Advertisement" hidden><small>Advertisement</small><div class="ts-header-creative"></div></aside>';
function headerBannerEnabled(env) { return env.DIRECTORY_ADS_ENABLED === "true" && env.HEADER_BANNER_ENABLED === "true"; }
const oneTagLoader = '<script defer src="/onetag-loader.js?v=20261211"></script>';
function oneTagEnabled(env) { return env.DIRECTORY_ADS_ENABLED === "true" && env.ONETAG_ENABLED === "true"; }
function navigationProtection(response, directAds=false, oneTag=false) {
  const headers = new Headers(response.headers);
  const adScripts = (directAds ? " https://cdn.tybacogytygogi.com/sdk/v1/ https://jssdk.tybacogytygogi.com" : "") + (oneTag && response.status === 200 ? " https://cdn.fozekikikiminu.com/sdk/v1/dd.onetag.js" : "");
  // MasterSpot can return a banner frame as well as native creatives. Permit only the configured provider origin on ad-enabled pages.
  const adFrames = directAds ? " https://tybacogytygogi.com" : "";
  headers.set("Content-Security-Policy", "script-src 'self'"+adScripts+" https://static.cloudflareinsights.com/beacon.min.js https://static.cloudflareinsights.com/beacon.min.js/; script-src-attr 'none'; object-src 'none'; base-uri 'self'; frame-src https://www.youtube.com https://www.youtube-nocookie.com"+adFrames);
  headers.set("Cache-Control","no-store");
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}

async function dtubeFrontend(request, env) {
  const url = new URL(request.url);
  const assetUrl = new URL("/dtube-port/index.html", url.origin);
  const assetRequest = new Request(assetUrl, {method: request.method, headers: request.headers});
  let response = await env.ASSETS.fetch(assetRequest);
  if (!response.ok || !response.headers.get("Content-Type")?.includes("text/html")) return response;
  const directAds = env.DIRECTORY_ADS_ENABLED === "true";
  const useOneTag = oneTagEnabled(env);
  const rewriter = new HTMLRewriter()
    .on("#port-app", {element(el) {
      if (directAds) el.setAttribute("data-ads-approved", "true");
    }})
    .on("head", {element(el) {
      el.append('<link rel="canonical" href="https://ytboob.net' + escapeHtml(url.pathname === "/directory" ? "/directory" : "/") + '">', {html:true});
      if (useOneTag) el.append(oneTagLoader, {html:true});
    }});
  response = rewriter.transform(response);
  return navigationProtection(response, directAds, useOneTag);
}

function directoryFallback(request,url) {
  try {
    const params = url.searchParams;
    const q = (params.get("q") || "").trim().slice(0,160).toLowerCase();
    const requestedCategory = params.get("category") || "";
    const category = categories.includes(requestedCategory) ? requestedCategory : "";
    const sort = params.get("sort") || "mixed";
    const pageNumber = Math.max(1,parseInt(params.get("page"),10) || 1);

    const videos = [];
    const seen = new Set();
    for (let i=0; i<curatedVideos.length; i++) {
      const entry = curatedVideos[i];
      if (!Array.isArray(entry) || entry.length < 2) continue;
      const id = entry[0], title = entry[1];
      if (typeof id !== "string" || typeof title !== "string") continue;
      if (!/^[\w-]{11}$/.test(id)) continue;
      if (seen.has(id)) continue;
      seen.add(id);
      const videoCategory = classifyTitle(title,id);
      if (q && !title.toLowerCase().includes(q)) continue;
      if (category && videoCategory !== category) continue;
      videos.push({id,title,category:videoCategory,index:i});
    }
    if (sort === "title") videos.sort((a,b)=>a.title.localeCompare(b.title));
    else if (sort === "recent") videos.reverse();
    else videos.sort((a,b)=>stableMix(a.id)-stableMix(b.id));

    const total = videos.length;
    const pages = Math.max(1,Math.ceil(total/24));
    const page = Math.max(1,Math.min(pages,pageNumber));
    const rows = videos.slice((page-1)*24,page*24);
    if (params.get("format") === "json") {
      return new Response(request.method === "HEAD" ? null : JSON.stringify({page,pages,total,degraded:true,videos:rows.map(v=>({id:v.id,title:v.title,category:v.category,url:"https://www.youtube.com/watch?v="+v.id}))}),{headers:{"Content-Type":"application/json; charset=utf-8","X-Robots-Tag":"noindex","Cache-Control":"no-store"}});
    }

    const choices = categories.map(name=>'<option value="'+escapeHtml(name)+'"'+(category===name?' selected':'')+'>'+escapeHtml(name)+'</option>').join("");
    const cards = renderVideoCards(rows);
    const pageLink = n => {
      const next = new URLSearchParams();
      if (q) next.set("q",q);
      if (category) next.set("category",category);
      if (sort !== "mixed") next.set("sort",sort);
      if (n > 1) next.set("page",String(n));
        return '<a href="/directory'+(next.size?'?'+escapeHtml(next.toString()):'')+'">'+(n<page?'Previous':'Next')+'</a>';
    };
    const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="rating" content="adult"><title>18+ YouTube Video Directory | YTBOOB.net</title><link rel="stylesheet" href="/style.css?v=20261211-heading"></head><body class="directory-overlay-gate"><section id="age-notice" aria-labelledby="age-title"><div class="entry-card"><p class="entry-brand">YT<span>BOOB</span>.NET</p><p class="entry-rating">18+ ONLY · CONTENT NOTICE</p><h2 id="age-title">Before you enter</h2><p>YTBOOB is an independent directory of links to videos uploaded to YouTube by third parties. We do not host or own the linked videos and are not affiliated with YouTube or Google.</p><p>Linked videos may contain nudity, mature themes or material some viewers find offensive. YouTube maintains its own content policies and moderation procedures. We do not independently verify every video or guarantee its content, availability, accuracy or suitability.</p><p>External websites may have separate privacy practices, terms and advertising. To the extent permitted by applicable law, YTBOOB disclaims liability arising from your voluntary access to third-party content.</p><p class="entry-confirm"><strong>By clicking ENTER, you affirm that you are at least 18 years old, understand this notice and voluntarily choose to continue under our <a href="/terms">Terms of Use</a> and <a href="/privacy">Privacy Policy</a>.</strong></p><button id="age-accept" type="button">ENTER</button><a class="entry-exit" href="about:blank">Leave site</a><noscript><p>JavaScript is required to acknowledge this notice.</p></noscript></div></section><script defer src="/age-notice.js?v=20261211-single"></script><header><a class="brand" href="/">YTBOOB.NET</a><nav><a href="/">Home</a> · <a href="/directory">Directory</a></nav></header><main style="max-width:980px;margin:2rem auto;padding:1rem"><h1>18+ YouTube video directory</h1><form method="get" action="/directory"><label>Search titles <input name="q" type="search" value="'+escapeHtml(q)+'"></label><label>Category <select name="category"><option value="">All categories</option>'+choices+'</select></label><label>Sort <select name="sort"><option value="mixed">Mixed</option><option value="recent"'+(sort==="recent"?' selected':'')+'>Newest added</option><option value="title"'+(sort==="title"?' selected':'')+'>Title A–Z</option></select></label><button>Search</button></form><p>'+total+' matching videos · Page '+page+' of '+pages+'</p><ul class="video-feed">'+cards+'</ul><nav aria-label="Result pages">'+(page>1?pageLink(page-1):'')+' '+(page<pages?pageLink(page+1):'')+'</nav></main><script defer src="/directory-player.js?v=20261210-contest"></script></body></html>';
    return new Response(request.method==="HEAD"?null:html,{status:503,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Retry-After":"120"}});
  } catch (error) {
    console.error("Directory fallback failed",error);
    const html = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>YTBOOB video directory</title><body><h1>18+ YouTube video directory</h1><p>The directory is recovering. Try again shortly.</p><a href="/">Return home</a></body></html>';
    return new Response(request.method==="HEAD"?null:html,{status:503,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Retry-After":"120"}});
  }
}
export default {async fetch(request,env){
 const u=new URL(request.url);
 if (["GET","HEAD"].includes(request.method) && ["/","/directory","/directory/","/index","/index.html"].includes(u.pathname) && ["ad-free","ads"].includes(u.searchParams.get("view"))) {
   u.searchParams.delete("view");
   return Response.redirect(u.href,301);
 }
 if(["GET","HEAD"].includes(request.method) && (u.hostname==="www.ytboob.net" || ["/index","/index.html","/directory/"].includes(u.pathname))) {
   u.hostname="ytboob.net";u.protocol="https:";
   if(["/index","/index.html"].includes(u.pathname)) u.pathname="/";
   if(u.pathname==="/directory/") u.pathname="/directory";
   return Response.redirect(u.href,301);
 }
 if(u.pathname.startsWith('/ad-frame/')) return retiredAdFrame(request);
 if(u.hostname===adHost || u.hostname==="ads.ytboob.net") {
   if(!['GET','HEAD'].includes(request.method)) return new Response('Forbidden',{status:403});
   return Response.redirect('https://ytboob.net' + u.pathname + u.search,302);
 }
 if (["GET","HEAD"].includes(request.method)) {
   const topic=topicCollections.find(p=>p.path===u.pathname);
   if(topic) return topicPage(request,topic);
 }
 if(u.pathname==="/api/import-review") return reviewImport(request,env);
 if(u.pathname==="/admin/import") {
   if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Method not allowed",{status:405});
   try{const r=await env.ASSETS.fetch(new Request(new URL("/import-review.html",u.origin),request));return new Response(r.body,{status:r.status,headers:{...Object.fromEntries(r.headers),...importHeaders,"Content-Security-Policy":"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}});}catch{return unavailable("Import page unavailable");}
 }
 if(u.pathname==="/directory") {
   if (["GET","HEAD"].includes(request.method)) {
     const alias = directoryCanonicalAlias(u);
     if (alias) return Response.redirect(alias,301);
     if (u.searchParams.get("format") !== "json") {
       try { return await dtubeFrontend(request,env); }
       catch(error) { console.error("DTube directory frontend failed",error); return unavailable("The video interface is temporarily unavailable."); }
     }
   }
   try { return navigationProtection(await directory(request,env), false, false); }
   catch(error) {
     console.error("Directory route failed",error);
     if (!["GET","HEAD"].includes(request.method)) return unavailable("The directory could not complete this request. Please try again.");
     return navigationProtection(directoryFallback(request,u));
   }
 }
 if (["GET","HEAD"].includes(request.method) && u.pathname==="/dtube-port/index.html") {
   const target = new URL("/", u.origin);
   target.search = u.search;
   return Response.redirect(target.href,301);
 }
 if (["GET","HEAD"].includes(request.method) && u.pathname==="/" && u.searchParams.get("archive") !== "1") {
   try { return await dtubeFrontend(request,env); }
   catch(error) { console.error("DTube homepage frontend failed",error); return unavailable("The video interface is temporarily unavailable."); }
 }
 if(u.pathname!=="/api/stats") {
   try {
     const response = await env.ASSETS.fetch(request);
     if (u.pathname === "/" && response.ok && response.headers.get("Content-Type")?.includes("text/html") && request.method === "GET" && u.searchParams.get("archive") !== "1") {
       const rows = Array.from(curatedCatalog(),([id,title])=>({id,title,category:classifyTitle(title,id)})).filter(row=>!placeholderTitle(row.title)).slice(0,8);
       const section = '<section aria-labelledby="home-videos"><h2 id="home-videos">Featured videos</h2><p><a href="/directory">Browse the complete video directory</a> for more videos, categories and community submissions.</p><div class="feed-shell"><ul class="video-feed">'+renderVideoCards(rows,true)+'</ul></div><p><a class="button" href="/directory">Browse all videos</a> · <a href="/directory?sort=recent">Recently added</a></p></section>';
       const rewriter = new HTMLRewriter().on("#catalog-categories",{element(el){el.before(section,{html:true});}});
       const banner = headerBannerEnabled(env);
       if (oneTagEnabled(env) || banner) rewriter.on("head",{element(el){el.append((oneTagEnabled(env) ? oneTagLoader : "") + (banner ? headerBannerLoader : ""),{html:true});}});
       if (banner) rewriter.on("#home",{element(el){el.prepend(headerBannerSlot,{html:true});}});
       return navigationProtection(rewriter.transform(response),banner,oneTagEnabled(env));
     }
     if (["/","/index","/index.html"].includes(u.pathname)) return navigationProtection(response);
     return response;
   }
   catch(error) { console.error("Asset request failed",error); return unavailable("Static assets temporarily unavailable"); }
 }
 if(!["GET","HEAD","POST"].includes(request.method)) return new Response("Method not allowed",{status:405,headers:{"Allow":"GET, HEAD, POST"}});
 let event={kind:"read"};
 if(request.method==="POST"){
   if(request.headers.get("Origin")!==u.origin) return new Response("Forbidden",{status:403});
   if(!request.headers.get("Content-Type")?.startsWith("application/json")) return new Response("Unsupported",{status:415});
   try{const body=await boundedText(request,512);if(body===null)return new Response("Too large",{status:413});const data=JSON.parse(body);if(!["view","play","video","store","sponsor","eligible","adFree","adRequest","adFilled"].includes(data.kind))throw Error();event={kind:data.kind,id:typeof data.id==="string"&&/^[a-f0-9-]{36}$/.test(data.id)?data.id:null,source:validSource(data.source),minimal:data.minimal===true&&data.kind!=="view"};}catch{return new Response("Invalid event",{status:400});}
 }
 try {
   const result=await env.COUNTER.get(env.COUNTER.idFromName("site")).fetch("https://counter.internal/",{method:"POST",body:JSON.stringify(event)});
   if (!result.ok) throw new Error("Counter returned " + result.status);
   if (event.minimal && result.status===204) return new Response(null,{status:204,headers:{"Cache-Control":"no-store"}});
   const stats = await result.json();
   if (!stats || !["total","today","uniqueToday"].every(key => Number.isFinite(stats[key]) && stats[key] >= 0)) {
     throw new Error("Counter returned invalid statistics");
   }
   return new Response(request.method==="HEAD" ? null : JSON.stringify(stats),{headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
 } catch(error) {
   console.error("Counter request failed",error);
   const failure=unavailable("Statistics temporarily unavailable");
   return request.method==="HEAD" ? new Response(null,{status:failure.status,headers:failure.headers}) : failure;
 }
}};

