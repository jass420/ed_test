import { PassageSection } from "./types";

export const PASSAGE_TITLE = "The Secret Life of Honeybees";
export const PASSAGE_ID = "passage-1";

export const PASSAGE_SECTIONS: PassageSection[] = [
  {
    id: "section-1",
    title: "A World Inside the Hive",
    content:
      "Inside every beehive, there is a world more organized than most human cities. A single hive can contain up to 60,000 bees, and every single one has a job to do.",
    order: 0,
  },
  {
    id: "section-2",
    title: "The Queen Bee",
    content:
      "At the center of the hive is the queen bee. She is the only bee that lays eggs—up to 2,000 per day during summer. Despite her title, the queen doesn't actually make decisions for the hive. Her main job is simply to lay eggs and keep the colony growing.",
    order: 1,
  },
  {
    id: "section-3",
    title: "The Worker Bees",
    content:
      "The worker bees are all female, and they do everything else. Young workers stay inside the hive, cleaning cells, feeding larvae, and building honeycomb from wax they produce from their own bodies. As they get older, they graduate to guarding the hive entrance. The oldest workers become foragers, flying up to five miles from the hive to collect nectar and pollen.",
    order: 2,
  },
  {
    id: "section-4",
    title: "The Drones",
    content:
      "Male bees are called drones. They don't collect food, don't guard the hive, and don't have stingers. Their only purpose is to mate with queens from other hives. In autumn, when food becomes scarce, the workers push the drones out of the hive to conserve resources.",
    order: 3,
  },
  {
    id: "section-5",
    title: "The Waggle Dance",
    content:
      "Bees communicate through dancing. When a forager finds a good source of flowers, she returns to the hive and performs a 'waggle dance' that tells other bees exactly where to find the food. The angle of her dance shows the direction relative to the sun, and the length of her waggle shows the distance.",
    order: 4,
  },
  {
    id: "section-6",
    title: "A Legacy of Honey",
    content:
      "This tiny insect has been making honey the same way for over 100 million years. Every spoonful of honey represents the life's work of about twelve bees.",
    order: 5,
  },
];
