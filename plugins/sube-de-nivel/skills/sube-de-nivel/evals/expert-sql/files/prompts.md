## 2026-11-03
rewrite this as a window function, partition by account_id order by event_ts, no self join
## 2026-11-05
explain analyze says seq scan on events (180M rows). partial index on status='open' or brin on event_ts? postgres 16, append only
## 2026-11-10
dbt model for monthly retention, incremental, merge on account_id+month, late arriving events up to 3 days
## 2026-11-12
retention went up 4 points in october. finance asks if it's the new onboarding. can you check, onboarding shipped oct 6 to everyone
## 2026-11-13
your before/after says +4.1. they want to know how sure we are
## 2026-11-19
now they ask if the price change in september worked. same thing, before and after
## 2026-12-01
sales wants to know if the new demo script helps. some reps use it and some don't. compare close rates
## 2026-12-02
reps who use it close more but they're also our best reps. how do I even answer this
