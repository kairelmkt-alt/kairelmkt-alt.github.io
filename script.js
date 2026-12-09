// Preços de exemplo em reais. Edite estes valores para atualizar as estimativas.
const PRECOS = {
  instagram: { 8: 780, 12: 1080, 20: 1650 },
  video: { 2: 420, 4: 760, 8: 1380 },
  arteAvulsa: 95,
  gestaoAnuncios: 390
};

// Percentual aplicado quando três ou mais categorias de serviço são escolhidas.
const DESCONTO_PACOTE = 0.12;
const MAX_ARTES = 100;
const MOSTRAR_WHATSAPP = true;
const NUMERO_WHATSAPP = "5563992835979";

// Navegação móvel e animações de entrada do restante da página.
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menu");
  navLinks.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Abrir menu" : "Fechar menu");
  navLinks.classList.toggle("is-open", !isExpanded);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

document.querySelector("#current-year").textContent = new Date().getFullYear();

const wizard = document.querySelector("#budget-wizard");
const wizardSteps = [...wizard.querySelectorAll(".wizard-step")];
const wizardControls = document.querySelector("#wizard-controls");
const wizardBack = document.querySelector("#wizard-back");
const wizardNext = document.querySelector("#wizard-next");
const wizardError = document.querySelector("#wizard-error");
const progressTrack = wizard.querySelector(".wizard-progress-track");
const progressFill = wizard.querySelector(".wizard-progress-fill");
const progressLabel = document.querySelector("#wizard-step-label");
const progressTitle = document.querySelector("#wizard-step-title");
const serviceInputs = [...wizard.querySelectorAll('input[name="service"]')];
const moneyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const TITULOS_ETAPA = ["Seu negócio", "Seu objetivo", "Seus serviços", "Resumo"];
const NOMES_NEGOCIO = {
  restaurante: "Restaurante",
  loja: "Loja de roupas",
  salao: "Salão / barbearia",
  servicos: "Serviços",
  outro: "Outro tipo de negócio"
};
const NOMES_OBJETIVO = {
  seguidores: "Ganhar seguidores",
  vender: "Vender mais",
  promocao: "Divulgar promoção",
  marca: "Fortalecer a marca"
};

const IDEIAS_POR_NEGOCIO = {
  restaurante: {
    vender: ["Vídeos curtos dos pratos e promoção do dia nos Stories", "Mostre os campeões de pedidos e facilite o acesso ao cardápio"],
    seguidores: ["Bastidores da cozinha e enquetes sobre o prato favorito", "Convide clientes a marcar o restaurante nas próprias fotos"],
    promocao: ["Contagem regressiva para a oferta do dia nos Stories", "Apresente a promoção em um Reel simples e apetitoso"],
    marca: ["Conte a história por trás das receitas e dos ingredientes", "Mostre a equipe e o cuidado em cada etapa do preparo"]
  },
  loja: {
    vender: ["Monte combinações de looks em vídeos curtos", "Mostre novidades com preço e chamada clara para comprar"],
    seguidores: ["Faça enquetes de looks e bastidores das novidades", "Convide clientes a compartilhar como usam as peças"],
    promocao: ["Apresente as peças da promoção em uma sequência de Stories", "Crie um Reel com sugestões de looks para a oferta"],
    marca: ["Mostre como escolher e combinar peças para cada ocasião", "Conte a história da loja e apresente quem faz parte dela"]
  },
  salao: {
    vender: ["Mostre resultados e facilite o agendamento pelo perfil", "Crie vídeos curtos explicando os serviços mais procurados"],
    seguidores: ["Antes e depois em Reels, sempre com autorização do cliente", "Mostre bastidores e dicas rápidas de cuidado pessoal"],
    promocao: ["Divulgue horários disponíveis e combos nos Stories", "Use uma contagem regressiva para apresentar a oferta"],
    marca: ["Apresente a equipe e o cuidado em cada atendimento", "Compartilhe dicas que mostrem a experiência do seu espaço"]
  },
  servicos: {
    vender: ["Explique seu serviço com exemplos e uma chamada para contato", "Mostre um caso real e o resultado alcançado para o cliente"],
    seguidores: ["Responda dúvidas frequentes em vídeos curtos", "Compartilhe dicas úteis que as pessoas queiram salvar"],
    promocao: ["Apresente a condição especial com prazo e instruções claras", "Explique a oferta em Stories com uma sequência de perguntas"],
    marca: ["Mostre como funciona seu atendimento do início ao fim", "Conte por que você começou e o que diferencia seu trabalho"]
  },
  outro: {
    vender: ["Mostre seu produto ou serviço em uso e explique como comprar", "Destaque benefícios em vídeos curtos e fáceis de entender"],
    seguidores: ["Faça perguntas nos Stories e mostre bastidores", "Publique dicas úteis para o público que você quer atrair"],
    promocao: ["Apresente a oferta com uma chamada simples e prazo claro", "Use Stories para mostrar os detalhes da promoção"],
    marca: ["Compartilhe a história e os valores por trás do negócio", "Apresente pessoas, processos e detalhes que tornam sua marca única"]
  }
};

