from sqlalchemy import inspect, select
from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.product import Product
from app.models.store_settings import StoreSettings

INITIAL_CATEGORIES = [
    {
        "name": "Floral Creations",
        "slug": "floral-creations",
        "description": "Handcrafted daisy pots and floral garlands designed to brighten everyday spaces.",
    },
    {
        "name": "Handmade Bouquets",
        "slug": "handmade-bouquets",
        "description": "Handcrafted tulip and mixed-flower bouquets styled in ribbon-tied wrapping.",
    },
    {
        "name": "Cute Accessories",
        "slug": "cute-accessories",
        "description": "Handmade plush pandas, miniature car, character, and football keychains.",
    },
    {
        "name": "Thoughtful Gifts",
        "slug": "thoughtful-gifts",
        "description": "Miniature bouquet bag charms and pearl-accented floral basket keepsakes.",
    },
]

# Genuine Manabhi Crafts catalogue items (price=None until official prices are set)
INITIAL_PRODUCTS = [
    {
        "name": "Sky Blue Daisy Flower Pot",
        "slug": "sky-blue-daisy-pot",
        "category_slug": "floral-creations",
        "image_url": "/images/products/blue-daisy-pots.jpeg",
        "secondary_image_url": "/images/products/rainbow-daisy-pots.jpeg",
        "price": None,
        "is_featured": True,
        "badge": "Floral Pot",
        "dimensions": "Tabletop decorative size",
        "craft_note": "Sky-blue handmade petals arranged in a ribbed brown pot.",
        "description": "A cheerful arrangement of sky-blue daisies with yellow centres, nestled in a textured brown pot with a crisp white rim.",
    },
    {
        "name": "Blush Pink Tulip Bouquet",
        "slug": "blush-tulip-bouquet",
        "category_slug": "handmade-bouquets",
        "image_url": "/images/products/pink-tulip-bouquet.jpeg",
        "secondary_image_url": None,
        "price": None,
        "is_featured": True,
        "badge": "Tulip Bouquet",
        "dimensions": "Handheld bouquet size",
        "craft_note": "Blush tulips in gold-trimmed wrap with a pink satin bow.",
        "description": "Soft blush-pink handmade tulips framed by green stems, presented in structured black and gold-edged wrapping with a pearl-centered pink ribbon.",
    },
    {
        "name": "Blush & Classic Panda Keychains",
        "slug": "pastel-panda-keychains",
        "category_slug": "cute-accessories",
        "image_url": "/images/products/panda-teddy-keychains.jpeg",
        "secondary_image_url": None,
        "price": None,
        "is_featured": True,
        "badge": "Plush Charm",
        "dimensions": "Pocket keychain size",
        "craft_note": "Soft handmade teddy panda charms with metal keyring.",
        "description": "Miniature plush panda charms crafted in pastel pink-and-white and classic black-and-white editions with sturdy silver keyrings.",
    },
    {
        "name": "Floral Heart Mini Basket Charms",
        "slug": "floral-heart-basket-charms",
        "category_slug": "thoughtful-gifts",
        "image_url": "/images/products/floral-basket-charms.jpeg",
        "secondary_image_url": None,
        "price": None,
        "is_featured": True,
        "badge": "Basket Charm",
        "dimensions": "Compact charm size",
        "craft_note": "Mini woven-style baskets with pearl heart accents.",
        "description": "Pocket-sized handmade baskets adorned with sculpted blossoms, faux pearl hearts, and tiny bells in purple, lavender, pink, and cream.",
    },
    {
        "name": "Meadow Bloom Mixed Bouquet",
        "slug": "meadow-mixed-bouquet",
        "category_slug": "handmade-bouquets",
        "image_url": "/images/products/meadow-mixed-bouquet.jpeg",
        "secondary_image_url": None,
        "price": None,
        "is_featured": False,
        "badge": "Mixed Bouquet",
        "dimensions": "Handheld bouquet size",
        "craft_note": "Sunflower, lilac daisy, cobalt lily, crimson petal & tulips.",
        "description": "A colourful hand-assembled floral medley combining a golden sunflower, lavender daisy, cobalt blue bloom, crimson-edged flower, and blush tulips.",
    },
    {
        "name": "Pastel & Jewel Daisy Pot Collection",
        "slug": "rainbow-daisy-pot-collection",
        "category_slug": "floral-creations",
        "image_url": "/images/products/rainbow-daisy-pots.jpeg",
        "secondary_image_url": "/images/products/blue-daisy-pots.jpeg",
        "price": None,
        "is_featured": False,
        "badge": "6 Shades",
        "dimensions": "Tabletop decorative size",
        "craft_note": "Six colour options: blue, pink, crimson, yellow, violet & lilac.",
        "description": "Available in six vibrant and pastel floral shades—sky blue, sakura pink, deep crimson, sunflower yellow, royal violet, and soft lavender.",
    },
    {
        "name": "Crimson & Pearl Festive Garland",
        "slug": "crimson-pearl-garland",
        "category_slug": "floral-creations",
        "image_url": "/images/products/crimson-pearl-garland.jpeg",
        "secondary_image_url": None,
        "price": None,
        "is_featured": False,
        "badge": "Floral Garland",
        "dimensions": "Decorative garland length",
        "craft_note": "Crimson, white & green floral clusters with pearl tassels.",
        "description": "A handmade floral garland crafted from crimson, white, and green blooms finished with triple-strand pearl flower drops.",
    },
    {
        "name": "Miniature Bouquet Keepsake Keychain",
        "slug": "mini-bouquet-keychain",
        "category_slug": "thoughtful-gifts",
        "image_url": "/images/products/mini-bouquet-keychain.jpeg",
        "secondary_image_url": None,
        "price": None,
        "is_featured": False,
        "badge": "Mini Bouquet",
        "dimensions": "Keyring charm size",
        "craft_note": "Mini bouquet wrapped in gold-trimmed black sleeve.",
        "description": "A miniature floral bouquet featuring pink, red, and orange blossoms tied with a red ribbon on a silver keyring.",
    },
    {
        "name": "Turquoise Vintage Car Keychain",
        "slug": "vintage-car-keychain",
        "category_slug": "cute-accessories",
        "image_url": "/images/products/vintage-car-keychain.jpeg",
        "secondary_image_url": None,
        "price": None,
        "is_featured": False,
        "badge": "Miniature Car",
        "dimensions": "Pocket keychain size",
        "craft_note": "Aqua and white car silhouette with yellow headlights.",
        "description": "A handcrafted turquoise and white miniature car keychain complete with white wheels and bright yellow headlights.",
    },
    {
        "name": "Friendly Hero Hanging Keychain",
        "slug": "friendly-hero-keychain",
        "category_slug": "cute-accessories",
        "image_url": "/images/products/hero-spider-keychain.jpeg",
        "secondary_image_url": None,
        "price": None,
        "is_featured": False,
        "badge": "Character Charm",
        "dimensions": "Pocket keychain size",
        "craft_note": "Playful upside-down pose with stitched eye detail.",
        "description": "Handcrafted in red and blue with stitched white and black eye details, suspended from a silver keyring chain.",
    },
    {
        "name": "Monochrome Football Keychain",
        "slug": "soccer-ball-keychain",
        "category_slug": "cute-accessories",
        "image_url": "/images/products/soccer-ball-keychain.jpeg",
        "secondary_image_url": None,
        "price": None,
        "is_featured": False,
        "badge": "Sports Charm",
        "dimensions": "Pocket keychain size",
        "craft_note": "Classic black-and-white patterned sphere charm.",
        "description": "A soft handmade football keychain crafted in contrasting black and white panels on a metal keyring.",
    },
]


