-- Mock data for an Oshawa property: 1 year of rent, utilities, and house costs
-- Run this in Supabase SQL Editor.
-- Property is assigned to landlord b4ffb7f6-8373-47b6-95f6-7bbaee22ef70

-- 1. Create the Oshawa house (run once; re-run will add a duplicate)
INSERT INTO public.house (
  address, city, postal_code, property_type, bedrooms, bathrooms,
  rental_rate, landlord_id, num_of_tennants
)
VALUES (
  '456 Simcoe St N',
  'Oshawa',
  'L1G 4S2',
  'House',
  '3',
  '2',
  '2200',
  'b4ffb7f6-8373-47b6-95f6-7bbaee22ef70'::uuid,
  1
);

-- Get house id for subsequent inserts (assumes we just inserted it)
DO $$
DECLARE
  v_house_id bigint;
  v_tenant_id uuid := 'b2c3d4e5-f6a7-8901-bcde-f12345678901'::uuid;
  v_owner_id uuid := 'b4ffb7f6-8373-47b6-95f6-7bbaee22ef70'::uuid;
BEGIN
  SELECT id INTO v_house_id FROM public.house
  WHERE address = '456 Simcoe St N' AND city = 'Oshawa' LIMIT 1;

  IF v_house_id IS NULL THEN
    RAISE NOTICE 'House not found - ensure landlord insert ran and house was created.';
    RETURN;
  END IF;

  -- 3. Create tenant for this house
  INSERT INTO public.tenants (
    id, full_name, email, phone_number, start_date, rent_amount,
    deposit_amount, payment_status, house_id, landlord_id, is_active
  )
  VALUES (
    v_tenant_id,
    'Jordan Smith',
    'jordan.smith@example.com',
    '905-555-0123',
    '2025-04-01'::date,
    2200,
    2200,
    'paid',
    v_house_id,
    v_owner_id,
    true
  )
  ON CONFLICT (id) DO NOTHING;

  -- 4. One year of rent payments (Apr 2025 - Mar 2026)
  -- Each paid around the 1st-5th of the month
  INSERT INTO public.processed_payments (date, amount, tenant_id, house_id, owner_id)
  VALUES
    ('2025-04-02', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2025-05-01', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2025-06-03', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2025-07-01', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2025-08-02', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2025-09-01', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2025-10-04', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2025-11-01', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2025-12-02', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2026-01-03', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2026-02-01', 2200, v_tenant_id, v_house_id, v_owner_id),
    ('2026-03-04', 2200, v_tenant_id, v_house_id, v_owner_id);

  -- 5. One year of utilities (Apr 2025 - Mar 2026)
  -- Electricity higher in summer (AC), gas higher in winter (heating)
  INSERT INTO public.utilities (house_id, month, electricity, water, gas, internet)
  VALUES
    (v_house_id, '2025-04-01', 92, 55, 58, 75),
    (v_house_id, '2025-05-01', 88, 55, 42, 75),
    (v_house_id, '2025-06-01', 128, 55, 38, 75),
    (v_house_id, '2025-07-01', 165, 55, 36, 75),
    (v_house_id, '2025-08-01', 152, 55, 35, 75),
    (v_house_id, '2025-09-01', 98, 55, 48, 75),
    (v_house_id, '2025-10-01', 86, 55, 72, 75),
    (v_house_id, '2025-11-01', 94, 55, 115, 75),
    (v_house_id, '2025-12-01', 102, 55, 195, 75),
    (v_house_id, '2026-01-01', 108, 55, 208, 75),
    (v_house_id, '2026-02-01', 96, 55, 182, 75),
    (v_house_id, '2026-03-01', 90, 55, 98, 75);

  -- 6. House costs (purchase / ongoing)
  INSERT INTO public.house_costs (
    house_id, property_value, purchase_cost, down_payment,
    closing_costs, other_fees, mortgage_payment, property_tax, insurance
  )
  VALUES (
    v_house_id,
    485000,
    485000,
    97000,
    8500,
    1200,
    1980,
    380,
    145
  );

  RAISE NOTICE 'Mock Oshawa data inserted: house_id=%, tenant_id=%', v_house_id, v_tenant_id;
END $$;
