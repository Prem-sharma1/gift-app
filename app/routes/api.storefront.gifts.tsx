import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import db from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
    const url = new URL(request.url);
    const shop = url.searchParams.get("shop") || request.headers.get("x-shopify-shop-domain");

    if (!shop) {
        return json({ error: "Shop parameter required" }, { status: 400 });
    }

    const gifts = await db.giftProduct.findMany({
        where: { shop },
        select: {
            id: true,
            productId: true,
            variantId: true,
            productTitle: true,
            productImage: true,
        },
    });

    // Transform to extract numeric variant ID for cart
    const giftsWithVariants = gifts.map(gift => ({
        ...gift,
        variantIdNumeric: gift.variantId.replace('gid://shopify/ProductVariant/', ''),
    }));

    return json({ gifts: giftsWithVariants }, {
        headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        },
    });
};
