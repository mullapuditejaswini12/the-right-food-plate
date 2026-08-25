-- =================================================================================
-- MIGRATION 012: Standalone Invoice Fulfillment RPC (Deterministic Linkage)
-- =================================================================================

-- CREATE THE ATOMIC RPC FUNCTION
CREATE OR REPLACE FUNCTION fulfill_invoice_payment(
  p_invoice_id UUID,
  p_patient_id UUID,
  p_transaction_id TEXT,
  p_order_id TEXT,
  p_amount NUMERIC,
  p_currency TEXT,
  p_recommendation_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invoice_record RECORD;
  v_payment_id UUID;
  v_existing_payment RECORD;
  v_recommendation_id UUID;
BEGIN
  -- A. INVOICE VALIDATION & ROW LOCK
  SELECT id, patient_id, final_total, status, appointment_id
  INTO v_invoice_record
  FROM invoices
  WHERE id = p_invoice_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invoice % not found.', p_invoice_id;
  END IF;

  IF v_invoice_record.patient_id != p_patient_id THEN
    RAISE EXCEPTION 'Patient ID mismatch. Expected %, got %.', v_invoice_record.patient_id, p_patient_id;
  END IF;

  -- B. AMOUNT VALIDATION
  IF v_invoice_record.final_total != p_amount THEN
    RAISE EXCEPTION 'Amount mismatch. Expected %, got %.', v_invoice_record.final_total, p_amount;
  END IF;

  -- C. IDEMPOTENCY / CONCURRENCY CHECK
  IF v_invoice_record.status = 'Paid' THEN
    SELECT id, gateway, gateway_transaction_id 
    INTO v_existing_payment
    FROM payments 
    WHERE gateway = 'cashfree' 
      AND gateway_transaction_id = p_transaction_id
    LIMIT 1;

    IF FOUND THEN
      -- Safe Idempotent Success.
      RETURN jsonb_build_object('success', true, 'message', 'Payment already fulfilled by this transaction');
    ELSE
      RAISE EXCEPTION 'Invoice % is already paid by a different transaction.', p_invoice_id;
    END IF;
  END IF;

  -- D. INSERT PAYMENT RECORD
  v_payment_id := gen_random_uuid();
  INSERT INTO payments (
    id, patient_id, gateway, gateway_transaction_id, gateway_order_id, 
    currency, amount, payment_status, payment_method, paid_at, created_at, updated_at
  ) VALUES (
    v_payment_id, p_patient_id, 'cashfree', p_transaction_id, p_order_id, 
    p_currency, p_amount, 'Paid', 'Online', NOW(), NOW(), NOW()
  );

  -- E. UPDATE INVOICE
  UPDATE invoices SET 
    status = 'Paid',
    payment_id = v_payment_id::text,
    updated_at = NOW() 
  WHERE id = p_invoice_id;

  -- F. UPDATE RECOMMENDATION
  IF p_recommendation_id IS NOT NULL THEN
    -- Validate recommendation exists and belongs to the correct patient
    SELECT id INTO v_recommendation_id
    FROM recommendations
    WHERE id = p_recommendation_id AND patient_id = p_patient_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Recommendation % does not exist or belongs to another patient.', p_recommendation_id;
    END IF;

    UPDATE recommendations 
    SET status = 'Accepted' 
    WHERE id = p_recommendation_id;
  END IF;

  RETURN jsonb_build_object('success', true, 'message', 'Invoice payment successfully processed', 'payment_id', v_payment_id, 'invoice_id', p_invoice_id);

END;
$$;

-- SECURITY DEFINER HARDENING
REVOKE EXECUTE ON FUNCTION fulfill_invoice_payment(UUID, UUID, TEXT, TEXT, NUMERIC, TEXT, UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION fulfill_invoice_payment(UUID, UUID, TEXT, TEXT, NUMERIC, TEXT, UUID) FROM anon;
REVOKE EXECUTE ON FUNCTION fulfill_invoice_payment(UUID, UUID, TEXT, TEXT, NUMERIC, TEXT, UUID) FROM authenticated;

GRANT EXECUTE ON FUNCTION fulfill_invoice_payment(UUID, UUID, TEXT, TEXT, NUMERIC, TEXT, UUID) TO service_role;
