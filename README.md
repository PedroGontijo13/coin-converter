# Coin Converter

Conversor de moedas feito com **Next.js** e **TypeScript**. Digite um valor em qualquer um dos dois campos e a conversão acontece na hora, com a cotação do dia, o gráfico dos últimos 30 dias e uma tabela de valores de referência.

🔗 **Demo:** https://coin-converter-omega.vercel.app

## Funcionalidades
- Conversão instantânea nos dois sentidos entre mais de 160 moedas (padrão USD → BRL)
- Gráfico dos últimos 30 dias com mínima, máxima e variação do período
- Tabela de valores de referência e atalhos para os pares mais usados
- Link compartilhável: `?de=EUR&para=BRL&valor=250` abre a conversão pronta
- Cotações buscadas no servidor, com cache de 1 hora: a chave da API não vai para o navegador
- Eventos de conversão rastreados no Google Analytics (gtag)

## Stack
Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS

Dados: [ExchangeRate-API](https://www.exchangerate-api.com/) para as cotações e [Frankfurter](https://frankfurter.dev/) (Banco Central Europeu) para o histórico.

## Como rodar
```bash
npm install
npm run dev
```

Funciona sem configuração, usando o endpoint aberto da ExchangeRate-API. Variáveis opcionais em `.env.local`:

| Variável | Para que serve |
| --- | --- |
| `EXCHANGE_RATE_API_KEY` | Usa o seu plano da ExchangeRate-API em vez do endpoint aberto |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | ID do Google Analytics |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` e `NEXT_PUBLIC_ADSENSE_SLOT_CONTENT` | Mostram um bloco de anúncio abaixo do conversor |
