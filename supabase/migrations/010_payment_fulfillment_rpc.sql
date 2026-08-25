-- =================================================================================
-- MIGRATION 010: Atomic Payment Fulfillment RPC
-- =================================================================================

-- 1. UNIQUE PAYMENT CONSTRAINT
-- Enforce idempotency and prevent duplicate payments for the same provider transaction.
ALTER TABLE public.payments 
ADD CONSTRAINT unique_gateway_transaction UNIQUE (gateway, gateway_transaction_id);

-- 2. CREATE THE ATOMIC RPC FUNCTION
-- We use SECURITY DEFINER so this function can run with elevated privileges 
-- (to insert payments/invoices) but restrict execution securely.
CREATE OR REPLACE FUNCTION fulfill_payment(
  p_appointment_id UUID,
  p_patient_id UUID,
  p_transaction_id TEXT,
  p_order_id TEXT,
  p_amount NUMERIC,
  p_currency TEXT,
  p_receipt_number TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_appointment_record RECORD;
  v_invoice_id UUID;
  v_payment_id UUID;
  v_existing_payment RECORD;
BEGIN
  -- A. APPOINTMENT VALIDATION & ROW LOCK
  -- Lock the row using FOR UPDATE to handle concurrent webhook/checkout races
  SELECT id, patient_id, package_price, payment_status, status 
  INTO v_appointment_record
  FROM appointments
  WHERE id = p_appointment_id
  FOR UPDATE;

  -- Verify appointment exists
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Appointment % not found.', p_appointment_id;
  END IF;

  -- Verify patient ownership
  IF v_appointment_record.patient_id != p_patient_id THEN
    RAISE EXCEPTION 'Patient ID mismatch. Expected %, got %.', v_appointment_record.patient_id, p_patient_id;
  END IF;

  -- B. AMOUNT VALIDATION
  -- Ensure the payment amount strictly matches the trusted server-side package price
  IF v_appointment_record.package_price != p_amount THEN
    RAISE EXCEPTION 'Amount mismatch. Expected %, got %.', v_appointment_record.package_price, p_amount;
  END IF;

  -- C. IDEMPOTENCY / CONCURRENCY CHECK
  -- If the appointment is already paid, check if this exact transaction did it.
  IF v_appointment_record.payment_status = 'Paid' THEN
    SELECT id, gateway, gateway_transaction_id, appointment_id 
    INTO v_existing_payment
    FROM payments 
    WHERE appointment_id = p_appointment_id 
      AND gateway = 'cashfree' 
      AND gateway_transaction_id = p_transaction_id
    LIMIT 1;

    IF FOUND THEN
      -- This exact transaction already paid this exact appointment. Safe Idempotent Success.
      RETURN jsonb_build_object('success', true, 'message', 'Payment already fulfilled by this transaction');
    ELSE
      -- Appointment is paid, but by a DIFFERENT transaction. Reject.
      RAISE EXCEPTION 'Appointment % is already paid by a different transaction.', p_appointment_id;
    END IF;
  END IF;

  -- D. CREATE OR UPDATE INVOICE
  SELECT id INTO v_invoice_id FROM invoices WHERE appointment_id = p_appointment_id LIMIT 1;
  IF v_invoice_id IS NULL THEN
    v_invoice_id := gen_random_uuid();
    INSERT INTO invoices (
      id, patient_id, appointment_id, status, base_price, clinical_complexity_charge, 
      additional_services_charge, consultation_credit, final_total, created_at, updated_at
    )
    VALUES (
      v_invoice_id, p_patient_id, p_appointment_id, 'Paid', p_amount, 0, 0, 0, p_amount, NOW(), NOW()
    );
  ELSE
    UPDATE invoices SET status = 'Paid', updated_at = NOW() WHERE id = v_invoice_id;
  END IF;

  -- E. INSERT PAYMENT RECORD
  -- The unique constraint on (gateway, gateway_transaction_id) acts as a secondary shield
  v_payment_id := gen_random_uuid();
  INSERT INTO payments (
    id, appointment_id, patient_id, gateway, gateway_transaction_id, gateway_order_id, 
    currency, amount, payment_status, payment_method, paid_at, created_at, updated_at
  ) VALUES (
    v_payment_id, p_appointment_id, p_patient_id, 'cashfree', p_transaction_id, p_order_id, 
    p_currency, p_amount, 'Paid', 'Online', NOW(), NOW(), NOW()
  );

  -- F. UPDATE APPOINTMENT
  UPDATE appointments SET
    payment_status = 'Paid',
    status = 'Booked',
    transaction_id = p_transaction_id,
    booking_reference = p_order_id,
    receipt_number = p_receipt_number,
    invoice_number = v_invoice_id
  WHERE id = p_appointment_id;

  -- If we reached here without raising an exception, everything succeeds together.
  RETURN jsonb_build_object('success', true, 'message', 'Payment successfully processed', 'payment_id', v_payment_id, 'invoice_id', v_invoice_id);

END;
$$;

-- 3. SECURITY DEFINER HARDENING
-- Revoke all default execution rights to prevent unauthorized access
REVOKE EXECUTE ON FUNCTION fulfill_payment(UUID, UUID, TEXT, TEXT, NUMERIC, TEXT, TEXT) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION fulfill_payment(UUID, UUID, TEXT, TEXT, NUMERIC, TEXT, TEXT) FROM anon;
REVOKE EXECUTE ON FUNCTION fulfill_payment(UUID, UUID, TEXT, TEXT, NUMERIC, TEXT, TEXT) FROM authenticated;

-- Grant execution ONLY to the trusted service role used by the Node backend
GRANT EXECUTE ON FUNCTION fulfill_payment(UUID, UUID, TEXT, TEXT, NUMERIC, TEXT, TEXT) TO service_role;
