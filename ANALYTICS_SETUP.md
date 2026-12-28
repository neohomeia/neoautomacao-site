# GA4 e GTM — NeoHome

## O que o site prepara

- As 18 páginas HTML carregam `/assets/tracking.js` uma vez. O script só baixa o contêiner `GTM-NW8PWQ5Z` após a escolha **Aceitar análise**. A escolha pode ser alterada no rodapé. Ao revogar, a página recarrega sem GTM.
- O estado inicial de consentimento nega `analytics_storage`, `ad_storage`, `ad_user_data` e `ad_personalization`. Somente `analytics_storage` é concedido após o aceite.
- O site envia ao `dataLayer` o evento `neo_contact_click`, com `contact_method` igual a `whatsapp` ou `phone`. Não inclui números, mensagens, URLs de contato ou campos preenchidos.
- A página HomeIA contém um formulário de simulação, sem envio real. Por isso, nenhum `form_submit` ou lead é registrado no GA4. A medição própria e preexistente de HomeIA em `/api/metrics` permanece como estava.
- Não existe carregamento direto de `gtag.js`, nem chamada `gtag('config', ...)` para `G-SYTNTH3ZLB`. O GA4 deve ser configurado somente dentro do GTM.

## Configuração pendente no Google Tag Manager

O contêiner informado é `GTM-NW8PWQ5Z`. Antes de criar tags, conferir se ele já contém uma tag Google ou GA4 para `G-SYTNTH3ZLB`; manter apenas **uma** tag de configuração para evitar dois `page_view` por página.

1. Em **Tags**, criar uma **Tag do Google** com ID `G-SYTNTH3ZLB` e acionador **Inicialização — Todas as páginas**. Se ela já existir, revisar e reutilizar a existente.
2. Em **Variáveis**, criar uma **Variável da camada de dados** chamada `DLV - contact_method`, nome da variável da camada `contact_method`, versão 2.
3. Em **Acionadores**, criar um acionador **Evento personalizado** com nome exato `neo_contact_click`.
4. Em **Tags**, criar uma **Google Analytics: evento do GA4** com ID de medição `G-SYTNTH3ZLB`, nome do evento `contact_click`, parâmetro `contact_method` = `{{DLV - contact_method}}`, usando somente o acionador `neo_contact_click`.
5. Não criar também um acionador de clique em links WhatsApp/telefone para a mesma tag. O evento do `dataLayer` já representa esses cliques.
6. Em **Prévia**, verificar a página inicial, uma página de cidade e `/homeia/`: antes do aceite não deve haver tag GA4; depois do aceite, deve haver um `page_view` por carregamento e um `contact_click` por clique. Verificar `whatsapp` e `phone`. Não publicar o contêiner até a autorização do proprietário.

## Verificado no GA4

- A propriedade Neo Home automação residencial tem um fluxo da Web para `https://neoautomacao.com.br` com ID de medição `G-SYTNTH3ZLB`.
- O fluxo informa que não recebeu dados nas últimas 48 horas; a lista de eventos recentes está vazia.
- Foi criada a dimensão personalizada **Método de contato**, de escopo **Evento**, com parâmetro `contact_method`.

## Configuração pendente no GA4

1. Após publicar site e contêiner com autorização, conferir **Tempo real** e **DebugView**: um `page_view` e um `contact_click` por ação, com `contact_method` correto.
2. Se cliques de contato forem a meta comercial, marcar `contact_click` como **evento principal**. Ele representa intenção de contato, não uma venda ou atendimento concluído. No Google Ads, importar esse evento apenas uma vez e não marcar o evento automático `click` como a mesma conversão.
3. Se um formulário real for adicionado no futuro, registrar um evento próprio somente após confirmação de envio bem-sucedido. Não usar a simulação do HomeIA como lead.

## Validação local

Executar `node --test tests/tracking.test.js`. Os testes cobrem bloqueio do GTM antes do aceite, recusa, concessão única, cliques sem dados pessoais e revogação. `git diff --check` confirma que o patch não tem erros de formatação.

Referências: [instalação do GTM](https://support.google.com/tagmanager/answer/14847097), [tag Google no GTM](https://support.google.com/tagmanager/answer/14842872), [eventos GA4 no GTM](https://support.google.com/tagmanager/answer/13034206), [consentimento](https://support.google.com/tagmanager/answer/14009635).
