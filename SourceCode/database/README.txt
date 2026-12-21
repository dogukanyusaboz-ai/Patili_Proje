VERITABANI (PostgreSQL) - veritabani adi: patili

1) Veritabanini olusturun (bir kere):
   psql -U postgres -c "CREATE DATABASE patili;"

2) backend/src/main/resources/application.properties icinde
   spring.datasource.password=BURAYA_POSTGRES_SIFREN satirini kendi sifrenizle degistirin.

3) Backend'i calistirin (mvn spring-boot:run).
   Tablolar (users, products, orders, order_items, questions) Hibernate tarafindan
   otomatik olusturulur, DataSeeder demo admin, demo kullanici ve 12 urun ekler.

4) TESLIMDEN ONCE dump alin ve bu klasore koyun:
   pg_dump -U postgres -h localhost -p 5432 -d patili -F c -f patili_backup.dump

Dump'tan geri yukleme:
   pg_restore -U postgres -h localhost -p 5432 -d patili patili_backup.dump
