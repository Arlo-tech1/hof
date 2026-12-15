import monochromePortrait from "../../assets/media/monochrome-portrait.webp";
import work03 from "../../assets/media/work-03.webp";
import spotlight from "../../assets/media/spotlight.webp";
import pinkCollab from "../../assets/media/pink-collab.webp";
import work09 from "../../assets/media/work-09.webp";
import floralSet from "../../assets/media/floral-set.webp";
import studioInMotion from "../../assets/media/studio-in-motion.webp";
import work05 from "../../assets/media/work-05.webp";
import work07 from "../../assets/media/work-07.webp";
import oliveStudy from "../../assets/media/olive-study.webp";
import work01 from "../../assets/media/work-01.webp";
import lilacTrain from "../../assets/media/lilac-train.webp";
import scarletGown from "../../assets/media/scarlet-gown.webp";
import blueGown from "../../assets/media/blue-gown.webp";
import silverRipples from "../../assets/media/silver-ripples.webp";
import pinkAndGreen from "../../assets/media/pink-and-green.webp";
import work04 from "../../assets/media/work-04.webp";
import work10 from "../../assets/media/work-10.webp";
import traditionalRed from "../../assets/media/traditional-red.webp";
import emeraldBalcony from "../../assets/media/emerald-balcony.webp";
import redInProfile from "../../assets/media/red-in-profile.webp";
import limeAndLace from "../../assets/media/lime-and-lace.webp";

export const galleries = [
  {
    id: "portrait",
    name: "Portrait",
    tagline: "Faces and expressions",
    description: "Studio portraits in soft light, deep shadow and monochrome.",
    cover: monochromePortrait,
    photos: [
      {
        id: "monochrome-portrait",
        title: "Monochrome",
        src: monochromePortrait,
        alt: "Black-and-white close-up of a woman resting her cheek on her hand",
      },
      {
        id: "work-03",
        title: "Warm Tone Study",
        src: work03,
        alt: "Woman in a white tank and jeans seated on a wooden crate",
        year: "2024",
      },
      {
        id: "spotlight",
        title: "In the Spotlight",
        src: spotlight,
        alt: "Seated woman in navy framed by a circle of light",
      },
      {
        id: "pink-collab",
        title: "Floral Portrait",
        src: pinkCollab,
        alt: "Close portrait of a woman wearing a pink floral dress",
      },
      {
        id: "work-09",
        title: "White on Black",
        src: work09,
        alt: "Man in a white shirt and beanie standing against a dark studio wall",
      },
    ],
  },
  {
    id: "editorial",
    name: "Editorial",
    tagline: "Colour, styling and movement",
    description: "Fashion stories built around a look, a set and a gesture.",
    cover: floralSet,
    photos: [
      {
        id: "floral-set",
        title: "The Green Set",
        src: floralSet,
        alt: "Model carrying a bag on a green set framed by flowers",
      },
      {
        id: "studio-in-motion",
        title: "In Motion",
        src: studioInMotion,
        alt: "Model in an orange and white jacket lifting one foot",
      },
      {
        id: "work-05",
        title: "The Gentleman",
        src: work05,
        alt: "Man in a pinstripe suit with a rose boutonnière against a red backdrop",
        year: "2025",
      },
      {
        id: "work-07",
        title: "Reach",
        src: work07,
        alt: "Woman in orange reaching toward the lens between green leaves",
        year: "2024",
      },
      {
        id: "olive-study",
        title: "Olive Study",
        src: oliveStudy,
        alt: "Model leaning toward a handbag against a textured olive backdrop",
      },
      {
        id: "work-01",
        title: "White Light",
        src: work01,
        alt: "Woman in a white mini dress beside striped studio shadows",
        year: "2025",
      },
    ],
  },
  {
    id: "eveningwear",
    name: "Eveningwear",
    tagline: "Gowns and occasion wear",
    description: "Full-length looks and details from formalwear sessions.",
    cover: lilacTrain,
    photos: [
      {
        id: "lilac-train",
        title: "Lilac Train",
        src: lilacTrain,
        alt: "Woman in a black gown with lavender ruffles extending her gloved arms",
      },
      {
        id: "scarlet-gown",
        title: "Scarlet",
        src: scarletGown,
        alt: "Studio portrait of a woman in a scarlet gown with one hand raised to her hair",
      },
      {
        id: "blue-gown",
        title: "Blue Hour",
        src: blueGown,
        alt: "Woman in a blue sequined gown with a sculptural neckline",
      },
      {
        id: "silver-ripples",
        title: "Silver Ripples",
        src: silverRipples,
        alt: "Woman in a black dress with white feather trim above a ripple pattern",
      },
      {
        id: "pink-and-green",
        title: "Pink and Green",
        src: pinkAndGreen,
        alt: "Smiling woman in a pink gown with green appliqué against a pale backdrop",
      },
      {
        id: "work-04",
        title: "Crimson Train",
        src: work04,
        alt: "Full-length red gown with a long train against a dark backdrop",
        year: "2024",
      },
      {
        id: "work-10",
        title: "Pretty in Pink",
        src: work10,
        alt: "Woman in a floor-length pink dress against a warm painted backdrop",
        year: "2024",
      },
    ],
  },
  {
    id: "location",
    name: "On Location",
    tagline: "Beyond the studio",
    description: "Portraits framed by interiors, architecture and the light on location.",
    cover: traditionalRed,
    photos: [
      {
        id: "traditional-red",
        title: "Red Regalia",
        src: traditionalRed,
        alt: "Man in red traditional attire and cap holding a walking stick in a warmly lit lobby",
      },
      {
        id: "emerald-balcony",
        title: "Above the Lobby",
        src: emeraldBalcony,
        alt: "Smiling woman in a green lace blouse beside a glass balustrade",
      },
      {
        id: "red-in-profile",
        title: "In Passing",
        src: redInProfile,
        alt: "Side view of a man with a walking stick stepping past a console table",
      },
      {
        id: "lime-and-lace",
        title: "Lime and Lace",
        src: limeAndLace,
        alt: "Full-length portrait of a woman in green beside a large planter and a wood-panelled wall",
      },
    ],
  },
];

export const getGallery = (id) => galleries.find((gallery) => gallery.id === id) || null;
