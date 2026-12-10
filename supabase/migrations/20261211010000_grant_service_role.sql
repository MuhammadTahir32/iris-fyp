-- The project was created with default table privileges revoked from service_role too
-- (Data API grants off), so the submit Edge Function got "permission denied for table".
-- Grant only what the function uses: INSERT to save, SELECT for the rate-limit count.
-- anon and authenticated still have no access, and RLS stays on.

grant usage on schema public to service_role;
grant select, insert on table public.inquiries to service_role;
grant select, insert on table public.waitlist to service_role;
