# Coin Converter

Conversor de moedas em tempo real feito com **Next.js** e **TypeScript**. Escolha a moeda de origem, a de destino e o valor, e a conversão é calculada com as cotações atuais da [ExchangeRate-API](https://www.exchangerate-api.com/).

🔗 **Demo:** https://coin-converter-omega.vercel.app

## Funcionalidades
- Conversão entre moedas com cotação atualizada (padrão USD → BRL)
- Tratamento de carregamento e de erro na busca das cotações
- Eventos de conversão rastreados no Google Analytics (gtag)

## Stack
Next.js (App Router) · React · TypeScript · Tailwind CSS · Axios · Heroicons

## Como rodar
```bash
npm install
# .env.local
NEXT_PUBLIC_EXCHANGE_RATE_API_KEY=sua_chave
npm run dev
```
