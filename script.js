const formBusca = document.querySelector("#formBusca");
const campoPais = document.querySelector("#campoPais");
const resultado = document.querySelector("#resultado");
const botaoBuscar = document.querySelector("#botaoBuscar");
const botoesSugestao = document.querySelectorAll("[data-country]");
const listaFavoritos = document.querySelector("#listaFavoritos");
const quizBandeira = document.querySelector("#quizBandeira");
const quizOpcoes = document.querySelector("#quizOpcoes");
const quizMensagem = document.querySelector("#quizMensagem");
const botaoNovoQuiz = document.querySelector("#botaoNovoQuiz");
const quizPontos = document.querySelector("#quizPontos");
const quizFase = document.querySelector("#quizFase");
const quizMeta = document.querySelector("#quizMeta");
const quizChances = document.querySelector("#quizChances");

const apiUrl = "https://countriesnow.space/api/v0.1/countries/info?returns=flag,currency,iso2,iso3";
let listaDePaises = [];
let favoritos = JSON.parse(localStorage.getItem("favoritosPaises")) || [];
let respostaCorretaQuiz = "";
let pontuacaoQuiz = 0;
let chancesQuiz = 3;
let quizFinalizado = false;
const pontosFaseMedia = 3;
const pontosFaseDificil = 6;
const pontuacaoFinal = 9;

const paisesFaceis = [
    "Brazil",
    "Japan",
    "Canada",
    "United States",
    "Portugal",
    "Argentina",
    "Mexico",
    "France",
    "Germany",
    "Italy",
    "Spain",
    "China",
    "Australia",
    "India",
    "United Kingdom"
];

const paisesMedios = [
    "South Africa",
    "Greece",
    "Egypt",
    "South Korea",
    "Sweden",
    "Norway",
    "Switzerland",
    "Netherlands",
    "Chile",
    "Colombia",
    "Uruguay",
    "Turkey",
    "Ireland",
    "New Zealand",
    "Morocco"
];

const paisesDificeis = [
    "Iceland",
    "Croatia",
    "Czech Republic",
    "Hungary",
    "Poland",
    "Romania",
    "Ukraine",
    "Thailand",
    "Vietnam",
    "Indonesia",
    "Malaysia",
    "Philippines",
    "Peru",
    "Paraguay",
    "Bolivia",
    "Ecuador",
    "Costa Rica"
];

const nomesEmPortugues = {
    brasil: "Brazil",
    japao: "Japan",
    "japão": "Japan",
    canada: "Canada",
    "canadá": "Canada",
    alemanha: "Germany",
    franca: "France",
    "frança": "France",
    espanha: "Spain",
    italia: "Italy",
    "itália": "Italy",
    "estados unidos": "United States",
    eua: "United States",
    "reino unido": "United Kingdom",
    china: "China",
    argentina: "Argentina",
    portugal: "Portugal",
    mexico: "Mexico",
    "méxico": "Mexico",
    "africa do sul": "South Africa",
    "áfrica do sul": "South Africa",
    australia: "Australia",
    "austrália": "Australia",
    india: "India",
    "índia": "India",
    egito: "Egypt",
    grecia: "Greece",
    "grécia": "Greece",
    "coreia do sul": "South Korea"
};

const detalhesExtras = {
    Brazil: { capital: "Brasília", continente: "América do Sul", idioma: "Português" },
    Japan: { capital: "Tóquio", continente: "Ásia", idioma: "Japonês" },
    Canada: { capital: "Ottawa", continente: "América do Norte", idioma: "Inglês e Francês" },
    "South Africa": { capital: "Pretória", continente: "África", idioma: "Inglês, Zulu, Xhosa e outros" },
    Portugal: { capital: "Lisboa", continente: "Europa", idioma: "Português" },
    "United States": { capital: "Washington, D.C.", continente: "América do Norte", idioma: "Inglês" },
    Argentina: { capital: "Buenos Aires", continente: "América do Sul", idioma: "Espanhol" },
    Mexico: { capital: "Cidade do México", continente: "América do Norte", idioma: "Espanhol" },
    France: { capital: "Paris", continente: "Europa", idioma: "Francês" },
    Germany: { capital: "Berlim", continente: "Europa", idioma: "Alemão" },
    Italy: { capital: "Roma", continente: "Europa", idioma: "Italiano" },
    Spain: { capital: "Madri", continente: "Europa", idioma: "Espanhol" },
    China: { capital: "Pequim", continente: "Ásia", idioma: "Chinês mandarim" },
    Australia: { capital: "Camberra", continente: "Oceania", idioma: "Inglês" },
    India: { capital: "Nova Déli", continente: "Ásia", idioma: "Hindi e Inglês" },
    Egypt: { capital: "Cairo", continente: "África", idioma: "Árabe" },
    Greece: { capital: "Atenas", continente: "Europa", idioma: "Grego" },
    "South Korea": { capital: "Seul", continente: "Ásia", idioma: "Coreano" },
    "United Kingdom": { capital: "Londres", continente: "Europa", idioma: "Inglês" }
};

