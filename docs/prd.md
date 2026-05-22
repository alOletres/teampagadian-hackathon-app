# Raket Mobile — Payment Architecture PRD

**Status:** Active development
**Scope:** Stablecoin settlement pipeline (USD → USDC → PHP → GCash)
**Last updated:** 2026-05-22

---

## 1. Overview

This document describes the end-to-end payment settlement architecture for the Raket mobile app. It replaces the mocked payout described in the hackathon PRD and defines the real cross-border settlement rails using a stablecoin bridge.

**Core value proposition:** A Filipino freelancer sends an invoice → a global client pays in USD → the freelancer receives PHP in GCash within minutes, with minimal fees and full transparency.

---

## 2. Payment Flow

```
Client                Stripe            Morph Chain        Coins.ph          Freelancer
  │                     │                    │                 │                  │
  │──── pays USD ──────>│                    │                 │                  │
  │                     │──── converts ─────>│                 │                  │
  │                     │    USD to USDC      │                 │                  │
  │                     │                    │                 │                  │
  │                     │──── transfers ─────>│                 │                  │
  │                     │    USDC on-chain    │                 │                  │
  │                     │                    │──── emits ─────>│                  │
  │                     │                    │  payment event   │                  │
  │                     │                    │  (USDC amount)   │                  │
  │                     │                    │                 │──── converts ────>│
  │                     │                    │                 │   USDC to PHP     │
  │                     │                    │                 │──── sends to ────>│
  │                     │                    │                 │      GCash        │
```

### Step-by-step

| Step | Actor | Action | Output |
|------|--------|--------|--------|
| 1 | Client | Pays invoice via Stripe-hosted checkout in USD | `payment_intent.succeeded` webhook |
| 2 | Stripe | Converts USD to USDC at spot rate via stablecoin rails | USDC credited to Raket's Morph wallet |
| 3 | Morph | Receives USDC on-chain; emits `PaymentReceived` event | Blockchain event with `amount`, `invoiceId`, `recipientRef` |
| 4 | Raket backend | Listens to Morph event; resolves freelancer payout destination | Coins.ph payout instruction |
| 5 | Coins.ph | Receives USDC, converts to PHP at mid-market rate | PHP credited to freelancer's GCash |
| 6 | GCash | Credits PHP to freelancer's registered mobile wallet | Freelancer receives push notification + balance |
| 7 | Raket backend | Marks invoice as `settled`; records final PHP amount | Dashboard updates in real-time |

---

## 3. Component Responsibilities

### 3.1 Stripe

**Role:** Client-side payment collection and USD → USDC conversion.

