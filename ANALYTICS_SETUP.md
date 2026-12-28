# GA4 e GTM — NeoHome

## O que o site prepara

- As 18 páginas HTML carregam `/assets/tracking.js` uma vez. O script só carrega `GTM-WHJQM7JM` após a escolha **Aceitar análise**. A escolha pode ser alterada no rodapé; ao revogar, a página recarrega sem GTM.
- O estado inicial nega `analytics_storage`, `ad_storage`, `ad_user_data` e `ad_personalization`. Só `analytics_storage` é concedido após o aceite.
- O site envia `neo_contact_click` com `contact_method` igual a `whatsapp` ou `phone`. O evento não inclui números, mensagens, URLs de contato ou campos preenchidos.
- HomeIA contém um formulário de simulação, sem envio real; não registra `form_submit` ou lead. A medição própria preexistente de HomeIA em `/api/metrics` permanece separada.
- Não há carregamento direto de `gtag.js` nem `gtag('config', ...)` no site. A configuração GA4 fica no GTM.

## Configuração publicada no GTM

- O contêiner web `GTM-WHJQM7JM` pertence à conta Neo Home Automação Residencial. A versão 2 está ativa.
- A versão contém uma tag Google para `G-SYTNTH3ZLB` no acionador `Initialization - All Pages`, a variável `DLV - contact_method`, o acionador personalizado `neo_contact_click` e a tag de evento GA4 `contact_click` com parâmetro `contact_method`.
- A detecção automática de dados fornecidos pelo usuário está desativada. Também estão desativados os eventos automáticos de rolagem, clique externo, formulário, vídeo e download. O `page_view` vem da tag Google; alterações de histórico permanecem habilitadas.
- Não há acionador adicional de clique de link para WhatsApp/telefone, evitando duplicação.
- Não foi adicionada vinculação de acesso somente leitura entre os usuários do Analytics e o contêiner GTM.

## Verificado no GA4 e no Tag Assistant

- A propriedade Neo Home automação residencial tem um fluxo Web para `https://neoautomacao.com.br`, ID de medição `G-SYTNTH3ZLB`.
- Foi criada a dimensão personalizada de evento **Método de contato**, com parâmetro `contact_method`.
- Na prévia do Tag Assistant, a tag Google disparou e um clique de WhatsApp disparou `contact_click` com `contact_method=whatsapp`.
- Em produção, GTM ficou ausente antes do consentimento e carregou `GTM-WHJQM7JM` após o aceite.

## Próximas verificações

1. Conferir **Tempo real** e **DebugView** no GA4 após a chegada de eventos de produção: um `page_view` por carregamento e um `contact_click` por contato.
2. Se os cliques forem uma meta comercial, marcar `contact_click` como **evento principal** e importar ao Google Ads uma única vez. Ele representa intenção de contato, não venda concluída.
3. Se um formulário real for adicionado, registrar evento de lead somente após confirmação de envio bem-sucedido; não usar a simulação HomeIA.

## Validação local

Executar `node --test tests/tracking.test.js`; os testes cobrem consentimento, recusa, concessão única, cliques sem dados pessoais, revogação e a presença do tracker nas 18 páginas. `node --check assets/tracking.js` e `git diff --check` passaram.

Referências: [instalação do GTM](https://support.google.com/tagmanager/answer/14847097), [tag Google no GTM](https://support.google.com/tagmanager/answer/14842872), [eventos GA4 no GTM](https://support.google.com/tagmanager/answer/13034206), [consentimento](https://support.google.com/tagmanager/answer/14009635).
