#!/usr/bin/env node
/**
 * Robo keep-alive do Supabase (NaveChan).
 *
 * O que ele faz:
 *   Envia um GET para a API REST do Supabase pedindo apenas 1 id da
 *   tabela `posts` (limit=1). Por baixo dos panos isso dispara um
 *   SELECT no Postgres, o que conta como atividade para o Supabase
 *   e impede que o projeto free seja pausado apos 7 dias inativo.
 *
 * O que ele NAO faz:
 *   - Nenhum INSERT/UPDATE/DELETE: nao cria post, nao cria mensagem,
 *     nada aparece no site e nada de lixo fica no banco.
 *
 * Como rodar manualmente:
 *   node scripts/keep-alive.mjs
 *
 * Variaveis de ambiente (opcionais, ja tem padrao = chaves publicas
 * que ja estao no script.js do site):
 *   SUPABASE_URL              ex.: https://xxxx.supabase.co
 *   SUPABASE_ANON_KEY         (ou SUPABASE_PUBLISHABLE_KEY)
 */

const SUPABASE_URL = (process.env.SUPABASE_URL || "https://prffblgjpmyhspazhhvr.supabase.co").replace(/\/+$/, "");
const SUPABASE_KEY =
  process.env.SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_2dPZBezbL79SlLaDJIkKtA_HNI6AIIW";

const TIMEOUT_MS = 30_000;
const MAX_TENTATIVAS = 3;

function dormir(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function ping() {
  const url = `${SUPABASE_URL}/rest/v1/posts?select=id&limit=1`;
  const controlador = new AbortController();
  const timer = setTimeout(() => controlador.abort(), TIMEOUT_MS);

  try {
    const resposta = await fetch(url, {
      method: "GET",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        Accept: "application/json",
      },
      signal: controlador.signal,
    });

    const corpo = await resposta.text();

    if (!resposta.ok) {
      throw new Error(`HTTP ${resposta.status}: ${corpo.slice(0, 200)}`);
    }

    return corpo;
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  console.log(`[${new Date().toISOString()}] Ping no Supabase (SELECT limit=1, sem inserir nada)...`);

  let ultimoErro = null;

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
    try {
      await ping();
      console.log(`[${new Date().toISOString()}] OK - Supabase respondeu, projeto continua ativo.`);
      return;
    } catch (erro) {
      ultimoErro = erro;
      console.error(`Tentativa ${tentativa}/${MAX_TENTATIVAS} falhou: ${erro.message}`);
      if (tentativa < MAX_TENTATIVAS) {
        await dormir(tentativa * 5_000);
      }
    }
  }

  console.error(`Falha apos ${MAX_TENTATIVAS} tentativas: ${ultimoErro?.message ?? "erro desconhecido"}`);
  process.exit(1);
}

await main();
