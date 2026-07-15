# Avelitrix — Diário de Bordo v3.9 HTML + avatares

Ajustes desta versão:

- exportação HTML do relatório do período, ao lado da exportação PDF;
- service worker seguro mantido e versionado para a nova publicação;
- novos avatares visuais para Frio, Passivo e Tenso;
- legenda do módulo ajustada para `Caminho do Ponto`;
- mantidas as auditorias da Curva U e a divisão dos protocolos mentais em duas partes;

Ajustes herdados da versão anterior:

- service worker seguro, sem rejeição de `FetchEvent`;
- limpeza de caches antigos `avelitrix-diario-v*`;
- não intercepta navegação HTML nem URLs com `?v=...`;
- barra interna própria com `Início` e `Recarregar`;
- cabeçalho do Diário mais enxuto;
- card de novo registro simplificado;
- seleção de data por date-picker nativo, com exibição em DD/MM/AAAA;
- legenda da Rota do Ponto alterada para `Caminho do Ponto`.

Mantém a chave de dados:

```text
avelitrix_registros_v4
```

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

---

## V2 — Métricas mensais, PDF e compatibilidade de memória

Esta versão deve ser publicada na pasta `V2` do repositório, mas mantém compatibilidade com os dados já salvos no navegador.

A chave de `localStorage` foi preservada:

```text
avelitrix_registros_v4
```

Não altere essa chave se quiser manter visíveis os registros já feitos no navegador.

### Novidades

- Painel de métricas do período na tela inicial.
- Período padrão: primeiro dia do mês atual até hoje.
- Campos para personalizar data inicial e final, com recálculo dinâmico.
- Polígono da Evolução com: Leitura, Intenção, Execução, Ajuste, Controle emocional e Continuidade.
- Exportação JSON do período, sem perda dos registros detalhados.
- Exportação PDF via CDN: `html2canvas` + `jsPDF`.
- Backup completo dos registros locais.
- Botão interno de voltar removido visualmente; navegação passa a usar o botão voltar do navegador.
- Módulo `07 Protocolos do Cometa Azul` renomeado visualmente para `Vantagem Emocional`.
- Nova pergunta no módulo Vantagem Emocional: custo em games para recuperar controle mental.
- Novo módulo: `O que fiz bem hoje`.

### Observação sobre CDN

A exportação PDF usa bibliotecas online. Para funcionar, o aparelho precisa ter acesso à internet no momento de gerar o PDF. Caso as bibliotecas não carreguem, o app usa `window.print()` como alternativa para salvar/imprimir PDF pelo navegador.


## Ajustes V3

- Botões de exportação do período movidos para o final da tela.
- Removida a função "Imprimir / salvar PDF".
- Exportação PDF via html2canvas/jsPDF com relatório em fundo branco.
- Removido o card "Total de registros" das métricas gerais.
- Incluído gráfico de barras Treino x Jogo por dia.
- Polígono da evolução compara últimos 15 dias com a quinzena anterior.
- Incluídos ícones de informação nas legendas do polígono, títulos dos cards e métricas internas.
- Mantida compatibilidade com a chave de localStorage atual.


## Ajustes v4

- Área de gráficos do período ajustada para 50% / 50% em desktop e tablet.
- Gráfico de barras com rolagem horizontal quando houver muitos dias no período.
- Exportação PDF agora monta um relatório com fundo branco, título e período avaliado.
- Exportação PDF usa uma cópia completa do relatório para evitar cortes de cards e gráficos.


## PWA Android/Chrome

Esta versão está preparada para instalação como PWA pelo Chrome/Android via GitHub Pages.

Para publicar:
1. envie todos os arquivos desta pasta para a pasta desejada do GitHub Pages;
2. abra o `index.html` pelo endereço HTTPS do GitHub Pages;
3. no Chrome/Android, use **Instalar app** ou **Adicionar à tela inicial**.

Nome exibido na área de trabalho: **Avelitrix**.

Arquivos PWA incluídos:
- `manifest.webmanifest`
- `service-worker.js`
- `assets/icons/icon-192.png`
- `assets/icons/icon-512.png`

## Academia Orbital

A tela inicial agora inclui a área **“O que você quer ser nas próximas 24hrs?”**, exibindo como o atleta esteve nas últimas 24 horas com base na Curva U invertida, pela Lei de Yerkes-Dodson.

A leitura usa o índice:

`x = 5 + A + E + P + R + C - M`

e classifica o avatar em:
- Sem dados
- Neutro
- Calmo
- Focado
- Confiante
- Instável
- Descontrole


## v6.1 — correção de carregamento no celular

- Removidos scripts CDN bloqueantes da abertura inicial.
- Bibliotecas de PDF agora carregam somente quando o usuário toca em Exportar PDF.
- Service worker atualizado para rede-primeiro nos arquivos principais, evitando cache antigo preso.
- Mantida compatibilidade com localStorage `avelitrix_registros_v4`.


## V6.2 - correção de data no Android

Os campos de data do Diário e das Métricas usam agora um seletor seguro por prompt no formato `AAAA-MM-DD`. Isso evita travamento do seletor nativo de data em alguns celulares Android quando o Diário é aberto dentro do index/Avelitrix.

## Modo debug no celular

Para abrir o Diário com painel de diagnóstico interno, use:

```text
https://avelitrix.github.io/Diario/?debug=1#home
```

O painel mostra a sequência de inicialização, erros JavaScript, localStorage, status do service worker, imagens carregadas/falhas e dados básicos da tela.


## Depuração no Android

Abra com:

```text
https://avelitrix.github.io/Diario/?debug=1#home
```

Se a tela ficar branca ou lenta por cache antigo/service worker, abra uma vez com:

```text
https://avelitrix.github.io/Diario/?resetSW=1&debug=1#home
```

Depois feche o Chrome e reabra com `?v=6-5#home`.
