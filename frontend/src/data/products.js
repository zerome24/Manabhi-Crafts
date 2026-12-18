import { SITE_CONFIG } from "../config/siteConfig.js";

/**
 * Product catalogue dataset for Manabhi Crafts.
 * All photographs are genuine original images from /products/.
 * Prices remain null until official catalogue pricing is provided,
 * and display as "Price on request".
 */

export function formatProductPrice(price) {
  if (typeof price === "number" && Number.isFinite(price)) {
    return `₹${price.toLocaleString("en-IN")}`;
  }
  return "Price on request";
}

export const CATEGORIES = [
  {
    id: "all",
    name: "All Products",
    slug: "all",
    description:
      "Thoughtful handmade floral creations, bouquets, accessories, and gifts.",
  },
  {
    id: "floral-creations",
    name: "Floral Creations",
    slug: "floral-creations",
    tagline: "Handmade blooms shaped stem by stem.",
    description:
      "Handcrafted daisy pots and floral garlands designed to brighten everyday spaces.",
    image: "/images/products/rainbow-daisy-pots.jpeg",
    aspect: "4/3",
  },
  {
    id: "handmade-bouquets",
    name: "Handmade Bouquets",
    slug: "handmade-bouquets",
    tagline: "Wrapped with ribbon and care.",
    description:
      "Handcrafted tulip and mixed-flower bouquets styled in ribbon-tied wrapping.",
    image: "/images/products/pink-tulip-bouquet.jpeg",
    aspect: "3/4",
  },
  {
    id: "cute-accessories",
    name: "Cute Accessories",
    slug: "cute-accessories",
    tagline: "Playful pocket-sized companions.",
    description:
      "Handmade plush pandas, miniature car, character, and football keychains.",
    image: "/images/products/panda-teddy-keychains.jpeg",
    aspect: "1/1",
  },
  {
    id: "thoughtful-gifts",
    name: "Thoughtful Gifts",
    slug: "thoughtful-gifts",
    tagline: "Little keepsakes made to delight.",
    description:
      "Miniature bouquet bag charms and pearl-accented floral basket keepsakes.",
    image: "/images/products/floral-basket-charms.jpeg",
    aspect: "3/4",
  },
];

