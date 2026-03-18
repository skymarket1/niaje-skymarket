const express = require('express');
const crypto = require('crypto');
const cors = require('cors');

const app = express();

// 1. MIDDLEWARE
// This allows your HTML file to talk to this server
app.use(cors());
// This allows the server to read the JSON data sent from your cart
app.use(express.json());

// 2. CONFIGURATION (Replace with your actual Jenga Credentials)
const MERCHANT_CODE = "5432109876"; // Your Jenga Merchant Code
const API_KEY = "sk_test_sky_market_123"; // Your Jenga API Secret Key

// 3. THE SIGNATURE GENERATOR ROUTE
app.post('/generate-signature', (req, res) => {
    try {
        const { amount, orderRef } = req.body;

        if (!amount || !orderRef) {
            return res.status(400).json({ error: "Missing amount or order reference" });
        }

        // JENGA SIGNATURE STRATEGY:
        // Concatenate: MerchantCode + OrderRef + Currency + Amount + CallbackURL
        const callbackUrl = "https://yourwebsite.com/callback";
        const signString = MERCHANT_CODE + orderRef + "KES" + amount + callbackUrl;

        // Generate SHA256 HMAC Signature
        const signature = crypto
            .createHmac('sha256', API_KEY)
            .update(signString)
            .digest('hex');

        console.log(`-----------------------------------`);
        console.log(`✅ SIGNATURE GENERATED`);
        console.log(`Order Ref: ${orderRef}`);
        console.log(`Amount: KES ${amount}`);
        console.log(`-----------------------------------`);

        // Send data back to your Sky Market frontend
        res.json({
            signature: signature,
            merchantCode: MERCHANT_CODE
        });

    } catch (error) {
        console.error("Internal Server Error:", error);
        res.status(500).json({ error: "Failed to generate signature" });
    }
});

// 4. THE CALLBACK ROUTE (For when the bank confirms payment)
app.post('/callback', (req, res) => {
    console.log("--- INCOMING PAYMENT NOTIFICATION ---");
    console.log(req.body);
    res.status(200).send("OK");
});

// 5. START THE SERVER
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`================================================`);
    console.log(`🚀 SKY MARKET BACKEND IS LIVE!`);
    console.log(`Listening on: http://localhost:${PORT}`);
    console.log(`Keep this window open to process payments.`);
    console.log(`================================================`);
});