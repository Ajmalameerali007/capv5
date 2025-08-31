# Capital Rental Cars with Ziina Checkout

This project is a premium car rental web application featuring a complete, end-to-end payment integration using the Ziina "Payment Intent" API.

## Features

- Browse and filter a catalogue of rental cars.
- Secure user authentication (Email/Password & Google Sign-In).
- Detailed customer profile and dashboard for managing bookings and documents.
- Secure payment flow powered by Ziina for handling deposits.
- Serverless backend hosted on Netlify for all secure API interactions.
- Real-time payment status updates via secure webhooks.

## Tech Stack

- **Frontend**: Vite, React, TypeScript, Tailwind CSS
- **Backend**: Netlify Functions (Serverless Node.js)
- **Payments**: Ziina API

---

## 🚀 Getting Started

### 1. Prerequisites

- Node.js (v18 or later)
- A Ziina merchant account to get your API keys.
- Netlify account and Netlify CLI for deployment.

### 2. Local Setup

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd <your-repo-directory>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root of your project by copying `.env.example`.
    ```
    cp .env.example .env
    ```
    Fill in the `.env` file with your actual keys from the Ziina dashboard.
    ```env
    # .env
    ZIINA_TOKEN="YOUR_TEST_ZIINA_API_TOKEN"
    ZIINA_WEBHOOK_SECRET="YOUR_TEST_ZIINA_WEBHOOK_SECRET"
    ```

4.  **Run the development server:**
    This project uses the Netlify CLI to simulate the serverless environment locally.
    ```bash
    npm install -g netlify-cli
    netlify dev
    ```
    This command will start the Vite development server for the frontend and the serverless functions backend simultaneously. Your app will be available at `http://localhost:8888`.

---

## 🧪 Testing the Checkout Flow

With the `TEST_MODE` in `/netlify/functions/create-intent.ts` set to `true`, you can use Ziina's test card numbers to simulate payments without any real transactions.

1.  Navigate to the app in your browser.
2.  Sign in or create an account.
3.  Select a car and click "Book Now".
4.  In the booking modal, confirm the dates and proceed to the payment step.
5.  Click "Pay with Ziina". You will be redirected to the Ziina hosted checkout page.
6.  Use one of Ziina's provided test card numbers to complete the payment.
7.  You will be redirected back to the application's payment status page, which will confirm the payment's success.

### Debugging with cURL

You can test the `create-intent` function directly using cURL:
```bash
curl -X POST http://localhost:8888/api/create-intent \
-H "Content-Type: application/json" \
-d '{
  "amountFils": 100000,
  "currency": "AED",
  "message": "Test Deposit from cURL"
}'
```

---

## 🌐 Deployment

This application is configured for seamless deployment on **Netlify**.

1.  **Connect your repository to Netlify:**
    - Log in to your Netlify account.
    - Click "Add new site" -> "Import an existing project".
    - Connect to your Git provider and select your repository.

2.  **Configure Build Settings:**
    Netlify should automatically detect the settings from `netlify.toml`:
    - **Build command:** `npm run build` (or just `vite build`)
    - **Publish directory:** `dist`
    - **Functions directory:** `netlify/functions`

3.  **Add Environment Variables:**
    - In your Netlify site's dashboard, go to "Site configuration" -> "Build & deploy" -> "Environment variables".
    - Add the same environment variables from your `.env` file:
      - `ZIINA_TOKEN`: Your **production** Ziina API token.
      - `ZIINA_WEBHOOK_SECRET`: Your **production** Ziina webhook secret.

4.  **Deploy:**
    Trigger a deploy from the Netlify UI or by pushing to your main branch.

### Webhook Configuration

After deploying, you need to tell Ziina where to send webhook events.

1.  Get your webhook URL from Netlify: `https://YOUR_SITE_NAME.netlify.app/api/webhooks-ziina`.
2.  In your Ziina Dashboard, go to the "Developers" -> "Webhooks" section.
3.  Add a new endpoint and paste the URL.
4.  Subscribe to the `payment_intent.status.updated` event.
5.  Your webhook is now live and will securely update your application on payment status changes.