export const PRODUCTS = [
  {
    id: "sky-blue-daisy-pot",
    slug: "sky-blue-daisy-pot",
    name: "Sky Blue Daisy Flower Pot",
    category: "floral-creations",
    categoryLabel: "Floral Creations",
    image: "/images/products/blue-daisy-pots.jpeg",
    secondaryImage: "/images/products/rainbow-daisy-pots.jpeg",
    gallery: [
      {
        src: "/images/products/blue-daisy-pots.jpeg",
        caption: "Sky Blue Daisy Flower Pot pair",
      },
      {
        src: "/images/products/rainbow-daisy-pots.jpeg",
        caption: "Part of the multi-shade daisy pot series",
      },
    ],
    price: null,
    featured: true,
    badge: "Floral Pot",
    dimensions: "Tabletop decorative size",
    craftNote: "Sky-blue handmade petals arranged in a ribbed brown pot.",
    description:
      "A cheerful arrangement of sky-blue daisies with yellow centres, nestled in a textured brown pot with a crisp white rim.",
  },
  {
    id: "blush-tulip-bouquet",
    slug: "blush-tulip-bouquet",
    name: "Blush Pink Tulip Bouquet",
    category: "handmade-bouquets",
    categoryLabel: "Handmade Bouquets",
    image: "/images/products/pink-tulip-bouquet.jpeg",
    secondaryImage: null,
    gallery: [
      {
        src: "/images/products/pink-tulip-bouquet.jpeg",
        caption: "Blush Pink Tulip Bouquet with satin ribbon",
      },
    ],
    price: null,
    featured: true,
    badge: "Tulip Bouquet",
    dimensions: "Handheld bouquet size",
    craftNote: "Blush tulips in gold-trimmed wrap with a pink satin bow.",
    description:
      "Soft blush-pink handmade tulips framed by green stems, presented in structured black and gold-edged wrapping with a pearl-centered pink ribbon.",
  },
  {
    id: "pastel-panda-keychains",
    slug: "pastel-panda-keychains",
    name: "Blush & Classic Panda Keychains",
    category: "cute-accessories",
    categoryLabel: "Cute Accessories",
    image: "/images/products/panda-teddy-keychains.jpeg",
    secondaryImage: null,
    gallery: [
      {
        src: "/images/products/panda-teddy-keychains.jpeg",
        caption: "Blush pink and classic black-and-white panda keychains",
      },
    ],
    price: null,
    featured: true,
    badge: "Plush Charm",
    dimensions: "Pocket keychain size",
    craftNote: "Soft handmade teddy panda charms with metal keyring.",
    description:
      "Miniature plush panda charms crafted in pastel pink-and-white and classic black-and-white editions with sturdy silver keyrings.",
  },
  {
    id: "floral-heart-basket-charms",
    slug: "floral-heart-basket-charms",
    name: "Floral Heart Mini Basket Charms",
    category: "thoughtful-gifts",
    categoryLabel: "Thoughtful Gifts",
    image: "/images/products/floral-basket-charms.jpeg",
    secondaryImage: null,
    gallery: [
      {
        src: "/images/products/floral-basket-charms.jpeg",
        caption: "Mini basket charms in purple, lavender, pink, and cream",
      },
    ],
    price: null,
    featured: true,
    badge: "Basket Charm",
    dimensions: "Compact charm size",
    craftNote: "Mini woven-style baskets with pearl heart accents.",
    description:
      "Pocket-sized handmade baskets adorned with sculpted blossoms, faux pearl hearts, and tiny bells in purple, lavender, pink, and cream.",
  },
  {
    id: "meadow-mixed-bouquet",
    slug: "meadow-mixed-bouquet",
    name: "Meadow Bloom Mixed Bouquet",
    category: "handmade-bouquets",
    categoryLabel: "Handmade Bouquets",
    image: "/images/products/meadow-mixed-bouquet.jpeg",
    secondaryImage: null,
    gallery: [
      {
        src: "/images/products/meadow-mixed-bouquet.jpeg",
        caption: "Handheld mixed bouquet of sunflower, daisy, lily, and tulips",
      },
    ],
    price: null,
    featured: false,
    badge: "Mixed Bouquet",
    dimensions: "Handheld bouquet size",
    craftNote: "Sunflower, lilac daisy, cobalt lily, crimson petal & tulips.",
    description:
      "A colourful hand-assembled floral medley combining a golden sunflower, lavender daisy, cobalt blue bloom, crimson-edged flower, and blush tulips.",
  },
  {
    id: "rainbow-daisy-pot-collection",
    slug: "rainbow-daisy-pot-collection",
    name: "Pastel & Jewel Daisy Pot Collection",
    category: "floral-creations",
    categoryLabel: "Floral Creations",
    image: "/images/products/rainbow-daisy-pots.jpeg",
    secondaryImage: "/images/products/blue-daisy-pots.jpeg",
    gallery: [
      {
        src: "/images/products/rainbow-daisy-pots.jpeg",
        caption: "Six-shade daisy flower pot collection",
      },
      {
        src: "/images/products/blue-daisy-pots.jpeg",
        caption: "Close-up of the sky-blue daisy pot edition",
      },
    ],
    price: null,
    featured: false,
    badge: "6 Shades",
    dimensions: "Tabletop decorative size",
    craftNote:
      "Six colour options: blue, pink, crimson, yellow, violet & lilac.",
    description:
      "Available in six vibrant and pastel floral shades—sky blue, sakura pink, deep crimson, sunflower yellow, royal violet, and soft lavender.",
  },
  {
    id: "crimson-pearl-garland",
    slug: "crimson-pearl-garland",
    name: "Crimson & Pearl Festive Garland",
    category: "floral-creations",
    categoryLabel: "Floral Creations",
    image: "/images/products/crimson-pearl-garland.jpeg",
    secondaryImage: null,
    gallery: [
      {
        src: "/images/products/crimson-pearl-garland.jpeg",
        caption: "Crimson, white, and green handmade garland with pearls",
      },
    ],
    price: null,
    featured: false,
    badge: "Floral Garland",
    dimensions: "Decorative garland length",
    craftNote: "Crimson, white & green floral clusters with pearl tassels.",
    description:
      "A handmade floral garland crafted from crimson, white, and green blooms finished with triple-strand pearl flower drops.",
  },
  {
    id: "mini-bouquet-keychain",
    slug: "mini-bouquet-keychain",
    name: "Miniature Bouquet Keepsake Keychain",
    category: "thoughtful-gifts",
    categoryLabel: "Thoughtful Gifts",
    image: "/images/products/mini-bouquet-keychain.jpeg",
    secondaryImage: null,
    gallery: [
      {
        src: "/images/products/mini-bouquet-keychain.jpeg",
        caption: "Miniature wrapped floral bouquet keychain",
      },
    ],
    price: null,
    featured: false,
    badge: "Mini Bouquet",
    dimensions: "Keyring charm size",
    craftNote: "Mini bouquet wrapped in gold-trimmed black sleeve.",
    description:
      "A miniature floral bouquet featuring pink, red, and orange blossoms tied with a red ribbon on a silver keyring.",
  },
  {
    id: "vintage-car-keychain",
    slug: "vintage-car-keychain",
    name: "Turquoise Vintage Car Keychain",
    category: "cute-accessories",
    categoryLabel: "Cute Accessories",
    image: "/images/products/vintage-car-keychain.jpeg",
    secondaryImage: null,
    gallery: [
      {
        src: "/images/products/vintage-car-keychain.jpeg",
        caption: "Aqua and white handmade miniature car keychain",
      },
    ],
    price: null,
    featured: false,
    badge: "Miniature Car",
    dimensions: "Pocket keychain size",
    craftNote: "Aqua and white car silhouette with yellow headlights.",
    description:
      "A handcrafted turquoise and white miniature car keychain complete with white wheels and bright yellow headlights.",
  },
  {
    id: "friendly-hero-keychain",
    slug: "friendly-hero-keychain",
    name: "Friendly Hero Hanging Keychain",
    category: "cute-accessories",
    categoryLabel: "Cute Accessories",
    image: "/images/products/hero-spider-keychain.jpeg",
    secondaryImage: null,
    gallery: [
      {
        src: "/images/products/hero-spider-keychain.jpeg",
        caption: "Red and blue handmade hanging character keychain",
      },
    ],
    price: null,
    featured: false,
    badge: "Character Charm",
    dimensions: "Pocket keychain size",
    craftNote: "Playful upside-down pose with stitched eye detail.",
    description:
      "Handcrafted in red and blue with stitched white and black eye details, suspended from a silver keyring chain.",
  },
  {
    id: "soccer-ball-keychain",
    slug: "soccer-ball-keychain",
    name: "Monochrome Football Keychain",
    category: "cute-accessories",
    categoryLabel: "Cute Accessories",
    image: "/images/products/soccer-ball-keychain.jpeg",
    secondaryImage: null,
    gallery: [
      {
        src: "/images/products/soccer-ball-keychain.jpeg",
        caption: "Black and white handmade football keychain",
      },
    ],
    price: null,
    featured: false,
    badge: "Sports Charm",
    dimensions: "Pocket keychain size",
    craftNote: "Classic black-and-white patterned sphere charm.",
    description:
      "A soft handmade football keychain crafted in contrasting black and white panels on a metal keyring.",
  },
];

export const SITE_INFO = SITE_CONFIG;
