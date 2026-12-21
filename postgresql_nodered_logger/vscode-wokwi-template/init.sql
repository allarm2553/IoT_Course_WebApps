CREATE TABLE IF NOT EXISTS sensor_logs (
  id          SERIAL PRIMARY KEY,
  device_id   VARCHAR(50) NOT NULL,
  temp        DOUBLE PRECISION NOT NULL,
  hum         DOUBLE PRECISION NOT NULL,
  soil        INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sensor_logs_created_at
  ON sensor_logs (created_at DESC);