let etapaAtual = 0;

function formatarReais(valor) {
  return moneyFormatter.format(valor);
}

function lerValorMonetario(valor) {
  const normalizado = valor.trim().replace(/[^\d,.]/g, "");
  if (!normalizado) return Number.NaN;

  // "1.500" (sem vírgula, grupos de 3 dígitos) é mil e quinhentos, não 1,5.
  const milharesComPonto = /^\d{1,3}(\.\d{3})+$/.test(normalizado);
  const numero = normalizado.includes(",") || milharesComPonto
    ? normalizado.replace(/\./g, "").replace(",", ".")
    : normalizado;
  return Number(numero);
}

function obterServicosEscolhidos() {
  return serviceInputs.filter((input) => input.checked).map((input) => input.value);
}

function arredondarReais(valor) {
  return Math.round(valor * 100) / 100;
}

function calcularTotal() {
  const selecionados = obterServicosEscolhidos();
  const itens = [];
  let subtotalMensal = 0;
  let subtotalAvulso = 0;
  let verbaAnuncios = 0;

  if (selecionados.includes("instagram")) {
    const quantidade = Number(document.querySelector("#instagram-quantity").value);
    const valor = PRECOS.instagram[quantidade];
    if (valor !== undefined) {
      subtotalMensal += valor;
      itens.push({ nome: "Gestão de Instagram", detalhe: `${quantidade} posts por mês`, valor });
    }
  }

  if (selecionados.includes("video")) {
    const quantidade = Number(document.querySelector("#video-quantity").value);
    const valor = PRECOS.video[quantidade];
    if (valor !== undefined) {
      subtotalMensal += valor;
      itens.push({ nome: "Edição de vídeo", detalhe: `${quantidade} vídeos por mês`, valor });
    }
  }

  if (selecionados.includes("artes")) {
    const quantidade = Number(document.querySelector("#art-quantity").value);
    if (Number.isInteger(quantidade) && quantidade > 0 && quantidade <= MAX_ARTES) {
      const valor = PRECOS.arteAvulsa * quantidade;
      subtotalAvulso += valor;
      itens.push({ nome: "Criação de artes avulsas", detalhe: `${quantidade} ${quantidade === 1 ? "arte" : "artes"}, pagamento único`, valor });
    }
  }

  if (selecionados.includes("anuncios")) {
    verbaAnuncios = lerValorMonetario(document.querySelector("#ad-budget").value);
    subtotalMensal += PRECOS.gestaoAnuncios;
    itens.push({ nome: "Gestão de anúncios patrocinados", detalhe: "Serviço mensal de gestão", valor: PRECOS.gestaoAnuncios });
  }

  const percentualDesconto = selecionados.length >= 3 ? DESCONTO_PACOTE : 0;
  const fator = 1 - percentualDesconto;
  const bruto = subtotalMensal + subtotalAvulso;
  const mensalidade = arredondarReais(subtotalMensal * fator);
  const avulso = arredondarReais(subtotalAvulso * fator);

  return {
    itens,
    subtotal: bruto,
    desconto: arredondarReais(bruto - mensalidade - avulso),
    percentualDesconto,
    mensalidade,
    avulso,
    contratoTresMeses: arredondarReais(mensalidade * 3 + avulso),
    verbaAnuncios
  };
}

