CREATE TABLE IF NOT EXISTS sk_delivery_nonces (
  nonce TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sk_delivery_nonces_expires_at
  ON sk_delivery_nonces(expires_at);
