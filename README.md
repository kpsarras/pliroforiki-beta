# pliroforiki-beta
## Κατάταξη (Supabase)

Η «🏆 Κατάταξη» του site στέλνει τους πόντους κάθε μαθητή σε ένα δωρεάν project του Supabase.

- Ο πίνακας και οι κανόνες βρίσκονται στο `supabase/scoreboard.sql` (τρέχει στο SQL Editor του Supabase). Οι κωδικοί πρόσβασης δεν αποθηκεύονται, μόνο το SHA-256 τους.
- Ο μαθητής μπαίνει με ψευδώνυμο και γράφει μόνο τη δική του γραμμή (συνάρτηση `submit_score`, με τον κωδικό του). Ο κωδικός «Καθηγητής» δεν εμφανίζεται στην κατάταξη.
- Οι πόντοι υπολογίζονται στον φυλλομετρητή, οπότε ένας μαθητής με γνώσεις μπορεί να τους αλλοιώσει. Για παιχνίδι στην τάξη αρκεί.
- Το `.github/workflows/supabase-keepalive.yml` καλεί τη βάση κάθε 3 μέρες ώστε να μην «κοιμηθεί». Θέλει τα repository secrets `SUPABASE_URL` και `SUPABASE_KEY`.

Χρήσιμες εντολές για τον καθηγητή (SQL Editor):

```sql
-- Όλη η κατάταξη με το ποιος είναι ποιος
select label, nickname, points, stickers, updated_at from players order by points desc;
-- Σβήσιμο ακατάλληλου ψευδωνύμου
update players set banned_nick = nickname, nickname = null where lower(nickname) = lower('ψευδώνυμο');
-- Νέος κωδικός μαθητή (πρέπει να μπει και στο site)
select add_code('ABCDE-FGHIJ', 'Μαθητής 42');
-- Μηδενισμός όλων για νέα χρονιά
update players set nickname = null, points = 0, stickers = 0;
```
