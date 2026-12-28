# GA4 e GTM — NeoHome

## O que o site prepara

- As 18 páginas HTML carregam `/assets/tracking.js` uma vez. O script só baixa o contêiner `GTM-WHJQM7JM` após a escolha **Aceitar análise**. A escolha pode ser alterada no rodapé. Ao revogar, a página recarrega sem GTM.
- O estado inicial de consentimento nega `analytics_storage`, `ad_storage`, `ad_user_data` e `ad_personalization`. Somente `analytics_storage` é concedido após o aceite.
- O site envia ao `dataLayer` o evento `neo_contact_click`, com `contact_method` igual a `whatsapp` ou `phone`. Não inclui números, mensagens, URLs de contato ou campos preenchidos.
- A página HomeIA contém um formulário de simulação, sem envio real. Por isso, nenhum `form_submit` ou lead é registrado no GA4. A medição própria e preexistente de HomeIA em `/api/metrics` permanece como estava.
- Não existe carregamento direto de `gtag.js`, nem chamada `gtag('config', ...)` para `G-SYTNTH3ZLB`. O GA4 deve ser configurado somente dentro do GTM.

## Configuração salva no rascunho do Google Tag Manager

O novo contêiner `GTM-WHJQM7JM` foi criado na conta Neo Home Automação Residencial. O workspace tem uma única tag Google para `G-SYTNTH3ZLB`, uma variável `DLV - contact_method`, um acionador de evento personalizado `neo_contact_click` e uma tag GA4 `contact_click` com parâmetro `contact_method`. As configurações estão salvas no workspace, mas ainda não foram enviadas/publicadas.

- A detecção automática de dados fornecidos pelo usuário está desativada. Também foram desativados os eventos automáticos de rolagem, clique externo, formulário, vídeo e download; o evento de saída poderia incluir URL de contato e o formulário HomeIA é apenas uma simulação. O `page_view` fica na tag Google e a alteração do histórico continua habilitada.
- Não criar acionadores adicionais de clique em links WhatsApp/telefone para a tag `contact_click`. O evento do `dataLayer` já representa esses cliques e carrega somente `whatsapp` ou `phone`.
- Fazer a prévia do rascunho do GTM na URL de preview da branch e conferir: antes do aceite não deve haver tag GA4; após aceite, deve haver um `page_view` por carregamento e um `contact_click` por clique, com método correto. Não publicar o contêiner até autorização do proprietário.

## Verificado no GA4

- A propriedade Neo Home automação residencial tem um fluxo da Web para `https://neoautomacao.com.br` com ID de medição `G-SYTNTH3ZLB`.
- O fluxo informa que não recebeu dados nas últimas 48 horas; a lista de eventos recentes está vazia.
- Foi criada a dimensão personalizada **Método de contato**, de escopo **Evento**, com parâmetro `contact_method`.

## Próximas verificações no GA4

1. Após publicar site e contêiner com autorização, conferir **Tempo real** e **DebugView**: um `page_view` e um `contact_click` por ação, com `contact_method` correto.
2. Se cliques de contato forem a meta comercial, marcar `contact_click` como **evento principal**. Ele representa intenção de contato, não uma venda ou atendimento concluído. No Google Ads, importar esse evento apenas uma vez e não marcar o evento automático `click` como a mesma conversão.
3. Se um formulário real for adicionado no futuro, registrar um evento próprio somente após confirmação de envio bem-sucedido. Não usar a simulação do HomeIA como lead.

## Validação local

Executar `node --test tests/tracking.test.js`. Os testes cobrem bloqueio do GTM antes do aceite, recusa, concessão única, cliques sem dados pessoais e revogação. `git diff --check` confirma que o patch não tem erros de formatação.

Referências: [instalação do GTM](https://support.google.com/tagmanager/answer/14847097), [tag Google no GTM](https://support.google.com/tagmanager/answer/14842872), [eventos GA4 no GTM](https://support.google.com/tagmanager/answer/13034206), [consentimento](https://support.google.com/tagmanager/answer/14009635).