function gerarSugestoes(tipoNegocio, objetivo, quantidadeServicos, servicos) {
  const ideias = [...(IDEIAS_POR_NEGOCIO[tipoNegocio]?.[objetivo] || IDEIAS_POR_NEGOCIO.outro.marca)];

  if (quantidadeServicos < 3) {
    const complemento = !servicos.includes("anuncios")
      ? {
          titulo: "Considere gestão de anúncios",
          descricao: "Que tal adicionar anúncios para alcançar mais gente da sua região?"
        }
      : !servicos.includes("video")
        ? {
            titulo: "Dê movimento ao seu conteúdo",
            descricao: "A edição de vídeos pode ajudar a apresentar sua marca de um jeito mais dinâmico."
          }
        : {
            titulo: "Amplie sua presença visual",
            descricao: "Artes avulsas ajudam a manter ofertas e novidades em destaque."
          };
    ideias.push(complemento.descricao);
  }

  return ideias.slice(0, 3).map((ideia, indice) => ({
    titulo: indice === 0 ? "Uma ideia para testar" : indice === 1 ? "Mais uma possibilidade" : "Um complemento para crescer",
    descricao: typeof ideia === "string" ? ideia : ideia.descricao
  }));
}

function adicionarLinhaServico(lista, item) {
  const linha = document.createElement("li");
  const descricao = document.createElement("span");
  const nome = document.createElement("span");
  const detalhe = document.createElement("small");
  const valor = document.createElement("strong");

  nome.textContent = item.nome;
  detalhe.textContent = item.detalhe;
  descricao.append(nome, detalhe);
  valor.textContent = formatarReais(item.valor);
  linha.append(descricao, valor);
  lista.append(linha);
}

function textoDoOrcamento(total, tipoNegocio, objetivo, servicos) {
  const nome = document.querySelector("#lead-name").value.trim();
  const cidade = document.querySelector("#lead-city").value.trim();

  return [
    "Olá! Montei uma estimativa no site da Kairel e quero confirmar os valores.",
    nome ? `Nome: ${nome}` : "",
    cidade ? `Cidade: ${cidade}` : "",
    `Negócio: ${NOMES_NEGOCIO[tipoNegocio]}`,
    `Objetivo: ${NOMES_OBJETIVO[objetivo]}`,
    ...total.itens.map((item) => `- ${item.nome} (${item.detalhe}): ${formatarReais(item.valor)}`),
    total.desconto > 0
      ? `Desconto de pacote: ${Math.round(total.percentualDesconto * 100)}% (${formatarReais(total.desconto)})`
      : "",
    total.mensalidade > 0 ? `Mensalidade dos serviços: ${formatarReais(total.mensalidade)}` : "",
    total.avulso > 0 ? `Artes, pagamento único: ${formatarReais(total.avulso)}` : "",
    total.mensalidade > 0
      ? `Estimativa para 3 meses (mensal × 3 + artes uma vez): ${formatarReais(total.contratoTresMeses)}`
      : `Total das artes: ${formatarReais(total.avulso)}`,
    servicos.includes("anuncios")
      ? `Verba de anúncios (paga à plataforma, fora do serviço): ${formatarReais(total.verbaAnuncios)}`
      : ""
  ].filter(Boolean).join("\n");
}