def seed_catalogue(db: Session) -> None:
    """Idempotently seed genuine categories and products without inventing prices or users."""
    category_map: dict[str, Category] = {}
    for cat_data in INITIAL_CATEGORIES:
        existing_cat = db.scalar(
            select(Category).where(Category.slug == cat_data["slug"])
        )
        if existing_cat is None:
            existing_cat = Category(**cat_data)
            db.add(existing_cat)
            db.flush()
        category_map[cat_data["slug"]] = existing_cat
    db.commit()

    for prod_data in INITIAL_PRODUCTS:
        existing_prod = db.scalar(
            select(Product).where(Product.slug == prod_data["slug"])
        )
        if existing_prod is None:
            category = category_map[prod_data["category_slug"]]
            db.add(
                Product(
                    name=prod_data["name"],
                    slug=prod_data["slug"],
                    description=prod_data["description"],
                    price=prod_data["price"],
                    category_id=category.id,
                    image_url=prod_data["image_url"],
                    secondary_image_url=prod_data["secondary_image_url"],
                    badge=prod_data["badge"],
                    dimensions=prod_data["dimensions"],
                    craft_note=prod_data["craft_note"],
                    is_featured=prod_data["is_featured"],
                    is_active=True,
                )
            )
    # Seed default store settings row if table exists
    if inspect(db.connection()).has_table("store_settings"):
        existing_settings = db.get(StoreSettings, 1)
        if existing_settings is None:
            db.add(StoreSettings(id=1))

    db.commit()