formBusca.addEventListener("submit", function (evento) {
    evento.preventDefault();
    buscarPais(campoPais.value);
});

botoesSugestao.forEach(function (botao) {
    botao.addEventListener("click", function () {
        campoPais.value = botao.textContent;
        buscarPais(botao.textContent);
    });
});

botaoNovoQuiz.addEventListener("click", function () {
    if (quizFinalizado) {
        reiniciarQuiz();
        return;
    }

    criarQuiz();
});
renderizarFavoritos();
atualizarPlacarQuiz();
carregarPaises();

async function carregarPaises() {
    resultado.innerHTML = criarCarregando();

    try {
        const resposta = await fetch(apiUrl);
        const dados = await resposta.json();

        if (dados.error || !dados.data) {
            throw new Error("API indisponível");
        }

        listaDePaises = dados.data.filter(function (pais) {
            return pais.flag && pais.name;
        });

        buscarPais("Brasil");
        criarQuiz();
    } catch (erro) {
        mostrarErro("Não foi possível conectar com a API de países agora.");
        quizMensagem.textContent = "O quiz precisa da conexão com a API para funcionar.";
    }
}

function buscarPais(nomeDigitado) {
    const nomePreparado = prepararNome(nomeDigitado);

    if (nomePreparado === "") {
        mostrarErro("Digite o nome de um país para começar.");
        return;
    }

    const paisEncontrado = listaDePaises.find(function (pais) {
        return normalizarTexto(pais.name) === normalizarTexto(nomePreparado);
    });

    if (!paisEncontrado) {
        mostrarErro("País não encontrado. Tente Brasil, Japão, Canadá, Portugal ou Estados Unidos.");
        return;
    }

    mostrarPais(paisEncontrado);
}

function prepararNome(nome) {
    const nomeLimpo = nome.trim().toLowerCase();

    if (nomesEmPortugues[nomeLimpo]) {
        return nomesEmPortugues[nomeLimpo];
    }

    return nome.trim();
}

