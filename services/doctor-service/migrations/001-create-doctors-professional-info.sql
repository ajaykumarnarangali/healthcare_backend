CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE doctor_professional_info (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    license_number VARCHAR(30) NOT NULL,
    license_verified BOOLEAN NOT NULL DEFAULT FALSE,
    specialization VARCHAR(100) NOT NULL,
    qualification VARCHAR(255) NOT NULL,
    experience_years NUMERIC(4,1) NOT NULL DEFAULT 0,
    bio TEXT,
    independent_practice_enabled BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE doctor_clinic_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    doctor_professional_info_id UUID NOT NULL UNIQUE
        REFERENCES doctor_professional_info(id)
        ON DELETE CASCADE,

    address TEXT NOT NULL,
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),

    offline_consultation_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    online_consultation_enabled BOOLEAN NOT NULL DEFAULT FALSE,

    offline_consultation_fee NUMERIC(10,2),
    online_consultation_fee NUMERIC(10,2),

    CONSTRAINT valid_latitude
        CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),

    CONSTRAINT valid_longitude
        CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),

    CONSTRAINT valid_offline_fee
        CHECK (offline_consultation_fee IS NULL OR offline_consultation_fee >= 0),

    CONSTRAINT valid_online_fee
        CHECK (online_consultation_fee IS NULL OR online_consultation_fee >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);