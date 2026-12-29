import mongoose from "mongoose";
import { connectDB } from "./db/connect.js";
import { Coupon } from "./models/Coupon.js";
import { Drop } from "./models/Drop.js";
import { Product } from "./models/Product.js";

const now = Date.now();
const HOUR = 60 * 60 * 1000;

const dropsSeed = [
  {
    slug: "drop-004-concrete-archive",
    code: "DROP // 004",
    name: "Concrete Archive",
    tagline:
      "520 GSM brushed loop-back fleece, structured matte nylon shells, and wide-leg utility cargos cut in limited numbered batches.",
    description:
      "Engineered for urban transition. Every Drop 004 garment is garment-dyed, pre-shrunk, and serialized per batch. Once a size hits zero in MongoDB, it moves straight to the archive.",
    heroImage: "/images/hero_concrete_black.jpg",
    startsAt: new Date(now - 6 * HOUR),
    endsAt: new Date(now + 42 * HOUR),
    isFeatured: true,
    isArchive: false,
    totalAllocation: 240,
    lookbook: [
      {
        plateNumber: "01",
        title: "Glasshouse Utility Study",
        caption: "Full-zip heavyweight hoodie layered over articulated black utility cargos.",
        imageUrl: "/images/cargo_black_jacket.jpg",
        hotspots: [
          {
            productSlug: "obsidian-zip-anorak",
            label: "Obsidian Zip Anorak",
            xPercent: 52,
            yPercent: 34,
          },
          {
            productSlug: "monolith-cargo-trousers",
            label: "Monolith Cargo",
            xPercent: 50,
            yPercent: 68,
          },
        ],
      },
      {
        plateNumber: "02",
        title: "Overpass Flight Silhouette",
        caption: "Cropped matte-satin flight bomber styled over crisp relaxed shirting.",
        imageUrl: "/images/bomber_black_street.jpg",
        hotspots: [
          {
            productSlug: "sector-bomber-jacket",
            label: "Sector Flight Bomber",
            xPercent: 54,
            yPercent: 38,
          },
        ],
      },
      {
        plateNumber: "03",
        title: "Bridge Layering System",
        caption: "Mineral-slate fleece hoodie paired with everyday ballistic crossbody carry.",
        imageUrl: "/images/hoodie_gray.jpg",
        hotspots: [
          {
            productSlug: "concrete-fleece-hoodie",
            label: "Concrete Fleece Hoodie",
            xPercent: 55,
            yPercent: 48,
          },
          {
            productSlug: "ballistic-crossbody-sling",
            label: "Ballistic Sling",
            xPercent: 44,
            yPercent: 68,
          },
        ],
      },
    ],
  },
  {
    slug: "drop-005-industrial-void",
    code: "DROP // 005",
    name: "Industrial Void",
    tagline:
      "Cobalt heavy-metal graphics, travertine tailored overshirts, and pigment-washed fleece arriving next cycle.",
    description:
      "Register for the private password link 30 minutes before public release. Waitlist alerts are stored directly in MongoDB with preferred size telemetry.",
    heroImage: "/images/hoodie_bench_verified.jpg",
    startsAt: new Date(now + 5 * 24 * HOUR),
    endsAt: new Date(now + 8 * 24 * HOUR),
    isFeatured: false,
    isArchive: false,
    totalAllocation: 120,
    lookbook: [],
  },
];

