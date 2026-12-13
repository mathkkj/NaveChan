# keep alive do supabase

o supabase free pausa o projeto se ele ficar 7 dias sem ninguem mexer
esse robo existe so pra isso nao acontecer

## oq ele faz

todo dia o github actions roda o `scripts/keep-alive.mjs`
ele faz so um select de 1 linha no posts:

```
GET https://prffblgjpmyhspazhhvr.supabase.co/rest/v1/posts?select=id&limit=1
```

so isso ja conta como atividade pro supabase entao os 7 dias nunca chegam

nao tem insert nenhum entao nao cria mensagem e nao aparece nada no site
nao fica lixo no banco tambem. nao precisou criar tabela nova nem nada

## oq precisa pra funcionar

so dar push pra main no github
e conferir na aba actions se o `Keep Supabase awake` ta ativado

pra testar na hora: actions > keep supabase awake > run workflow
se ficar verde e pq funcionou

nao precisa cadastrar secret nenhum, ele usa aquela chave publishable
que ja ta no script.js mesmo. se um dia eu trocar de projeto no supabase
e so trocar o padrao la no script, ou cadastrar SUPABASE_URL e
SUPABASE_ANON_KEY nos secrets do github que ele usa esses no lugar

## rodar na minha maquina

precisa de node 18+

```
node scripts/keep-alive.mjs
```

## se o github parar de rodar sozinho

repo publico sem atividade por 60 dias pode ter o agendamento desligado
se acontecer e so reativar na aba actions ou dar qualquer push de novo

plano b: cron-job.org ou uptimerobot batendo todo dia nessa url aqui,
com o header `apikey:` com aquela mesma chave do script.js

```
GET https://prffblgjpmyhspazhhvr.supabase.co/rest/v1/posts?select=id&limit=1
```

## testar na mao com curl

```
curl "https://prffblgjpmyhspazhhvr.supabase.co/rest/v1/posts?select=id&limit=1" \
  -H "apikey: sb_publishable_2dPZBezbL79SlLaDJIkKtA_HNI6AIIW" \
  -H "Authorization: Bearer sb_publishable_2dPZBezbL79SlLaDJIkKtA_HNI6AIIW"
```
