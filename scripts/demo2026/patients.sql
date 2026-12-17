insert into patients(id,patient_code,full_name,phone,created_at,updated_at,notes)
select md5('antam-demo26-'||p)::uuid,'BN-DEMO26-'||p,'Bệnh nhân mẫu '||p,
       '00028'||lpad(p::text,5,'0'),min(t),min(t),'Demo 2026'
from (select p,to_timestamp('2026'||stamp,'YYYYMMDDHH24MI')-lead_minutes*interval '1 minute' t from demo) x
group by p on conflict(id) do nothing;
do $$ begin
 if (select count(*) from patients where patient_code like 'BN-DEMO26-%')<>3932 then
  raise exception 'Unexpected patient count';
 end if;
end $$;
