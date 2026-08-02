# HMAC / MAC — Quick Reference

> **One-line memory:** HMAC is a **secret-keyed fingerprint** used to check that a message is **authentic and unchanged**.

---

## 1. The Core Idea

Imagine a payment provider sends your backend a webhook:

```text
POST /webhooks/payment

Body:
{
  "event": "payment_succeeded",
  "amount": 1000
}

Signature:
abc123...
```

Both sides know a secret:

```text
Payment Provider ───────┐
                        │
                    Shared Secret
                        │
Your Backend ───────────┘
```

The sender creates:

```text
Message + Secret
      ↓
   HMAC-SHA256
      ↓
   Signature
```

Your server does the same calculation.

```text
Sender's Signature
        =
Your Calculated Signature
        ↓
       ✓ Valid
```

This tells you:

- **Integrity:** The message was not changed.
- **Authentication:** The sender knows the shared secret.

---

## 2. Easy Mental Model

```text
Hash:
Message → Fingerprint

HMAC:
Message + Secret Key → Secret Fingerprint
```

Remember:

> **Hash = fingerprint**
>
> **HMAC = fingerprint + shared secret**

HMAC is **not encryption**.

It does **not** hide the message.

```text
Encryption → Hide the data
Hash       → Fingerprint the data
HMAC       → Authenticate + protect integrity using a shared secret
```

---

# 3. Common Industry Example: Webhook Verification

This is a simplified TypeScript example.

```ts
import crypto from "crypto";

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET!;

function verifyWebhook(
  rawBody: string,
  receivedSignature: string
): boolean {
  // 1. Generate our own HMAC
  const expectedSignature = crypto
    .createHmac("sha256", WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  // 2. Compare signatures safely
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(receivedSignature)
  );
}
```

The flow:

```text
Webhook Request
      │
      ├── Raw Body
      │
      └── Signature
             │
             ▼
      Your Backend
             │
             ▼
     HMAC(rawBody, secret)
             │
             ▼
     Expected Signature
             │
             ▼
       Safe Comparison
             │
       ┌─────┴─────┐
       ▼           ▼
    Match       No Match
       │           │
       ▼           ▼
    Accept       Reject
```

---

# 4. Line-by-Line Concepts

## Shared Secret

```ts
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET!;
```

### Concept: Shared Secret

Both parties know the same secret.

```text
Payment Provider
       │
       │ knows secret
       ▼
  "SUPER_SECRET"
       ▲
       │ knows secret
       │
Your Backend
```

The attacker does not know it.

### Industry concept: Secret Management

Never hardcode secrets:

```ts
// ❌ Bad
const secret = "my-secret-123";
```

Instead, use:

```ts
// ✓ Better
const secret = process.env.WEBHOOK_SECRET;
```

In production, secrets are commonly managed using:

- Environment variables
- AWS Secrets Manager
- Azure Key Vault
- Google Secret Manager
- HashiCorp Vault
- Kubernetes Secrets

---

## HMAC-SHA256

```ts
crypto.createHmac("sha256", WEBHOOK_SECRET)
```

This means:

```text
HMAC
  +
SHA-256
  +
Secret Key
```

Conceptually:

```text
Message + Secret
      ↓
   HMAC-SHA256
      ↓
Authentication Tag
```

You normally use a trusted cryptographic library.

> **Do not implement HMAC yourself in production.**

---

## Message

```ts
.update(rawBody)
```

The actual message is included in the HMAC calculation.

```text
Raw Request Body
       +
    Secret Key
       ↓
     HMAC
       ↓
   Signature
```

If the attacker changes:

```json
{
  "amount": 1000
}
```

to:

```json
{
  "amount": 100000
}
```

the HMAC will change.

The attacker cannot create a valid new HMAC without knowing the secret.

---

## Encoding

```ts
.digest("hex")
```

The cryptographic result is converted to hexadecimal text.

```text
Binary Data
    ↓
Hex Encoding
    ↓
"8f42a1..."
```

Important:

```text
Encoding    ≠ Encryption
Encoding    ≠ Hashing
Hashing     ≠ Encryption
```

Common encodings you will see in cryptographic code:

- Hex
- Base64
- Base64URL
- UTF-8

---

## Timing-Safe Comparison

```ts
crypto.timingSafeEqual(...)
```

Instead of simply doing:

```ts
// Potentially unsafe for security-sensitive comparisons
expected === received
```

we use a timing-safe comparison.

### Concept: Timing Attack / Side Channel

Sometimes an attacker can learn information from how long an operation takes.

Security isn't only about breaking the cryptographic algorithm.

Attackers can sometimes exploit:

- Timing
- Memory access
- CPU behavior
- Error messages
- Power consumption

For security-sensitive values, use the comparison function recommended by your cryptographic library.

---

# 5. What Does HMAC Actually Guarantee?

Suppose the original message is:

```text
Transfer $100 to Bob
```

The sender calculates:

```text
HMAC(
  "Transfer $100 to Bob",
  SECRET
)
```

The sender sends:

```text
Message:
Transfer $100 to Bob

Signature:
ABC123
```