const productsSeed = [
  {
    slug: "obsidian-zip-anorak",
    sku: "DS-004-HD01",
    name: "Obsidian Anorak Hoodie",
    subtitle: "Structured matte shell-hood pullover",
    description:
      "Built with a double-layered funnel hood, matte tonal zipper, and articulated raglan sleeves. Designed to sit boxy at the hip with zero logo clutter.",
    category: "Hoodies" as const,
    dropSlug: "drop-004-concrete-archive",
    dropStatus: "live" as const,
    priceInr: 4899,
    compareAtPriceInr: 5699,
    gsm: "520 GSM",
    composition: "100% Combed Heavyweight Cotton Fleece",
    fit: "Boxy / Dropped Shoulder",
    careInstructions: ["Cold gentle wash inside out", "Do not tumble dry", "Shade dry flat"],
    features: [
      "Double-lined structured hood with funnel storm collar",
      "Matte gunmetal quarter-zip placket",
      "Reinforced 2x2 ribbed cuffs & waistband",
    ],
    tags: ["hoodie", "black", "drop004", "anorak", "heavyweight"],
    isFeatured: true,
    isUpsell: false,
    variants: [
      {
        color: "Obsidian",
        hex: "#111111",
        imageUrl: "/images/hoodie_black.jpg",
        hoverImageUrl: "/images/cargo_black_jacket.jpg",
        sizes: [
          { size: "XS", stock: 2, initialStock: 8 },
          { size: "S", stock: 5, initialStock: 12 },
          { size: "M", stock: 3, initialStock: 16 },
          { size: "L", stock: 7, initialStock: 16 },
          { size: "XL", stock: 0, initialStock: 8 },
        ],
      },
      {
        color: "Mineral Slate",
        hex: "#585C54",
        imageUrl: "/images/hoodie_gray.jpg",
        hoverImageUrl: "/images/hero_concrete_black.jpg",
        sizes: [
          { size: "XS", stock: 3, initialStock: 6 },
          { size: "S", stock: 4, initialStock: 10 },
          { size: "M", stock: 2, initialStock: 12 },
          { size: "L", stock: 5, initialStock: 12 },
          { size: "XL", stock: 2, initialStock: 6 },
        ],
      },
    ],
  },
  {
    slug: "concrete-fleece-hoodie",
    sku: "DS-004-HD02",
    name: "Concrete Fleece Hoodie",
    subtitle: "Garment-dyed mineral-ash pullover",
    description:
      "Heavy loop-back French terry washed in small mineral dye vats for subtle tonal highs along every seam. Deep kangaroo pocket with hidden key loop.",
    category: "Hoodies" as const,
    dropSlug: "drop-004-concrete-archive",
    dropStatus: "live" as const,
    priceInr: 4499,
    compareAtPriceInr: 5199,
    gsm: "480 GSM",
    composition: "100% Organic Cotton Terry",
    fit: "Relaxed Boxy",
    careInstructions: ["Wash with like tones", "Cold water only", "Steam to reshape"],
    features: [
      "Small-batch enzyme mineral wash",
      "Hidden interior zippered transit pocket",
      "Pre-shrunk zero-twist combed yarn",
    ],
    tags: ["hoodie", "grey", "ash", "slate", "fleece"],
    isFeatured: true,
    isUpsell: false,
    variants: [
      {
        color: "Ash Olive",
        hex: "#52564D",
        imageUrl: "/images/hoodie_gray.jpg",
        hoverImageUrl: "/images/hoodie_black.jpg",
        sizes: [
          { size: "XS", stock: 4, initialStock: 6 },
          { size: "S", stock: 6, initialStock: 10 },
          { size: "M", stock: 1, initialStock: 14 },
          { size: "L", stock: 4, initialStock: 12 },
          { size: "XL", stock: 3, initialStock: 8 },
        ],
      },
      {
        color: "Pitch Black",
        hex: "#141414",
        imageUrl: "/images/hero_concrete_black.jpg",
        hoverImageUrl: "/images/hoodie_black.jpg",
        sizes: [
          { size: "XS", stock: 1, initialStock: 5 },
          { size: "S", stock: 3, initialStock: 10 },
          { size: "M", stock: 5, initialStock: 12 },
          { size: "L", stock: 2, initialStock: 12 },
          { size: "XL", stock: 1, initialStock: 6 },
        ],
      },
    ],
  },
  {
    slug: "washed-boxy-tee",
    sku: "DS-004-TE01",
    name: "Washed Boxy Archive Tee",
    subtitle: "Thick mock-rib 280 GSM jersey",
    description:
      "Cut wide across the chest with elbow-grazing sleeves and a chunky 3cm collar rib that never ripples. Pigment-washed charcoal finish for lived-in structure.",
    category: "Tees" as const,
    dropSlug: "drop-004-concrete-archive",
    dropStatus: "live" as const,
    priceInr: 1999,
    compareAtPriceInr: 2499,
    gsm: "280 GSM",
    composition: "100% Heavyweight Single Jersey Cotton",
    fit: "Oversized Boxy",
    careInstructions: ["Machine wash cold", "Do not iron print", "Line dry"],
    features: [
      "3cm wide anti-bacon mock-rib collar",
      "Pigment garment wash for matte charcoal depth",
      "Twin-needle blind hem stitching",
    ],
    tags: ["tee", "tshirt", "charcoal", "oversized", "drop004"],
    isFeatured: true,
    isUpsell: false,
    variants: [
      {
        color: "Washed Charcoal",
        hex: "#32312F",
        imageUrl: "/images/tee_oversized_black.jpg",
        hoverImageUrl: "/images/cargo_black_jacket.jpg",
        sizes: [
          { size: "XS", stock: 5, initialStock: 8 },
          { size: "S", stock: 8, initialStock: 14 },
          { size: "M", stock: 6, initialStock: 18 },
          { size: "L", stock: 9, initialStock: 18 },
          { size: "XL", stock: 4, initialStock: 10 },
        ],
      },
    ],
  },
  {
    slug: "sector-bomber-jacket",
    sku: "DS-004-OW01",
    name: "Sector Flight Bomber",
    subtitle: "Cropped matte-twill outer shell",
    description:
      "A sharp, cropped architectural bomber cut from water-repellent Japanese-inspired nylon twill with subtle sleeve utility pockets and heavyweight ribbed trims.",
    category: "Outerwear" as const,
    dropSlug: "drop-004-concrete-archive",
    dropStatus: "live" as const,
    priceInr: 6499,
    compareAtPriceInr: 7999,
    gsm: "310 GSM Shell",
    composition: "100% Matte Water-Repellent Nylon Twill",
    fit: "Cropped Boxy",
    careInstructions: ["Dry clean recommended", "Spot wipe matte shell"],
    features: [
      "DWR water-repellent matte outer weave",
      "Quilted internal lining for shoulder structure",
      "Heavy brushed-metal two-way front zipper",
    ],
    tags: ["jacket", "bomber", "outerwear", "black", "drop004"],
    isFeatured: true,
    isUpsell: false,
    variants: [
      {
        color: "Matte Onyx",
        hex: "#161616",
        imageUrl: "/images/bomber_black_street.jpg",
        hoverImageUrl: "/images/cargo_black_jacket.jpg",
        sizes: [
          { size: "XS", stock: 2, initialStock: 4 },
          { size: "S", stock: 3, initialStock: 8 },
          { size: "M", stock: 2, initialStock: 10 },
          { size: "L", stock: 4, initialStock: 10 },
          { size: "XL", stock: 1, initialStock: 4 },
        ],
      },
    ],
  },
  {
    slug: "travertine-architect-coat",
    sku: "DS-004-OW02",
    name: "Travertine Oversized Blazer",
    subtitle: "Structured unisex editorial tailoring",
    description:
      "Bridging tailoring and street volume. Unconstructed dropped shoulders with crisp contrast turned cuffs inspired by raw gallery stonework.",
    category: "Outerwear" as const,
    dropSlug: "drop-004-concrete-archive",
    dropStatus: "core" as const,
    priceInr: 5899,
    gsm: "290 GSM Twill",
    composition: "65% Viscose, 32% Recycled Polyester, 3% Elastane",
    fit: "Oversized Longline",
    careInstructions: ["Dry clean only", "Steam vertically"],
    features: [
      "Contrast chalk cotton cuff lining",
      "Drop-shoulder boxy tailored silhouette",
      "Horn-finish matte concealed buttons",
    ],
    tags: ["outerwear", "blazer", "core", "editorial", "grey"],
    isFeatured: false,
    isUpsell: false,
    variants: [
      {
        color: "Graphite Check",
        hex: "#595A55",
        imageUrl: "/images/concrete_wall_verified.jpg",
        hoverImageUrl: "/images/bomber_black_street.jpg",
        sizes: [
          { size: "XS", stock: 3, initialStock: 6 },
          { size: "S", stock: 4, initialStock: 8 },
          { size: "M", stock: 4, initialStock: 8 },
          { size: "L", stock: 2, initialStock: 6 },
          { size: "XL", stock: 0, initialStock: 4 },
        ],
      },
    ],
  },
  {
    slug: "monolith-cargo-trousers",
    sku: "DS-004-BT01",
    name: "Monolith Utility Cargos",
    subtitle: "Wide-leg articulated knee cargos",
    description:
      "Engineered from dense brushed cotton ripstop with stacked bellows pockets, internal knee darts, and a full wide drape built to stack cleanly over chunky boots.",
    category: "Bottoms" as const,
    dropSlug: "drop-004-concrete-archive",
    dropStatus: "live" as const,
    priceInr: 3999,
    compareAtPriceInr: 4699,
    gsm: "340 GSM Ripstop",
    composition: "100% Heavy Cotton Ripstop",
    fit: "Wide Relaxed Straight",
    careInstructions: ["Cold wash separately", "Fasten hardware before wash"],
    features: [
      "Six-pocket tactical bellows layout",
      "Concealed ankle cinch bungee toggles",
      "Reinforced gusseted crotch for full mobility",
    ],
    tags: ["cargo", "pants", "trousers", "black", "bottoms", "drop004"],
    isFeatured: true,
    isUpsell: false,
    variants: [
      {
        color: "Washed Black",
        hex: "#1C1C1C",
        imageUrl: "/images/cargo_black_jacket.jpg",
        hoverImageUrl: "/images/bomber_black_street.jpg",
        sizes: [
          { size: "XS", stock: 2, initialStock: 6 },
          { size: "S", stock: 4, initialStock: 10 },
          { size: "M", stock: 3, initialStock: 14 },
          { size: "L", stock: 6, initialStock: 14 },
          { size: "XL", stock: 2, initialStock: 8 },
        ],
      },
    ],
  },
  {
    slug: "concrete-fleece-sweatpants",
    sku: "DS-004-BT02",
    name: "Concrete Lounge Sweatpants",
    subtitle: "Heavy heather-grey cuffed joggers",
    description:
      "Cut from matching 440 GSM heather-grey loop-back cotton with deep side pockets and elastic cuffs. Clean everyday weight that holds its shape through repeats.",
    category: "Bottoms" as const,
    dropSlug: "drop-004-concrete-archive",
    dropStatus: "core" as const,
    priceInr: 2999,
    gsm: "440 GSM",
    composition: "100% Combed Cotton Fleece",
    fit: "Relaxed Tapered",
    careInstructions: ["Cold gentle wash", "Do not bleach"],
    features: [
      "Encased high-recovery elastic waist",
      "Deep angled jersey-lined hand pockets",
      "No exterior branding for pure silhouette",
    ],
    tags: ["sweatpants", "joggers", "grey", "bottoms", "core"],
    isFeatured: false,
    isUpsell: false,
    variants: [
      {
        color: "Heather Concrete",
        hex: "#B8B8B6",
        imageUrl: "/images/sweatpants_gray.jpg",
        hoverImageUrl: "/images/hoodie_gray.jpg",
        sizes: [
          { size: "XS", stock: 5, initialStock: 8 },
          { size: "S", stock: 6, initialStock: 10 },
          { size: "M", stock: 7, initialStock: 12 },
          { size: "L", stock: 4, initialStock: 10 },
          { size: "XL", stock: 3, initialStock: 8 },
        ],
      },
    ],
  },
  {
    slug: "ballistic-crossbody-sling",
    sku: "DS-004-AC01",
    name: "Ballistic Crossbody Messenger",
    subtitle: "Matte Cordura-style daily carry",
    description:
      "Compact architectural messenger built from abrasion-resistant matte canvas with magnetic storm flap, wide seatbelt strap, and internal padded tech sleeve.",
    category: "Accessories" as const,
    dropSlug: "drop-004-concrete-archive",
    dropStatus: "live" as const,
    priceInr: 2499,
    compareAtPriceInr: 2999,
    composition: "1000D Coated Ballistic Nylon",
    fit: "One Size (8L Capacity)",
    careInstructions: ["Wipe clean with damp cloth"],
    features: [
      "Weather-sealed interior zip divider",
      "Wide ergonomic matte webbing strap",
      "Matte black anodized strap adjuster",
    ],
    tags: ["bag", "crossbody", "messenger", "accessories", "upsell"],
    isFeatured: true,
    isUpsell: true,
    variants: [
      {
        color: "Matte Black",
        hex: "#151515",
        imageUrl: "/images/bag_studio_1.jpg",
        hoverImageUrl: "/images/bag_street.jpg",
        sizes: [{ size: "OS", stock: 11, initialStock: 20 }],
      },
    ],
  },
  {
    slug: "archival-crew-socks",
    sku: "DS-004-AC02",
    name: "Ribbed Crew Socks (2-Pack)",
    subtitle: "Cushioned chalk & obsidian cotton",
    description:
      "Heavy terry-sole athletic crew socks knit with high-gauge vertical ribbing to stay crisp above retro runners and combat boots all day.",
    category: "Accessories" as const,
    dropSlug: "drop-004-concrete-archive",
    dropStatus: "core" as const,
    priceInr: 799,
    composition: "85% Combed Cotton, 13% Polyamide, 2% Elastane",
    fit: "One Size (UK 6–11)",
    careInstructions: ["Machine wash warm", "Tumble dry low"],
    features: [
      "Full terry cushioned heel and toe bed",
      "Reinforced arch compression band",
      "High-retention double-knit calf rib",
    ],
    tags: ["socks", "crew", "chalk", "accessories", "upsell"],
    isFeatured: false,
    isUpsell: true,
    variants: [
      {
        color: "Chalk / Charcoal",
        hex: "#ECEBE6",
        imageUrl: "/images/socks_white_sneakers.jpg",
        hoverImageUrl: "/images/hero_concrete_black.jpg",
        sizes: [{ size: "OS", stock: 24, initialStock: 40 }],
      },
    ],
  },
  {
    slug: "structured-twill-cap",
    sku: "DS-004-AC03",
    name: "Structured 6-Panel Twill Cap",
    subtitle: "Washed obsidian curved-brim cap",
    description:
      "Low-profile unstructured 6-panel silhouette crafted in washed cotton twill with a pre-curved peak and brushed metal rear glide clasp.",
    category: "Accessories" as const,
    dropSlug: "drop-004-concrete-archive",
    dropStatus: "core" as const,
    priceInr: 1299,
    composition: "100% Brushed Cotton Twill",
    fit: "Adjustable One Size",
    careInstructions: ["Hand wash cold", "Air dry on form"],
    features: [
      "Breathable embroidered ventilation eyelets",
      "Matte gunmetal strap clasp",
      "Low-crown everyday streetwear profile",
    ],
    tags: ["cap", "hat", "black", "accessories", "upsell"],
    isFeatured: false,
    isUpsell: true,
    variants: [
      {
        color: "Obsidian",
        hex: "#181818",
        imageUrl: "/images/cap_black_verified.jpg",
        hoverImageUrl: "/images/hero_concrete_black.jpg",
        sizes: [{ size: "OS", stock: 16, initialStock: 25 }],
      },
    ],
  },
  {
    slug: "void-cobalt-hoodie",
    sku: "DS-005-HD01",
    name: "Void Cobalt Heavy Hoodie",
    subtitle: "Upcoming Drop 005 preview piece",
    description:
      "Limited cobalt pigment dye featuring distressed gothic chest artwork and extra-long cotton drawcords. Opens exclusively to Drop 005 waitlist members first.",
    category: "Hoodies" as const,
    dropSlug: "drop-005-industrial-void",
    dropStatus: "upcoming" as const,
    priceInr: 5299,
    gsm: "540 GSM",
    composition: "100% Heavyweight Loop-back Cotton",
    fit: "Oversized Boxy",
    careInstructions: ["Cold wash inside out", "Do not tumble dry"],
    features: [
      "High-density puff screenprint",
      "Double-weight dropped shoulder block",
      "Waitlist-only 30-minute early release",
    ],
    tags: ["hoodie", "cobalt", "purple", "upcoming", "drop005"],
    isFeatured: false,
    isUpsell: false,
    variants: [
      {
        color: "Void Cobalt",
        hex: "#33227A",
        imageUrl: "/images/hoodie_bench_verified.jpg",
        hoverImageUrl: "/images/hoodie_black.jpg",
        sizes: [
          { size: "XS", stock: 6, initialStock: 6 },
          { size: "S", stock: 10, initialStock: 10 },
          { size: "M", stock: 12, initialStock: 12 },
          { size: "L", stock: 12, initialStock: 12 },
          { size: "XL", stock: 8, initialStock: 8 },
        ],
      },
    ],
  },
];

