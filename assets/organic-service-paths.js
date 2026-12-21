function mountOrganicServicePaths() {
  if (document.querySelector('.organic-service-paths')) return true;

  const process = document.querySelector('.process-section');
  if (!process) return false;

  const section = document.createElement('section');
  section.className = 'organic-service-paths';
  section.id = 'servicos';
  section.setAttribute('aria-labelledby', 'organic-service-paths-title');
  section.innerHTML = `
    <div class="organic-service-paths-inner">
      <p class="organic-service-paths-kicker">AUTOMAÇÃO RESIDENCIAL EM SANTA CATARINA</p>
      <h2 id="organic-service-paths-title">Automação para morar melhor, com segurança integrada ao projeto.</h2>
      <p class="organic-service-paths-lead">Planejamos e instalamos iluminação, cenas, persianas e controle por aplicativo para casas, apartamentos e imóveis de temporada. Quando o projeto pede, também cuidamos de fechaduras inteligentes, câmeras, vídeo porteiro e controle de acesso.</p>
      <h3>Conheça o atendimento na sua cidade</h3>
      <div class="organic-city-links">
        <a href="/automacao-residencial-florianopolis">Florianópolis</a>
        <a href="/automacao-residencial-sao-jose">São José</a>
        <a href="/automacao-residencial-palhoca">Palhoça</a>
        <a href="/automacao-residencial-biguacu">Biguaçu</a>
        <a href="/automacao-residencial-balneario-camboriu">Balneário Camboriú</a>
        <a href="/automacao-residencial-itapema">Itapema</a>
        <a href="/automacao-residencial-porto-belo">Porto Belo</a>
      </div>
      <a class="organic-security-link" href="/seguranca-eletronica/">Veja também os serviços de segurança eletrônica →</a>
    </div>`;
  process.before(section);
  return true;
}

if (!mountOrganicServicePaths()) {
  const observer = new MutationObserver(() => {
    if (mountOrganicServicePaths()) observer.disconnect();
  });
  observer.observe(document.getElementById('root'), { childList: true, subtree: true });
}