function normalizarTexto(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

function mostrarPais(pais) {
    const extra = detalhesExtras[pais.name] || {};
    const capital = extra.capital || "Não informada pela API";
    const continente = extra.continente || "Não informado";
    const idioma = extra.idioma || "Não informado";
    const mapa = `https://www.google.com/maps/search/${encodeURIComponent(pais.name)}`;
    const bandeira = pais.flag || "https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_placeholder.svg";
    const textoFavorito = paisEstaNosFavoritos(pais.name) ? "Já está nos favoritos" : "Adicionar aos favoritos";

    resultado.innerHTML = `
        <article class="passaporte">
            <div class="passaporte__midia">
                <span class="codigo-pais">${pais.iso3 || "---"}</span>
                <img src="${bandeira}" alt="Bandeira de ${pais.name}">
            </div>

            <div class="passaporte__conteudo">
                <p class="etiqueta">Passaporte digital</p>
                <h2>${pais.name}</h2>

                <div class="grade-info">
                    <div class="info">
                        <span>Capital</span>
                        <strong>${capital}</strong>
                    </div>
                    <div class="info">
                        <span>Continente</span>
                        <strong>${continente}</strong>
                    </div>
                    <div class="info">
                        <span>Código ISO</span>
                        <strong>${pais.iso2 || "Não informado"}</strong>
                    </div>
                    <div class="info">
                        <span>Moeda</span>
                        <strong>${pais.currency || "Não informada"}</strong>
                    </div>
                    <div class="info">
                        <span>Idioma</span>
                        <strong>${idioma}</strong>
                    </div>
                    <div class="info">
                        <span>Fonte</span>
                        <strong>Countries Now API</strong>
                    </div>
                </div>

                <div class="acoes-passaporte">
                    <a class="link-mapa" href="${mapa}" target="_blank" rel="noopener noreferrer">
                        Ver no mapa
                    </a>
                    <button class="acao-favorito" type="button" data-favorito="${pais.name}">
                        ${textoFavorito}
                    </button>
                </div>
            </div>
        </article>
    `;

    document.querySelector("[data-favorito]").addEventListener("click", function () {
        adicionarFavorito(pais);
    });
}

function adicionarFavorito(pais) {
    if (paisEstaNosFavoritos(pais.name)) {
        return;
    }

    favoritos.push({
        name: pais.name,
        currency: pais.currency || "Não informada",
        flag: pais.flag || "https://upload.wikimedia.org/wikipedia/commons/8/83/Flag_placeholder.svg",
        iso3: pais.iso3 || "---"
    });

    salvarFavoritos();
    renderizarFavoritos();
    mostrarPais(pais);
}

function removerFavorito(nomePais) {
    favoritos = favoritos.filter(function (pais) {
        return pais.name !== nomePais;
    });

    salvarFavoritos();
    renderizarFavoritos();
}

function paisEstaNosFavoritos(nomePais) {
    return favoritos.some(function (pais) {
        return pais.name === nomePais;
    });
}

function salvarFavoritos() {
    localStorage.setItem("favoritosPaises", JSON.stringify(favoritos));
}

function renderizarFavoritos() {
    if (favoritos.length === 0) {
        listaFavoritos.innerHTML = `
            <article class="estado-inicial">
                <h3>Nenhum favorito ainda</h3>
                <p>Busque um país e clique em adicionar aos favoritos.</p>
            </article>
        `;
        return;
    }

    listaFavoritos.innerHTML = "";

    favoritos.forEach(function (pais) {
        const card = document.createElement("article");
        card.classList.add("favorito-card");

        card.innerHTML = `
            <img src="${pais.flag}" alt="Bandeira de ${pais.name}">
            <div class="favorito-card__conteudo">
                <h3>${pais.name}</h3>
                <p>${pais.iso3} • ${pais.currency}</p>
                <button class="remover-favorito" type="button" data-remover="${pais.name}">
                    Remover
                </button>
            </div>
        `;

        listaFavoritos.appendChild(card);
    });

    document.querySelectorAll("[data-remover]").forEach(function (botao) {
        botao.addEventListener("click", function () {
            removerFavorito(botao.dataset.remover);
        });
    });
}

function criarQuiz() {
    if (quizFinalizado) {
        mostrarResultadoFinal(pontuacaoQuiz >= pontuacaoFinal ? "vitória" : "derrota");
        return;
    }

    const fase = obterFaseQuiz();
    const paisesDaFase = pegarPaisesDaFase(fase.paises);

    if (paisesDaFase.length < fase.quantidadeOpcoes) {
        quizMensagem.textContent = "Carregue a API para iniciar o quiz.";
        return;
    }

    const opcoes = embaralharArray(paisesDaFase).slice(0, fase.quantidadeOpcoes);
    const paisCorreto = opcoes[Math.floor(Math.random() * opcoes.length)];

    respostaCorretaQuiz = paisCorreto.name;
    quizBandeira.style.display = "block";
    quizBandeira.src = paisCorreto.flag;
    quizBandeira.alt = `Bandeira de ${paisCorreto.name}`;
    quizMensagem.textContent = `Fase ${fase.nome}: escolha uma opção.`;
    quizOpcoes.innerHTML = "";
    botaoNovoQuiz.textContent = "Nova pergunta";
    atualizarPlacarQuiz();

    embaralharArray(opcoes).forEach(function (pais) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = pais.name;
        botao.dataset.resposta = pais.name;

        botao.addEventListener("click", responderQuiz);
        quizOpcoes.appendChild(botao);
    });
}