function atualizarLinkWhatsApp() {
  const negocio = document.querySelector('input[name="business"]:checked');
  const objetivo = document.querySelector('input[name="goal"]:checked');
  if (!negocio || !objetivo) return;

  const total = calcularTotal();
  const servicos = obterServicosEscolhidos();
  const texto = textoDoOrcamento(total, negocio.value, objetivo.value, servicos);
  document.querySelector("#whatsapp-quote-link").href =
    `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(texto)}`;
}

function renderizarResumo() {
  const total = calcularTotal();
  const tipoNegocio = document.querySelector('input[name="business"]:checked').value;
  const objetivo = document.querySelector('input[name="goal"]:checked').value;
  const servicos = obterServicosEscolhidos();
  const listaServicos = document.querySelector("#summary-services");
  const linhaDesconto = document.querySelector("#summary-discount");
  const linhaMensal = document.querySelector("#summary-monthly-line");
  const linhaAvulso = document.querySelector("#summary-onetime");
  const linhaContrato = document.querySelector("#summary-contract");
  const verbaLinha = document.querySelector("#summary-ad-budget");
  const soAvulso = total.mensalidade <= 0 && total.avulso > 0;

  listaServicos.replaceChildren();
  total.itens.forEach((item) => adicionarLinhaServico(listaServicos, item));

  linhaDesconto.hidden = total.desconto === 0;
  if (total.desconto > 0) {
    linhaDesconto.querySelector("strong").textContent =
      `${Math.round(total.percentualDesconto * 100)}% · −${formatarReais(total.desconto)}`;
  }

  document.querySelector("#summary-context").textContent =
    `${NOMES_NEGOCIO[tipoNegocio]} · objetivo: ${NOMES_OBJETIVO[objetivo]}`;
  linhaMensal.hidden = soAvulso;
  document.querySelector("#summary-monthly").textContent = formatarReais(total.mensalidade);
  linhaAvulso.hidden = total.avulso <= 0;
  linhaAvulso.classList.toggle("summary-total", soAvulso);
  linhaAvulso.querySelector("strong").textContent = formatarReais(total.avulso);
  linhaContrato.hidden = soAvulso;
  document.querySelector("#summary-contract-label").textContent = "Estimativa para 3 meses";
  document.querySelector("#summary-three-months").textContent = formatarReais(total.contratoTresMeses);
  verbaLinha.hidden = !servicos.includes("anuncios");

  if (!verbaLinha.hidden) {
    verbaLinha.replaceChildren();
    const valor = document.createElement("strong");
    const aviso = document.createElement("span");
    valor.textContent = `Verba mensal de anúncios: ${formatarReais(total.verbaAnuncios)}`;
    aviso.textContent =
      "Valor pago diretamente à plataforma de anúncios, não está incluso no valor do serviço.";
    verbaLinha.append(valor, aviso);
  }

  renderizarSugestoes(gerarSugestoes(tipoNegocio, objetivo, servicos.length, servicos));
  atualizarLinkWhatsApp();
}

function renderizarEstimativaAoVivo() {
  const total = calcularTotal();
  const servicos = obterServicosEscolhidos();
  const linhaAnuncios = document.querySelector("#live-ad-budget");
  const linhaAvulso = document.querySelector("#live-onetime");
  const soAvulso = total.mensalidade <= 0 && total.avulso > 0;
  const pendentes = servicos.some((servico) => {
    if (servico === "instagram") return !document.querySelector("#instagram-quantity").value;
    if (servico === "video") return !document.querySelector("#video-quantity").value;
    if (servico === "anuncios") return !Number.isFinite(total.verbaAnuncios) || total.verbaAnuncios <= 0;
    return false;
  });

  document.querySelector("#live-estimate-label").textContent = soAvulso
    ? "Total das artes, pagamento único"
    : "Estimativa mensal dos serviços";
  document.querySelector("#live-monthly").textContent = formatarReais(soAvulso ? total.avulso : total.mensalidade);
  document.querySelector("#live-estimate-note").textContent = servicos.length === 0
    ? "Selecione serviços para ver uma estimativa em tempo real."
    : `${total.itens.length} de ${servicos.length} serviços com valores calculados${pendentes ? " · complete as opções para atualizar" : ""}.`;
  linhaAvulso.hidden = soAvulso || total.avulso <= 0;
  linhaAvulso.textContent = `Artes, pagamento único: ${formatarReais(total.avulso)}`;
  linhaAnuncios.hidden = !servicos.includes("anuncios");
  linhaAnuncios.textContent = Number.isFinite(total.verbaAnuncios) && total.verbaAnuncios > 0
    ? `Verba de anúncios (à parte): ${formatarReais(total.verbaAnuncios)}`
    : "A verba de anúncios será informada separadamente.";
}

