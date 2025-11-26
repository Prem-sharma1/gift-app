import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
    const { session } = await authenticate.admin(request);

    const gifts = await db.giftProduct.findMany({
        where: { shop: session.shop },
        orderBy: { createdAt: "desc" },
    });

    return json({ gifts });
};

export const action = async ({ request }: ActionFunctionArgs) => {
    const { session } = await authenticate.admin(request);
    const formData = await request.formData();
    const action = formData.get("action");

    if (action === "add") {
        const productId = formData.get("productId") as string;
        const productTitle = formData.get("productTitle") as string;
        const productImage = formData.get("productImage") as string | null;

        const gift = await db.giftProduct.upsert({
            where: {
                shop_productId: {
                    shop: session.shop,
                    productId,
                },
            },
            update: {
                productTitle,
                productImage,
            },
            create: {
                shop: session.shop,
                productId,
                productTitle,
                productImage,
            },
        });

        return json({ success: true, gift });
    }

    if (action === "delete") {
        const id = formData.get("id") as string;

        await db.giftProduct.delete({
            where: { id },
        });

        return json({ success: true });
    }

    return json({ error: "Invalid action" }, { status: 400 });
};
