# Avelitrix — Diário de Bordo v3

Protótipo em HTML, CSS e JS puro para registro rápido de treino ou jogo por atleta juvenil.

## Como usar

1. Abra `index.html` no navegador.
2. Escolha se o registro é de **Treino** ou **Jogo**.
3. Escolha um módulo:
   - **Rota do Ponto**
   - **07 Protocolos do Cometa Azul**
4. Preencha e salve.

Os dados ficam salvos no navegador por `localStorage`. Há botão para exportar os registros do dia em JSON.

## Atualizações da v3

- Tela da Rota do Ponto mais visual.
- Modo guiado por etapas, com opção de desligar.
- Trilha de progresso da rota.
- Miniquadras visuais para bola recebida e jogada.
- Cards com ícones para intenção, resposta do adversário e leitura.
- Resumo automático da rota em tempo real.
- Paleta verde exclusiva para o módulo Rota do Ponto.
- Paleta azul/cósmica mantida para o módulo 07 Protocolos do Cometa Azul.
- Protocolos atualizados: RECOMEÇA, 4-6-PONTO, DECONA, DOEU-VALEU, SUSTENTA, ASSUMA O COMANDO, CONFIA.

## Imagens dos protocolos

Coloque as imagens em:

`assets/protocolos/`

Com estes nomes:

- `protocolo-01-recomeca.png`
- `protocolo-02-4-6-ponto.png`
- `protocolo-03-decona.png`
- `protocolo-04-doeu-valeu.png`
- `protocolo-05-sustenta.png`
- `protocolo-06-assuma-o-comando.png`
- `protocolo-07-confia.png`

Se a imagem ainda não existir, aparece um espaço reservado.

## Preparação para Supabase

A integração futura pode ser feita no arquivo `js/app.js`, dentro do objeto `AvelitrixStore`. Hoje ele salva localmente. Depois, a função `save(record)` poderá trocar o `localStorage` por uma chamada como:

```js
return supabase.from('avelitrix_registros').insert(record);
```

Sugestão de tabela futura:

- `id`
- `atleta_id`
- `data`
- `tipo` (`treino` ou `jogo`)
- `modulo`
- `titulo`
- `payload` em JSONB
- `criado_em`

## site
https://avelitrix.github.io/Diario/