function renderizarSugestoes(sugestoes) {
  const lista = document.querySelector("#suggestions-list");
  lista.replaceChildren();

  sugestoes.forEach((sugestao) => {
    const card = document.createElement("article");
    const titulo = document.createElement("strong");
    const descricao = document.createElement("p");
    card.className = "suggestion-card glass";
    titulo.textContent = sugestao.titulo;
    descricao.textContent = sugestao.descricao;
    card.append(titulo, descricao);
    lista.append(card);
  });
}

function validarEtapa() {
  if (etapaAtual === 0 && !wizard.querySelector('input[name="business"]:checked')) {
    return { valido: false, mensagem: "Escolha o tipo do seu negócio para continuar." };
  }

  if (etapaAtual === 1 && !wizard.querySelector('input[name="goal"]:checked')) {
    return { valido: false, mensagem: "Escolha seu objetivo principal para continuar." };
  }

  if (etapaAtual === 2) {
    const servicos = obterServicosEscolhidos();
    if (servicos.length === 0) {
      return { valido: false, mensagem: "Selecione pelo menos um serviço para ver sua estimativa." };
    }

    if (servicos.includes("instagram") && !document.querySelector("#instagram-quantity").value) {
      return { valido: false, mensagem: "Escolha quantos posts de Instagram deseja por mês." };
    }
    if (servicos.includes("video") && !document.querySelector("#video-quantity").value) {
      return { valido: false, mensagem: "Escolha quantos vídeos deseja por mês." };
    }

    const quantidadeArtes = Number(document.querySelector("#art-quantity").value);
    if (servicos.includes("artes") && (!Number.isInteger(quantidadeArtes) || quantidadeArtes < 1 || quantidadeArtes > MAX_ARTES)) {
      return { valido: false, mensagem: `Informe uma quantidade de artes entre 1 e ${MAX_ARTES}. Para volumes maiores, fale com a gente no WhatsApp.` };
    }

    const verba = lerValorMonetario(document.querySelector("#ad-budget").value);
    if (servicos.includes("anuncios") && (!Number.isFinite(verba) || verba <= 0)) {
      return { valido: false, mensagem: "Informe uma verba mensal de anúncios maior que zero." };
    }
  }

  return { valido: true, mensagem: "" };
}

function atualizarEtapa(novaEtapa) {
  etapaAtual = novaEtapa;
  wizardSteps.forEach((step, indice) => {
    step.hidden = indice !== etapaAtual;
    step.classList.toggle("is-active", indice === etapaAtual);
  });
  wizardControls.hidden = etapaAtual === wizardSteps.length - 1;
  wizardBack.disabled = etapaAtual === 0;
  progressLabel.textContent = `ETAPA ${etapaAtual + 1} DE ${wizardSteps.length}`;
  progressTitle.textContent = TITULOS_ETAPA[etapaAtual];
  progressTrack.setAttribute("aria-valuenow", String(etapaAtual + 1));
  progressFill.style.width = `${((etapaAtual + 1) / wizardSteps.length) * 100}%`;
  wizardError.hidden = true;
  wizardError.textContent = "";

  // Em telas pequenas, volta ao topo do assistente para o usuário ver o início da nova etapa.
  if (wizard.getBoundingClientRect().top < 0) {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    wizard.scrollIntoView({ block: "start", behavior: reduzir ? "auto" : "smooth" });
  }

  const titulo = wizardSteps[etapaAtual].querySelector("h3");
  requestAnimationFrame(() => titulo.focus({ preventScroll: true }));
}

