import Tesseract from 'tesseract.js';

export const scanReceipt = async (image, onProgress) => {
    try {
        const { data: { text } } = await Tesseract.recognize(
            image,
            'eng',
            {
                logger: m => {
                    if (m.status === 'recognizing text') {
                        onProgress(m.progress);
                    }
                }
            }
        );

        return parseReceiptText(text);
    } catch (error) {
        console.error('OCR Error:', error);
        return [];
    }
};

// Heuristic parser: Looks for lines with prices at the end
const parseReceiptText = (text) => {
    const lines = text.split('\n');
    const items = [];

    // Regex to find lines ending in a price (e.g., "Burger 12.99" or "Burger ... 12.99")
    // Captures: 1=Name, 2=Price
    const itemRegex = /^(.+?)\s+[\$]?(\d+\.\d{2})\s*$/;

    lines.forEach(line => {
        // Basic cleanup
        const cleanLine = line.trim();
        if (!cleanLine) return;

        // Try to match
        // NOTE: Tesseract often messes up layout, so this is a best-effort simple parser.
        // Real receipts are complex. We'll look for the last number in the line that looks like a price.

        // Find price at end
        const priceMatch = cleanLine.match(/(\d+\.\d{2})\s*$/);
        if (priceMatch) {
            const price = parseFloat(priceMatch[1]);
            // Name is everything before the price
            const name = cleanLine.substring(0, cleanLine.lastIndexOf(priceMatch[1])).trim();

            // Filter out common noise/total lines if needed, or let user delete them
            const lowerName = name.toLowerCase();
            const ignoreKeywords = ['total', 'subtotal', 'tax', 'balance', 'amount', 'change', 'cash', 'card', 'visa', 'mastercard', 'gratuity', 'tip'];

            const shouldIgnore = ignoreKeywords.some(keyword => lowerName.includes(keyword));

            if (!shouldIgnore && name.length > 2 && price > 0) {
                items.push({
                    name: name.replace(/[^a-zA-Z0-9\s]/g, ''), // clean symbols
                    price: price,
                    quantity: 1
                });
            }
        }
    });

    return items;
};
