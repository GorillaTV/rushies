// "Did you know?" facts for Chapter 1, grounded in the National Museum of
// Australia gold-rush resources. Written for Year 5-6 readers.

export interface Fact {
  title: string;
  text: string;
}

/** Shared citation shown on every "Did you know?" card. */
export const FACT_SOURCE =
  "Source: National Museum of Australia \u2014 \u201cDefining Moments: Gold rushes\u201d (nma.gov.au)";

export const PANNING_FACTS: Fact[] = [
  {
    title: "Did you know? — Alluvial gold",
    text: "The first gold diggers looked for 'alluvial' gold: tiny flakes and nuggets washed out of rocks by rivers over thousands of years. You could find it with just a pan and water.",
  },
  {
    title: "Did you know? — How panning works",
    text: "A digger scooped gravel into a pan, added water, and swirled it. Gold is heavy, so it sank to the bottom while the lighter dirt and sand washed over the edge.",
  },
  {
    title: "Did you know? — A world on the goldfields",
    text: "People came from all over the world: Britain, Ireland, China, the United States, Germany, Italy and many more. Ballarat became one of the most multicultural places on Earth.",
  },
  {
    title: "Did you know? — Gold fever",
    text: "When gold was found near Ballarat in 1851, towns nearly emptied as workers rushed to the diggings. Some ships were left in the harbour because their sailors ran off to find gold!",
  },
  {
    title: "Did you know? — The easy gold runs out",
    text: "The surface gold near rivers was found quickly. As it ran out, diggers had to dig deep shafts into the ground — harder, costlier and more dangerous work.",
  },
];

export function randomFact(): Fact {
  return PANNING_FACTS[Math.floor(Math.random() * PANNING_FACTS.length)];
}

// Chapter 2 facts: deep-lead mining and the Miner's Licence.
export const MINING_FACTS: Fact[] = [
  {
    title: "Did you know? — Deep leads",
    text: "When the surface gold ran out, diggers sank deep shafts to reach ancient buried riverbeds called 'leads'. They dug through soil, clay and gravel — sometimes more than 30 metres down.",
  },
  {
    title: "Did you know? — The Miner's Licence",
    text: "Every digger had to buy a licence costing 30 shillings a month. You had to pay it whether or not you found any gold — and many diggers thought that was deeply unfair.",
  },
  {
    title: "Did you know? — Licence hunts",
    text: "Gold Commissioners and troopers carried out 'licence hunts', stopping diggers to demand their licence. If you couldn't show one, you could be fined, chained up or arrested.",
  },
  {
    title: "Did you know? — No vote, no say",
    text: "Diggers paid the government's fees but were not allowed to vote. They had no say in the laws they had to obey. Anger over this helped spark the Eureka rebellion.",
  },
];

export function randomMiningFact(): Fact {
  return MINING_FACTS[Math.floor(Math.random() * MINING_FACTS.length)];
}

// Chapter 3 facts: the Eureka Stockade and its democratic legacy.
export const EUREKA_FACTS: Fact[] = [
  {
    title: "Did you know? — The Monster Meeting",
    text: "In late 1854 thousands of angry diggers gathered on Bakery Hill in Ballarat. They wanted fair laws, an end to the licence, and the right to vote. Many burned their licences in protest.",
  },
  {
    title: "Did you know? — Peter Lalor",
    text: "The diggers chose an Irishman named Peter Lalor as their leader. Years later he was elected to the Victorian parliament \u2014 the very system the diggers had been shut out of.",
  },
  {
    title: "Did you know? — The Eureka Flag",
    text: "The diggers raised a blue flag showing the white stars of the Southern Cross. Under it they swore an oath: 'We swear by the Southern Cross to stand truly by each other and fight to defend our rights and liberties.'",
  },
  {
    title: "Did you know? — The Stockade",
    text: "The diggers built a rough fence \u2014 a 'stockade' \u2014 from timber slabs and overturned carts. Before dawn on 3 December 1854, soldiers and police attacked and overran it in about twenty minutes.",
  },
  {
    title: "Did you know? — A win in the end",
    text: "Though the diggers lost the battle, they won the argument. In 1855 the hated licence was replaced by a cheap 'Miner's Right' that also gave miners the vote. Eureka helped build Australian democracy.",
  },
];

export function randomEurekaFact(): Fact {
  return EUREKA_FACTS[Math.floor(Math.random() * EUREKA_FACTS.length)];
}