- Hosts the checkout page (client never touches Raket's UI to pay)
- Collects USD via card, Apple Pay, or Google Pay
- Converts collected USD to USDC using Stripe's stablecoin bridge (or Stripe Crypto Onramp)
- Delivers USDC to a designated Morph-compatible wallet address
- Fires `payment_intent.succeeded` webhook to Raket backend on completion

**Key fields on the Stripe webhook payload:**
```typescript
{
  id: string;                  // payment_intent ID
  amount: number;              // USD amount in cents
  currency: "usd";
  metadata: {
    invoice_id: string;        // Raket invoice ID — must be set at PaymentIntent creation
    freelancer_id: string;
  };
  status: "succeeded";
}
```

**Raket responsibility:** Set `metadata.invoice_id` and `metadata.freelancer_id` when creating the Stripe PaymentIntent so the webhook handler can resolve the payout.

### 3.2 Morph

**Role:** On-chain settlement layer; event bus between Stripe and Coins.ph.

- Acts as the USDC custody and routing layer
- Emits a `PaymentReceived` event when USDC lands in the Raket smart contract
- Event contains the USDC amount and the `invoiceId` reference (passed as calldata from the Stripe transfer)
- Raket's backend subscribes to this event via Morph's event webhook or RPC polling

**`PaymentReceived` event shape:**
```solidity
event PaymentReceived(
  bytes32 indexed invoiceId,
  address indexed from,
  uint256 usdcAmount,   // 6 decimal places (USDC standard)
  uint256 timestamp
);
```

**Backend listener:** A NestJS service subscribes to this event and triggers the Coins.ph payout step. Idempotency key = `invoiceId` — never process the same invoice twice.

### 3.3 Coins.ph

**Role:** USDC → PHP conversion and GCash disbursement.

- Receives a payout instruction from the Raket backend (via Coins.ph API)
- Converts USDC to PHP at the prevailing mid-market rate (rate locked at instruction time)
- Initiates an InstaPay transfer to the freelancer's registered GCash number
- Fires a webhook to Raket backend on completion with the final PHP amount and transaction reference

**Payout instruction payload (Raket → Coins.ph):**
```typescript
{
  reference_id: string;         // Raket invoice ID — idempotency key
  usdc_amount: string;          // e.g. "48.500000" (6 decimal string)
  recipient: {
    type: "gcash";
    mobile_number: string;      // E.164 format, e.g. "+639171234567"
    name: string;               // freelancer's registered name
  };
  fx_lock: boolean;             // true = lock rate at instruction time
}
```

**Coins.ph webhook (settlement confirmation):**
```typescript
{
  reference_id: string;
  status: "settled" | "failed";
  php_amount: string;           // final PHP credited to GCash
  fx_rate: string;              // USDC/PHP rate applied
  gcash_reference: string;      // GCash transaction ID
  settled_at: string;           // ISO 8601
}
```

### 3.4 GCash

**Role:** Final PHP delivery to freelancer's mobile wallet.

- No direct integration from Raket — Coins.ph handles the GCash disbursement
- Freelancer receives a standard GCash credit push notification
- Raket displays the GCash reference number in the transaction detail screen

---

## 4. Backend Data Model Extensions

Add the following columns/tables alongside the existing schema:

```sql
-- Extend payments table
ALTER TABLE payments ADD COLUMN usdc_amount       NUMERIC(18,6);
ALTER TABLE payments ADD COLUMN morph_tx_hash     TEXT;
ALTER TABLE payments ADD COLUMN morph_event_at    TIMESTAMPTZ;

-- Extend payouts table
ALTER TABLE payouts ADD COLUMN coinsph_reference  TEXT;
ALTER TABLE payouts ADD COLUMN gcash_reference    TEXT;
ALTER TABLE payouts ADD COLUMN fx_rate_usdc_php   NUMERIC(10,4);
ALTER TABLE payouts ADD COLUMN settled_at         TIMESTAMPTZ;

-- New: on-chain event log (for idempotency + audit)
CREATE TABLE morph_events (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id     UUID NOT NULL REFERENCES invoices(id),
  tx_hash        TEXT NOT NULL UNIQUE,
  usdc_amount    NUMERIC(18,6) NOT NULL,
  processed_at   TIMESTAMPTZ,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 5. Invoice Status State Machine

```
draft → sent → payment_pending → usdc_received → settling → settled
                                                           └→ failed
```

| Status | Trigger |
|--------|---------|
| `draft` | Invoice created |
| `sent` | Payment link shared with client |
| `payment_pending` | Stripe PaymentIntent created |
| `usdc_received` | Morph `PaymentReceived` event processed |
| `settling` | Coins.ph payout instruction dispatched |
| `settled` | Coins.ph webhook confirms PHP landed in GCash |
| `failed` | Any step fails after retry exhaustion |

---

## 6. Mobile App Integration Points

### 6.1 Real-time status updates

The app subscribes to invoice status changes via Supabase Realtime on the `invoices` table. Each status transition triggers a UI update:

| Status change | UI action |
|--------------|-----------|
| `payment_pending` | Show "Waiting for payment…" pill |
| `usdc_received` | Show "Converting to PHP…" animation |
| `settling` | Show "Sending to GCash…" animation |
| `settled` | Show success toast with PHP amount + GCash ref |
| `failed` | Show error toast with retry CTA |

### 6.2 Transaction detail screen

After settlement, the invoice detail screen displays:
- USD amount paid by client
- USDC amount received on Morph (with Morph tx hash link)
- PHP amount credited to GCash
- USDC → PHP rate applied
- Raket fee (1% flat)
- GCash reference number
- Settlement timestamp

### 6.3 FX transparency component

Display on the invoice and dashboard:
```
Client paid:     $100.00 USD
Stripe fee:       -$2.90  (2.9% + $0.30)
USDC received:   $97.10  USDC
Converted at:    ₱57.20/USDC  (mid-market)
You receive:     ₱5,554.44 PHP
Raket fee:        ₱55.54  (1%)
Net to GCash:    ₱5,498.90 PHP
```

---

## 7. Environment Variables (Mobile App)

Add to `.env` alongside existing Supabase/Stripe vars:

```bash
# Morph
EXPO_PUBLIC_MORPH_CHAIN_ID=2810         # Morph Holesky testnet; 2818 for mainnet
EXPO_PUBLIC_MORPH_CONTRACT_ADDRESS=0x…  # Raket payment contract on Morph

# No secrets in EXPO_PUBLIC_* — Coins.ph API key lives in the backend only
```

---

## 8. Error Handling & Retries

| Failure point | Retry strategy | Fallback |
|--------------|---------------|---------|
| Stripe webhook missed | Stripe auto-retries for 72h; backend is idempotent | Manual reconciliation via Stripe dashboard |
| Morph event missed | Poll `morph_events` table on startup; replay from RPC | Manual trigger via admin endpoint |
| Coins.ph payout fails | Exponential backoff, 3 attempts | Alert ops; hold USDC in Morph wallet |
| GCash credit fails | Coins.ph handles; Raket displays `failed` status | Freelancer contacts support |

All webhook endpoints are idempotent — processing the same `invoice_id` twice is a no-op after the first success.

---

## 9. Fee Structure

| Fee | Who charges | Amount |
|-----|------------|--------|
| Stripe processing | Stripe | 2.9% + $0.30 per transaction |
| USDC conversion spread | Stripe | ~0.5% (estimated, check Stripe docs) |
| Morph gas fee | Freelancer (via Raket) | ~$0.01 on Morph L2 |
| Coins.ph conversion | Coins.ph | Included in FX spread (~0.5%) |
| Raket platform fee | Raket | 1% of USD amount |

**Total freelancer cost (estimate):** ~3.9% + $0.30, compared to PayPal's 4-7%.

---

## 10. Security Considerations

- Stripe webhooks must be verified using `stripe.webhooks.constructEvent` with the signing secret — never trust raw POST bodies
- Morph event listener must validate the emitting contract address matches `MORPH_CONTRACT_ADDRESS`
- Coins.ph webhook must be verified using HMAC signature per their docs
- `invoice_id` is the idempotency key at every step — log and skip duplicates, never process twice
- GCash mobile numbers are stored encrypted at rest (AES-256) in Supabase
- Morph tx hashes are displayed to freelancers as proof of on-chain settlement

---

## 11. Open Questions

- [ ] Confirm Stripe stablecoin bridge availability and fee structure for PH-region accounts
- [ ] Confirm Coins.ph API access requirements (KYB process, volume limits)
- [ ] Confirm Morph mainnet vs testnet for hackathon demo — use Holesky testnet
- [ ] Agree on USDC custody arrangement: does Raket hold USDC in escrow or pass-through only?
- [ ] Define minimum payout threshold (e.g. $5 USD) to cover Morph gas fees
- [ ] Confirm GCash recipient registration: does freelancer need to link GCash in onboarding?

---

## 12. Demo Path (Happy Path for Hackathon)

For the live demo, the following simplifications apply:

1. **Stripe:** Use test mode; `payment_intent.succeeded` triggered via Stripe CLI (`stripe trigger payment_intent.succeeded`)
2. **Morph:** Use Holesky testnet; Morph event emitted by a pre-deployed test contract
3. **Coins.ph:** Mock the payout instruction and settlement webhook — return a canned `settled` response after 2 seconds
4. **GCash:** Show a simulated GCash push notification via the app's in-app toast

The mobile app UI, real-time status updates, and FX transparency component must all work with live data from Supabase Realtime — only the Coins.ph and GCash legs are mocked.

---

*This PRD defines the settlement pipeline for the Raket mobile app. For the product-level PRD (persona, features, BIR tax, AI assistant), see [`../cross-border-remittance/docs/prd.md`](../cross-border-remittance/docs/prd.md).*