function responderQuiz(evento) {
    const botaoClicado = evento.target;
    const acertou = botaoClicado.dataset.resposta === respostaCorretaQuiz;

    document.querySelectorAll("#quizOpcoes button").forEach(function (botao) {
        botao.disabled = true;

        if (botao.dataset.resposta === respostaCorretaQuiz) {
            botao.classList.add("correta");
        }
    });

    if (acertou) {
        pontuacaoQuiz++;
        atualizarPlacarQuiz();

        if (pontuacaoQuiz >= pontuacaoFinal) {
            quizFinalizado = true;
            mostrarResultadoFinal("vitória");
            return;
        }

        quizMensagem.textContent = "Acertou! Você ganhou 1 ponto. Clique em nova pergunta.";
    } else {
        chancesQuiz--;
        atualizarPlacarQuiz();
        botaoClicado.classList.add("errada");

        if (chancesQuiz <= 0) {
            quizFinalizado = true;
            mostrarResultadoFinal("derrota");
            return;
        }

        quizMensagem.textContent = "Errou! A resposta era " + respostaCorretaQuiz + ". Você ainda tem " + chancesQuiz + " chance(s).";
    }
}

function obterFaseQuiz() {
    if (pontuacaoQuiz >= pontosFaseDificil) {
        return {
            nome: "Difícil",
            quantidadeOpcoes: 5,
            paises: paisesDificeis
        };
    }

    if (pontuacaoQuiz >= pontosFaseMedia) {
        return {
            nome: "Média",
            quantidadeOpcoes: 4,
            paises: paisesMedios
        };
    }

    return {
        nome: "Fácil",
        quantidadeOpcoes: 3,
        paises: paisesFaceis
    };
}

function pegarPaisesDaFase(nomesDaFase) {
    return listaDePaises.filter(function (pais) {
        return pais.flag && nomesDaFase.includes(pais.name);
    });
}

function atualizarPlacarQuiz() {
    const fase = obterFaseQuiz();
    let proximaMeta = pontuacaoFinal;

    if (pontuacaoQuiz < pontosFaseMedia) {
        proximaMeta = pontosFaseMedia;
    } else if (pontuacaoQuiz < pontosFaseDificil) {
        proximaMeta = pontosFaseDificil;
    }

    quizPontos.textContent = "Pontos: " + pontuacaoQuiz;
    quizFase.textContent = "Fase: " + fase.nome;
    quizMeta.textContent = "Próxima meta: " + proximaMeta + " pontos";
    quizChances.textContent = "Chances: " + chancesQuiz;
}

function mostrarResultadoFinal(tipoResultado) {
    atualizarPlacarQuiz();
    quizBandeira.style.display = "none";
    quizBandeira.removeAttribute("src");
    quizBandeira.alt = "";

    const titulo = tipoResultado === "vitória"
        ? "Parabéns, você tem um bom conhecimento"
        : "Você perdeu";

    quizOpcoes.innerHTML = `
        <article class="resultado-final">
            <h3>${titulo}</h3>
            <p>Pontuação final: ${pontuacaoQuiz} ponto(s).</p>
        </article>
    `;
    quizMensagem.textContent = "Clique em reiniciar quiz para jogar de novo.";
    botaoNovoQuiz.textContent = "Reiniciar quiz";
}

function reiniciarQuiz() {
    pontuacaoQuiz = 0;
    chancesQuiz = 3;
    quizFinalizado = false;
    atualizarPlacarQuiz();
    criarQuiz();
}

function embaralharArray(array) {
    return array
        .slice()
        .sort(function () {
            return Math.random() - 0.5;
        });
}

function mostrarErro(mensagem) {
    resultado.innerHTML = `
        <article class="mensagem-erro">
            <h2>Busca sem resultado</h2>
            <p>${mensagem}</p>
        </article>
    `;
}

function criarCarregando() {
    return `
        <article class="estado-inicial">
            <h2>Carregando informações...</h2>
            <p>Estamos buscando dados reais da internet.</p>
        </article>
    `;
}