serviceInputs.forEach((input) => {
  input.addEventListener("change", () => {
    const option = input.closest(".service-option");
    const details = option.querySelector(".service-details");
    details.hidden = !input.checked;
    option.classList.toggle("is-selected", input.checked);
    wizardError.hidden = true;
    renderizarEstimativaAoVivo();
  });
});

wizard.querySelectorAll("#instagram-quantity, #video-quantity, #art-quantity, #ad-budget").forEach((input) => {
  input.addEventListener("input", renderizarEstimativaAoVivo);
  input.addEventListener("change", renderizarEstimativaAoVivo);
});

wizard.querySelectorAll('input[name="business"], input[name="goal"]').forEach((input) => {
  input.addEventListener("change", () => {
    wizardError.hidden = true;
  });
});

wizardNext.addEventListener("click", () => {
  const resultado = validarEtapa();
  if (!resultado.valido) {
    wizardError.textContent = resultado.mensagem;
    wizardError.hidden = false;
    return;
  }

  if (etapaAtual === 1) renderizarEstimativaAoVivo();
  if (etapaAtual === 2) renderizarResumo();
  atualizarEtapa(etapaAtual + 1);
});

wizardBack.addEventListener("click", () => {
  if (etapaAtual > 0) atualizarEtapa(etapaAtual - 1);
});

document.querySelector("#summary-back").addEventListener("click", () => {
  atualizarEtapa(2);
});

document.querySelector("#reset-budget").addEventListener("click", () => {
  wizard.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach((input) => {
    input.checked = false;
  });
  wizard.querySelectorAll(".service-option").forEach((option) => {
    option.classList.remove("is-selected");
    option.querySelector(".service-details").hidden = true;
  });
  document.querySelector("#instagram-quantity").value = "";
  document.querySelector("#video-quantity").value = "";
  document.querySelector("#art-quantity").value = "1";
  document.querySelector("#ad-budget").value = "";
  document.querySelector("#lead-name").value = "";
  document.querySelector("#lead-city").value = "";
  document.querySelector("#live-estimate-label").textContent = "Estimativa mensal dos serviços";
  document.querySelector("#live-monthly").textContent = formatarReais(0);
  document.querySelector("#live-onetime").hidden = true;
  document.querySelector("#live-estimate-note").textContent =
    "Selecione serviços para ver uma estimativa em tempo real.";
  document.querySelector("#live-ad-budget").hidden = true;
  atualizarEtapa(0);
});

const whatsappQuoteLink = document.querySelector("#whatsapp-quote-link");
const whatsappDisabledNote = document.querySelector("#whatsapp-disabled-note");
whatsappQuoteLink.hidden = !MOSTRAR_WHATSAPP;
whatsappDisabledNote.hidden = MOSTRAR_WHATSAPP;

document.querySelector("#lead-name").addEventListener("input", atualizarLinkWhatsApp);
document.querySelector("#lead-city").addEventListener("input", atualizarLinkWhatsApp);

document.addEventListener("click", (event) => {
  if (!event.target.closest(".nav-glass")) closeMenu();
});

const navAnchors = [...navLinks.querySelectorAll("a[href^='#']")];
const spyTargets = navAnchors
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && spyTargets.length) {
  const sectionSpy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach((link) => {
        const atual = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("is-current", atual);
        if (atual) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-40% 0px -45% 0px", threshold: 0 });
  spyTargets.forEach((section) => sectionSpy.observe(section));
}
