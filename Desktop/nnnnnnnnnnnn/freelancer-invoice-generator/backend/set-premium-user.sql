-- Set user to premium plan for testing PDF downloads
-- Replace 1 with your actual user ID if different

UPDATE users 
SET plan_type = 'premium' 
WHERE id = 1;

-- Verify the update
SELECT id, email, name, plan_type, invoice_count FROM users WHERE id = 1;
