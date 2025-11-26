import { useEffect, useState } from "react";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData, useFetcher } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  Button,
  BlockStack,
  InlineStack,
  Text,
  Thumbnail,
  EmptyState,
} from "@shopify/polaris";
import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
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
    const products = JSON.parse(formData.get("products") as string);

    for (const product of products) {
      // Get the first variant ID (or use product ID if no variants)
      const variantId = product.variants?.[0]?.id || product.id;

      await db.giftProduct.upsert({
        where: {
          shop_productId: {
            shop: session.shop,
            productId: product.id,
          },
        },
        update: {
          variantId,
          productTitle: product.title,
          productImage: product.images?.[0]?.originalSrc || null,
        },
        create: {
          shop: session.shop,
          productId: product.id,
          variantId,
          productTitle: product.title,
          productImage: product.images?.[0]?.originalSrc || null,
        },
      });
    }

    return json({ success: true });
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

export default function Index() {
  const { gifts } = useLoaderData<typeof loader>();
  const fetcher = useFetcher();
  const shopify = useAppBridge();

  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);

  useEffect(() => {
    if (fetcher.data?.success) {
      shopify.toast.show("Gifts updated successfully");
      setSelectedProducts([]);
    }
  }, [fetcher.data, shopify]);

  const handleProductSelection = async () => {
    const selected = await shopify.resourcePicker({
      type: "product",
      multiple: true,
    });

    if (selected) {
      setSelectedProducts(selected);

      fetcher.submit(
        {
          action: "add",
          products: JSON.stringify(selected),
        },
        { method: "POST" }
      );
    }
  };

  const handleDelete = (id: string) => {
    fetcher.submit(
      {
        action: "delete",
        id,
      },
      { method: "POST" }
    );
  };

  return (
    <Page>
      <TitleBar title="Free Gift App" />
      <BlockStack gap="500">
        <Layout>
          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">
                  Manage Free Gifts
                </Text>
                <Text as="p" variant="bodyMd">
                  Select products that customers can choose as free gifts on product pages.
                </Text>
                <Button onClick={handleProductSelection} variant="primary">
                  Select Gift Products
                </Button>
              </BlockStack>
            </Card>
          </Layout.Section>

          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">
                  Current Gift Products ({gifts.length})
                </Text>

                {gifts.length === 0 ? (
                  <EmptyState
                    heading="No gifts selected"
                    image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                  >
                    <p>Select products to offer as free gifts to your customers.</p>
                  </EmptyState>
                ) : (
                  <BlockStack gap="300">
                    {gifts.map((gift) => (
                      <Card key={gift.id}>
                        <InlineStack align="space-between" blockAlign="center">
                          <InlineStack gap="300" blockAlign="center">
                            {gift.productImage && (
                              <Thumbnail
                                source={gift.productImage}
                                alt={gift.productTitle}
                                size="small"
                              />
                            )}
                            <Text as="span" variant="bodyMd" fontWeight="semibold">
                              {gift.productTitle}
                            </Text>
                          </InlineStack>
                          <Button
                            onClick={() => handleDelete(gift.id)}
                            variant="plain"
                            tone="critical"
                          >
                            Remove
                          </Button>
                        </InlineStack>
                      </Card>
                    ))}
                  </BlockStack>
                )}
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