const couponsSeed = [
  {
    code: "DROP10",
    description: "10% off Drop 004 orders above ₹1,999 (up to ₹2,000 off)",
    discountType: "percent" as const,
    value: 10,
    minOrderInr: 1999,
    maxDiscountInr: 2000,
    active: true,
  },
  {
    code: "FIRST500",
    description: "₹500 flat off orders above ₹3,499",
    discountType: "flat" as const,
    value: 500,
    minOrderInr: 3499,
    active: true,
  },
];

async function runSeed() {
  await connectDB();

  for (const drop of dropsSeed) {
    await Drop.findOneAndUpdate({ slug: drop.slug }, { $set: drop }, { upsert: true, new: true });
  }
  console.log(`[seed] Upserted ${dropsSeed.length} drops.`);

  for (const product of productsSeed) {
    await Product.findOneAndUpdate(
      { slug: product.slug },
      { $set: product },
      { upsert: true, new: true }
    );
  }
  console.log(`[seed] Upserted ${productsSeed.length} products.`);

  for (const coupon of couponsSeed) {
    await Coupon.findOneAndUpdate(
      { code: coupon.code },
      { $set: coupon },
      { upsert: true, new: true }
    );
  }
  console.log(`[seed] Upserted ${couponsSeed.length} coupons.`);

  await mongoose.disconnect();
  console.log("[seed] Completed cleanly.");
}

runSeed().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
