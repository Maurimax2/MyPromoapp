-- activity-detail.sql, asked as different people.

create or replace function must(label text, got bigint, want bigint) returns void
  language plpgsql as $$
begin
  if got <> want then
    raise exception '%: expected %, got %', label, want, got;
  end if;
  raise notice 'ok  %  (%)', label, got;
end $$;

create or replace function rejects(label text, stmt text) returns void
  language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    raise notice 'ok  %  (refused)', label;
    return;
  end;
  raise exception '%: was accepted and should not have been', label;
end $$;

grant select on activity, presence to authenticated;
delete from activity; delete from presence;
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select saw('{"s":"file","r":"file:abc","t":30}', '[{"k":1,"s":"feed","t":9,"ago":60},{"k":2,"s":"quiz","r":"quiz:x","t":99999999,"ago":50}]');
select saw('{"s":"file","r":"file:abc","t":40,"away":true}', '[{"k":2,"s":"quiz","t":5,"ago":55}]');
select must('a student cannot read the trail', (select count(*) from activity), 0);
select must('nor who is here', (select count(*) from presence), 0);
select rejects('nor write a row directly', $q$insert into activity (person, k, screen) values ('11111111-1111-1111-1111-111111111111', 9, 'feed')$q$);
reset role; reset request.jwt.claim.sub;
select must('a row sent twice is kept once', (select count(*) from activity), 2);
select must('a time is never absurd', (select max(secs)::bigint from activity), 14400);
select must('and the place is written, put away', (select count(*) from presence where ref = 'file:abc' and away), 1);
set role anon;
select rejects('a stranger cannot call it', $q$select saw('{"s":"feed"}')$q$);
reset role;

drop function must(text, bigint, bigint);
drop function rejects(text, text);