Your backend calculates:

```text
HMAC(
  "Transfer $100 to Bob",
  SECRET
)
```

Result:

```text
ABC123
```

They match:

```text
Sender:  ABC123
Server:  ABC123
             ↓
            ✓
```

Now imagine an attacker changes the message:

```text
Transfer $1000 to Bob
```

The server calculates:

```text
HMAC(
  "Transfer $1000 to Bob",
  SECRET
)
```

Result:

```text
XYZ789
```

Now:

```text
Received: ABC123
Expected: XYZ789
              ↓
             ✗
```

The request is rejected.

---

# 6. What HMAC Does NOT Do

HMAC does **not** encrypt or hide the message.

An attacker may still see:

```text
Transfer $100 to Bob
```

HMAC only helps answer:

> "Was this message created by someone who knows the secret, and was it changed?"

If you need confidentiality, you need **encryption**.

```text
HMAC
  ↓
Authentication + Integrity

Encryption
  ↓
Confidentiality
```

For modern systems, authenticated encryption such as **AES-GCM** or **ChaCha20-Poly1305** can provide confidentiality and integrity together.

---

# 7. HMAC vs Hash

## Hash

```text
Message
   ↓
SHA-256
   ↓
Hash
```

Anyone can calculate the hash.

It can help detect accidental or intentional changes if you have a trusted original hash.

But it does **not** prove who created the message.

---

## HMAC

```text
Message + Secret
      ↓
    HMAC
      ↓
Signature
```

Only someone with the secret should be able to generate a valid HMAC.

So:

```text
Hash
→ Integrity / Fingerprint

HMAC
→ Integrity + Authentication
```

---

# 8. HMAC vs Digital Signature

This distinction matters in industry.

## HMAC

Uses:

```text
One Shared Secret
```

```text
Server A ───── Shared Secret ───── Server B
```

Both sides can create and verify HMACs.

Common use:

- Webhooks
- Internal services
- API request signing
- Service-to-service authentication

---

## Digital Signature

Uses:

```text
Private Key + Public Key
```

```text
Private Key
    ↓
Sign

Public Key
    ↓
Verify
```

The private key signs.

The public key verifies.

Common use:

- TLS certificates
- Software signing
- Blockchain transactions
- JWTs using asymmetric algorithms
- Digital identity

### Easy memory:

```text
HMAC
→ Shared Secret
→ Both sides know the secret

Digital Signature
→ Private Key signs
→ Public Key verifies
```

---

# 9. Real Industry Examples

You will commonly encounter HMAC in:

### Webhooks

```text
Payment Provider
       ↓
Webhook + HMAC Signature
       ↓
Your Backend
       ↓
Verify
       ↓
Process Payment
```

Examples:

- Payment providers
- GitHub webhooks
- Stripe-style webhook systems
- SaaS integrations

---

### API Request Signing

```text
Client
  ↓
Request + Timestamp + HMAC
  ↓
API Server
  ↓
Verify HMAC
  ↓
Accept / Reject
```

The timestamp can help prevent **replay attacks**.

---

### Service-to-Service Authentication

```text
Service A
    ↓
Request + HMAC
    ↓
Service B
    ↓
Verify
```

Useful when two trusted backend services share a secret.

---

# 10. Important Related Concepts

Learning HMAC efficiently means connecting it to these concepts:

```text
HMAC
│
├── Hash Function
│   └── SHA-256
│
├── Shared Secret
│
├── Message Integrity
│
├── Authentication
│
├── Encoding
│   └── Hex / Base64
│
├── Secret Management
│   └── Environment Variables / Secret Managers
│
├── Timing-Safe Comparison
│
├── Side-Channel Attacks
│
├── Webhook Security
│
├── API Security
│
└── Replay Attacks
    └── Timestamp / Nonce
```

---

# 11. The 10-Second Memory Version

When you forget HMAC, remember:

```text
HMAC = Hash + Secret Key
```

It is used when:

```text
Two parties share a secret
            ↓
One sends a message
            ↓
Message gets HMAC'd with secret
            ↓
Other party calculates HMAC
            ↓
Compare
            ↓
Match = Authentic + Unchanged
```

### One sentence:

> **HMAC is a secret-keyed fingerprint that lets two parties verify that a message is authentic and hasn't been modified.**

---

# 12. What to Learn Next

After understanding this concept, learn these in order:

```text
[x] Hashing
[x] HMAC / MAC

[ ] SHA-256 / SHA-3
[ ] Salt
[ ] Password Hashing
[ ] Argon2id / bcrypt
[ ] Symmetric Encryption
[ ] AES-GCM
[ ] ChaCha20-Poly1305
[ ] Public / Private Keys
[ ] Digital Signatures
[ ] Key Exchange
[ ] TLS / HTTPS
[ ] Certificates / PKI
[ ] Key Management
```

The next major concept after HMAC is **symmetric encryption**.

The key difference to remember:

```text
HMAC
→ "Did someone tamper with this?"

Encryption
→ "Can someone read this?"
```

In real systems, you often need both ideas, although modern **AEAD encryption** can provide encryption and integrity/authentication together.
