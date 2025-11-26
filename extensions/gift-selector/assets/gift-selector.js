
// Add new gift to cart
const formData = {
    items: [{
        id: variantId,
        quantity: 1,
        properties: {
            [GIFT_ATTRIBUTE_KEY]: 'true',
            '_gift_name': productTitle
        }
    }]
};

const response = await fetch('/cart/add.js', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify(formData)
});

if (response.ok) {
    currentGiftVariantId = variantId;
    alert(`${productTitle} added to your cart as a free gift!`);

    // Optionally refresh cart
    if (typeof window.Shopify !== 'undefined' && window.Shopify.theme) {
        window.location.reload();
    }
} else {
    throw new Error('Failed to add gift to cart');
}
    } catch (error) {
    console.error('Error adding gift:', error);
    alert('Sorry, there was an error adding the gift to your cart.');
}
};

// Remove existing gift from cart
async function removeExistingGift() {
    try {
        const cartResponse = await fetch('/cart.js');
        const cart = await cartResponse.json();

        // Find gift items
        const giftItems = cart.items.filter(item =>
            item.properties && item.properties[GIFT_ATTRIBUTE_KEY] === 'true'
        );

        // Remove each gift item
        for (const item of giftItems) {
            await fetch('/cart/change.js', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: item.key,
                    quantity: 0
                })
            });
        }
    } catch (error) {
        console.error('Error removing existing gift:', error);
    }
}

// Initialize
async function init() {
    const selector = document.querySelector('[data-gift-selector]');
    if (!selector) return;

    const gifts = await fetchGifts();
    renderGifts(gifts);
}

// Run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
}) ();
