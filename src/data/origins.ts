// Character origins — drawn from nationalities genuinely present on the Victorian
// goldfields and at the Eureka Stockade (per National Museum of Australia,
// "Gold rushes" and "Eureka Stockade" defining-moments resources).
// Backstory snippets are written for Year 5-6 readers and kept historically grounded.

export interface Origin {
  id: string;
  /** Where the digger came from, shown in the story. */
  homeland: string;
  /** A first name in keeping with the homeland (kept simple and respectful). */
  name: string;
  /** Why they sailed to the goldfields — short, age-appropriate, grounded. */
  backstory: string;
  /** A true historical note tied to this group at Ballarat/Eureka. */
  fact: string;
}

export const ORIGINS: Origin[] = [
  {
    id: "ireland",
    homeland: "Ireland",
    name: "Patrick",
    backstory:
      "You left Ireland after years of hunger and hard times, boarding a crowded ship for the long voyage to Victoria. You have heard the goldfields can make a poor person rich.",
    fact: "Many Irish diggers were on the goldfields. Peter Lalor, an Irishman, became the leader chosen by the miners at the Eureka Stockade.",
  },
  {
    id: "england",
    homeland: "England",
    name: "Thomas",
    backstory:
      "You were a farm worker in England earning barely enough to eat. When word of Australian gold reached your village, you spent your last savings on a ticket to Melbourne.",
    fact: "English diggers were the largest group on the goldfields, alongside people from Scotland, Wales and Ireland.",
  },
  {
    id: "scotland",
    homeland: "Scotland",
    name: "Hamish",
    backstory:
      "You sailed from Scotland, leaving behind cold stone cottages and few jobs. You hope a lucky strike of gold will change your family's fortunes forever.",
    fact: "Scottish diggers brought mining know-how from the old country and helped sink some of the deepest shafts at Ballarat.",
  },
  {
    id: "italy",
    homeland: "Italy",
    name: "Raffaello",
    backstory:
      "You travelled all the way from Italy, curious and bold, chasing the same dream as thousands of others. You write down everything you see in a small notebook.",
    fact: "Raffaello Carboni, an Italian digger, took part in the Eureka Stockade and later wrote a famous eyewitness book about it.",
  },
  {
    id: "china",
    homeland: "southern China",
    name: "Wei",
    backstory:
      "You journeyed from a village in southern China, joining many others crossing the sea to the place they called 'New Gold Mountain'. You plan to work hard and send money home.",
    fact: "Thousands of Chinese diggers came to the Victorian goldfields. They often worked ground that others had left behind, sharing their water and tools.",
  },
  {
    id: "germany",
    homeland: "Germany",
    name: "Friedrich",
    backstory:
      "You left the German states looking for a fresh start far from war and poverty. The promise of gold in Australia seemed worth the months at sea.",
    fact: "German diggers were among the many nationalities at Eureka. Frederick Vern, a German, was one of the rebellion's loud voices.",
  },
  {
    id: "usa",
    homeland: "the United States",
    name: "Nathaniel",
    backstory:
      "You had already chased gold in California before sailing on to Australia. You know the work is hard, but you cannot resist the lure of a new rush.",
    fact: "Some American diggers at Ballarat formed a group called the Independent Californian Rangers during the Eureka unrest.",
  },
  {
    id: "wales",
    homeland: "Wales",
    name: "Gwilym",
    backstory:
      "You came from the coal valleys of Wales, used to working deep underground. You believe your strong back and steady hands will serve you well on the diggings.",
    fact: "Welsh miners were respected for their underground skill, valuable once the easy creek gold ran out and shafts went deep.",
  },
];

export function pickRandomOrigin(): Origin {
  return ORIGINS[Math.floor(Math.random() * ORIGINS.length)];
}

export function getOrigin(id: string): Origin {
  return ORIGINS.find((o) => o.id === id) ?? ORIGINS[0];
}
