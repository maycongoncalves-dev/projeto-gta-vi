// OBJETIVO: dar comportamento ao site do GTA VI com JavaScript.
// Passos:
// 1. MENU QUE SOME AO ROLAR
//    - achar o menu no HTML
gsap.registerPlugin(ScrollTrigger);
const menu = document.getElementById("menu");
//    - achar todos os elementos com a classe "aparecer"
const blocos = document.querySelectorAll(".aparecer");
//    - achar o vídeo da capa
const video = document.querySelector(".capa-video");

//    - escutar o evento de rolagem da janela
window.addEventListener("scroll", function () {
    //    - se a página desceu mais de 50px, adicionar a classe "menu-rolado"
    if (window.scrollY > 50) {
        menu.classList.add("menu-rolado");
    } else { //    - se voltou pro topo, remover a classe
        menu.classList.remove("menu-rolado");
    }
});

// 2. BLOCOS QUE APARECEM
//    - avisar quando cada um entrar na tela
//    - ao entrar, adicionar a classe "visivel"
const observador = new IntersectionObserver(function (entradas) {
    console.log("alguma coisa cruzou a tela")

    entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
            entrada.target.classList.add("visivel");
        }
    })
});

blocos.forEach(function (bloco) {
    observador.observe(bloco);
});

// 3. VÍDEO DA CAPA CONTROLADO PELO SCROLL
//    - invisível no topo da página
//    - aparece só depois que o usuário rola 50px, e some o resto do conteúdo da capa
//    - trava na tela e avança acompanhando o scroll
//    - some de novo quando o vídeo termina (fim da área pinada), e o resto do conteúdo volta

//    - elementos da capa que devem sumir enquanto o vídeo estiver em cena
const capaConteudo = document.querySelector('.capa-conteudo');
const capaBarra = document.querySelector('.capa-barra');
const capaSeta = document.querySelector('.capa-seta');
const elementosCapa = [capaConteudo, capaBarra, capaSeta];

// garante que o navegador libere o seek do vídeo (necessário em alguns browsers mobile)
video.play().then(() => video.pause()).catch(() => {});

// recalcula as dimensões do pin sempre que a janela mudar de tamanho
// (evita o vídeo ficar "congelado" com um tamanho antigo, deixando pedaços da tela sem cobertura)
window.addEventListener('resize', () => ScrollTrigger.refresh());

video.addEventListener('loadedmetadata', () => {

    const distanciaPin = 900;       // distância de scroll equivalente aos 5s do vídeo
    const distanciaAparecer = 50;    // px de scroll até o vídeo aparecer
    const limiarAparecer = distanciaAparecer / distanciaPin; // convertido em % do progresso

    let videoVisivel = false;

    function mostrarVideo() {
        videoVisivel = true;
        gsap.to(video, { opacity: 1, duration: 0.3, overwrite: true });
        gsap.to(elementosCapa, { opacity: 0, duration: 0.3, overwrite: true, pointerEvents: 'none' });
    }

    function esconderVideo() {
        videoVisivel = false;
        gsap.to(video, { opacity: 0, duration: 0.3, overwrite: true });
        gsap.to(elementosCapa, { opacity: 1, duration: 0.3, overwrite: true, pointerEvents: 'auto' });
    }

    ScrollTrigger.create({
        trigger: video,
        start: 'top top',       // sem offset - pin alinhado exatamente no topo, sem deslocamento
        end: '+=' + distanciaPin,
        scrub: true,
        pin: video,              // trava só o vídeo
        pinSpacing: false,       // não reserva espaço extra no layout
        invalidateOnRefresh: true, // recalcula tamanho/posição do pin a cada refresh (resize)
        // markers: true,

        onUpdate: (self) => {
            // avança o vídeo de acordo com o progresso do scroll
            video.currentTime = self.progress * video.duration;

            // só mostra o vídeo (e esconde o resto da capa) depois de passar dos 50px
            if (self.progress >= limiarAparecer && !videoVisivel) {
                mostrarVideo();
            } else if (self.progress < limiarAparecer && videoVisivel) {
                esconderVideo();
            }
        },

        // vídeo terminou (chegou no fim da área pinada): esconde e volta o resto da capa
        onLeave: () => {
            if (videoVisivel) esconderVideo();
        },
    });
});