// Carrinho de Compras
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
let currentProduct = null;
let produtosFiltrados = [];

// Função para salvar carrinho no localStorage
function salvarCarrinho() {
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    atualizarContadorCarrinho();
}

// Função para atualizar o contador do carrinho
function atualizarContadorCarrinho() {
    const cartCount = document.getElementById('cart-count');
    const totalItems = carrinho.reduce((total, item) => total + item.quantidade, 0);
    cartCount.textContent = totalItems;
    
    // Adicionar animação se houver itens
    if (totalItems > 0) {
        cartCount.style.animation = 'pulse 0.5s ease';
        setTimeout(() => {
            cartCount.style.animation = 'pulse 2s infinite';
        }, 500);
    }
}

// Função para adicionar produto ao carrinho
function adicionarAoCarrinho(nome, preco, imagem, quantidade = 1) {
    console.log('Adicionando ao carrinho:', { nome, preco, imagem, quantidade });
    
    const itemExistente = carrinho.find(item => item.nome === nome);
    
    if (itemExistente) {
        itemExistente.quantidade += quantidade;
    } else {
        carrinho.push({
            nome: nome,
            preco: preco,
            imagem: imagem,
            quantidade: quantidade
        });
    }
    
    salvarCarrinho();
    mostrarNotificacao(`${nome} adicionado ao carrinho!`);
}

// Função para remover item do carrinho
function removerDoCarrinho(index) {
    carrinho.splice(index, 1);
    salvarCarrinho();
    renderizarCarrinho();
}

// Função para alterar quantidade no carrinho
function alterarQuantidadeCarrinho(index, delta) {
    const item = carrinho[index];
    const novaQuantidade = item.quantidade + delta;
    
    if (novaQuantidade <= 0) {
        removerDoCarrinho(index);
    } else if (novaQuantidade <= 10) {
        item.quantidade = novaQuantidade;
        salvarCarrinho();
        renderizarCarrinho();
    }
}

// Função para renderizar o carrinho
function renderizarCarrinho() {
    const carrinhoItems = document.getElementById('carrinho-items');
    const carrinhoVazio = document.getElementById('carrinho-vazio');
    const carrinhoTotal = document.getElementById('carrinho-total');
    
    if (carrinho.length === 0) {
        carrinhoItems.innerHTML = '';
        carrinhoVazio.style.display = 'block';
        carrinhoTotal.style.display = 'none';
        return;
    }
    
    carrinhoVazio.style.display = 'none';
    carrinhoTotal.style.display = 'block';
    
    carrinhoItems.innerHTML = carrinho.map((item, index) => `
        <div class="carrinho-item">
            <img src="${item.imagem}" alt="${item.nome}" class="carrinho-item-img">
            <div class="carrinho-item-info">
                <div class="carrinho-item-nome">${item.nome}</div>
                <div class="carrinho-item-preco">${item.preco}</div>
                <div class="carrinho-item-quantidade">
                    <button onclick="alterarQuantidadeCarrinho(${index}, -1)">-</button>
                    <span>${item.quantidade}</span>
                    <button onclick="alterarQuantidadeCarrinho(${index}, 1)">+</button>
                </div>
            </div>
            <button class="carrinho-item-remover" onclick="removerDoCarrinho(${index})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    atualizarTotaisCarrinho();
}

// Função para atualizar totais do carrinho
function atualizarTotaisCarrinho() {
    const subtotal = carrinho.reduce((total, item) => {
        // Extrair o valor numérico do preço (remover R$, pontos e vírgulas)
        const precoString = item.preco.replace('R$', '').replace(/\./g, '').replace(',', '.').trim();
        const precoNumerico = parseFloat(precoString);
        return total + (precoNumerico * item.quantidade);
    }, 0);
    
    const frete = subtotal > 500 ? 0 : 29.90;
    const total = subtotal + frete;
    
    document.getElementById('subtotal').textContent = formatarPreco(subtotal);
    document.getElementById('frete').textContent = frete === 0 ? 'Grátis' : formatarPreco(frete);
    document.getElementById('total').textContent = formatarPreco(total);
}

// Função para formatar preço
function formatarPreco(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}

// Função para limpar carrinho
function limparCarrinho() {
    if (confirm('Tem certeza que deseja limpar o carrinho?')) {
        carrinho = [];
        salvarCarrinho();
        renderizarCarrinho();
        mostrarNotificacao('Carrinho limpo!');
    }
}

// Função para finalizar compra
function finalizarCompra() {
    if (carrinho.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }
    
    const total = carrinho.reduce((total, item) => {
        // Extrair o valor numérico do preço (remover R$, pontos e vírgulas)
        const precoString = item.preco.replace('R$', '').replace(/\./g, '').replace(',', '.').trim();
        const precoNumerico = parseFloat(precoString);
        return total + (precoNumerico * item.quantidade);
    }, 0);
    
    const frete = total > 500 ? 0 : 29.90;
    const totalFinal = total + frete;
    
    const mensagem = `
🛒 Resumo do Pedido:

${carrinho.map(item => `${item.nome} - Qtd: ${item.quantidade} - ${item.preco}`).join('\n')}

Subtotal: ${formatarPreco(total)}
Frete: ${frete === 0 ? 'Grátis' : formatarPreco(frete)}
Total: ${formatarPreco(totalFinal)}

Obrigado pela compra! Em breve você receberá um email com os detalhes do pedido.
    `;
    
    alert(mensagem);
    
    // Limpar carrinho após finalizar
    carrinho = [];
    salvarCarrinho();
    renderizarCarrinho();
    fecharCarrinho();
}

// Função para mostrar notificação
function mostrarNotificacao(mensagem) {
    // Criar elemento de notificação
    const notificacao = document.createElement('div');
    notificacao.className = 'notificacao';
    notificacao.textContent = mensagem;
    notificacao.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;
    
    document.body.appendChild(notificacao);
    
    // Remover após 3 segundos
    setTimeout(() => {
        notificacao.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notificacao);
        }, 300);
    }, 3000);
}

// Função para abrir carrinho
function abrirCarrinho() {
    const modal = document.getElementById('modal-carrinho');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    renderizarCarrinho();
}

// Função para fechar carrinho
function fecharCarrinho() {
    const modal = document.getElementById('modal-carrinho');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Função para alterar quantidade no modal de detalhes
function alterarQuantidade(delta) {
    const input = document.getElementById('quantidade');
    const novaQuantidade = parseInt(input.value) + delta;
    
    if (novaQuantidade >= 1 && novaQuantidade <= 10) {
        input.value = novaQuantidade;
    }
}

// Sistema de Busca e Filtros
function inicializarBuscaEFiltros() {
    const buscaInput = document.getElementById('busca-produtos');
    const filtroPreco = document.getElementById('filtro-preco');
    const filtroModelo = document.getElementById('filtro-modelo');
    const btnLimparFiltros = document.getElementById('limpar-filtros');
    
    // Debounce para busca
    let timeoutBusca;
    buscaInput.addEventListener('input', (e) => {
        clearTimeout(timeoutBusca);
        timeoutBusca = setTimeout(() => {
            aplicarFiltros();
        }, 300);
    });
    
    // Filtros
    filtroPreco.addEventListener('change', aplicarFiltros);
    filtroModelo.addEventListener('change', aplicarFiltros);
    
    // Limpar filtros
    btnLimparFiltros.addEventListener('click', limparFiltros);
}

function aplicarFiltros() {
    const buscaTermo = document.getElementById('busca-produtos').value.toLowerCase();
    const filtroPreco = document.getElementById('filtro-preco').value;
    const filtroModelo = document.getElementById('filtro-modelo').value;
    
    const produtosCards = document.querySelectorAll('.produto-card');
    
    produtosCards.forEach(card => {
        const nome = card.querySelector('h3').textContent.toLowerCase();
        const preco = card.querySelector('.preco').textContent;
        const precoNumerico = parseFloat(preco.replace('R$ ', '').replace('.', '').replace(',', '.'));
        
        let mostrar = true;
        
        // Filtro de busca
        if (buscaTermo && !nome.includes(buscaTermo)) {
            mostrar = false;
        }
        
        // Filtro de preço
        if (filtroPreco) {
            const [min, max] = filtroPreco.split('-').map(p => p === '+' ? Infinity : parseFloat(p));
            if (precoNumerico < min || (max !== Infinity && precoNumerico > max)) {
                mostrar = false;
            }
        }
        
        // Filtro de modelo
        if (filtroModelo) {
            const modelo = card.querySelector('h3').textContent;
            if (!modelo.includes(filtroModelo)) {
                mostrar = false;
            }
        }
        
        // Aplicar visibilidade com animação
        if (mostrar) {
            card.style.display = 'block';
            card.style.animation = 'fadeInUp 0.6s ease forwards';
        } else {
            card.style.display = 'none';
        }
    });
    
    // Mostrar mensagem se nenhum produto encontrado
    const produtosVisiveis = document.querySelectorAll('.produto-card[style*="display: block"]');
    const mensagemNenhumProduto = document.getElementById('mensagem-nenhum-produto');
    
    if (produtosVisiveis.length === 0) {
        if (!mensagemNenhumProduto) {
            const mensagem = document.createElement('div');
            mensagem.id = 'mensagem-nenhum-produto';
            mensagem.className = 'mensagem-nenhum-produto';
            mensagem.innerHTML = `
                <i class="fas fa-search"></i>
                <h3>Nenhum produto encontrado</h3>
                <p>Tente ajustar os filtros ou termos de busca</p>
            `;
            document.getElementById('produtos-grid').appendChild(mensagem);
        }
    } else {
        if (mensagemNenhumProduto) {
            mensagemNenhumProduto.remove();
        }
    }
}

function limparFiltros() {
    document.getElementById('busca-produtos').value = '';
    document.getElementById('filtro-preco').value = '';
    document.getElementById('filtro-modelo').value = '';
    aplicarFiltros();
}

// Menu mobile toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Fechar menu ao clicar em um link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Smooth scrolling para links internos
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Header transparente ao scroll
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(255, 255, 255, 0.98)';
    } else {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
    }
});

// Animação de entrada dos elementos
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Registrar Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registrado com sucesso:', registration.scope);
            })
            .catch(error => {
                console.log('Falha ao registrar Service Worker:', error);
            });
    });
}

// Observar elementos para animação
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.produto-card, .vantagem, .info-item');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // Inicializar contador do carrinho
    atualizarContadorCarrinho();
    
    // Inicializar busca e filtros
    inicializarBuscaEFiltros();
});

// Formulário de contato
const contactForm = document.querySelector('.contato-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Simular envio do formulário
        const submitBtn = this.querySelector('.btn-enviar');
        const originalText = submitBtn.textContent;
        
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;
        
        // Simular delay de envio
        setTimeout(() => {
            alert('Mensagem enviada com sucesso! Entraremos em contato em breve.');
            this.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }, 2000);
    });
}

// Dados dos iPhones com especificações completas
const iphoneData = {
    'iPhone 15 Pro Max': {
        descricao: 'O iPhone mais avançado com chip A17 Pro, câmera de 48MP e design em titânio.',
        especificacoes: {
            'Tela': '6.7" Super Retina XDR OLED',
            'Chip': 'A17 Pro com Neural Engine',
            'Câmera': '48MP + 12MP + 12MP',
            'Bateria': 'Até 29h de reprodução de vídeo',
            'Armazenamento': '256GB, 512GB, 1TB',
            'Cor': 'Titânio Natural, Azul, Branco, Preto',
            'Preço': 'R$ 9.499'
        }
    },
    'iPhone 15 Plus': {
        descricao: 'Tela grande com excelente bateria e chip A16 Bionic para performance incrível.',
        especificacoes: {
            'Tela': '6.7" Super Retina XDR OLED',
            'Chip': 'A16 Bionic com Neural Engine',
            'Câmera': '48MP + 12MP',
            'Bateria': 'Até 26h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB',
            'Cor': 'Rosa, Amarelo, Verde, Azul, Preto',
            'Preço': 'R$ 7.499'
        }
    },
    'iPhone 15 Pro': {
        descricao: 'Pro em tamanho compacto com chip A17 Pro e câmera profissional.',
        especificacoes: {
            'Tela': '6.1" Super Retina XDR OLED',
            'Chip': 'A17 Pro com Neural Engine',
            'Câmera': '48MP + 12MP + 12MP',
            'Bateria': 'Até 23h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB, 1TB',
            'Cor': 'Titânio Natural, Azul, Branco, Preto',
            'Preço': 'R$ 8.499'
        }
    },
    'iPhone 15': {
        descricao: 'iPhone 15 com design renovado, chip A16 Bionic e câmera de 48MP.',
        especificacoes: {
            'Tela': '6.1" Super Retina XDR OLED',
            'Chip': 'A16 Bionic com Neural Engine',
            'Câmera': '48MP + 12MP',
            'Bateria': 'Até 20h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB',
            'Cor': 'Rosa, Amarelo, Verde, Azul, Preto',
            'Preço': 'R$ 6.499'
        }
    },
    'iPhone 14 Pro Max': {
        descricao: 'Tela grande com Dynamic Island e chip A16 Bionic de última geração.',
        especificacoes: {
            'Tela': '6.7" Super Retina XDR OLED',
            'Chip': 'A16 Bionic com Neural Engine',
            'Câmera': '48MP + 12MP + 12MP',
            'Bateria': 'Até 29h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB, 1TB',
            'Cor': 'Roxo Escuro, Dourado, Prateado, Preto Espacial',
            'Preço': 'R$ 8.999'
        }
    },
    'iPhone 14 Pro': {
        descricao: 'Pro compacto com Dynamic Island e câmera de 48MP.',
        especificacoes: {
            'Tela': '6.1" Super Retina XDR OLED',
            'Chip': 'A16 Bionic com Neural Engine',
            'Câmera': '48MP + 12MP + 12MP',
            'Bateria': 'Até 23h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB, 1TB',
            'Cor': 'Roxo Escuro, Dourado, Prateado, Preto Espacial',
            'Preço': 'R$ 7.999'
        }
    },
    'iPhone 14': {
        descricao: 'iPhone 14 com chip A15 Bionic e excelente câmera dupla.',
        especificacoes: {
            'Tela': '6.1" Super Retina XDR OLED',
            'Chip': 'A15 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP',
            'Bateria': 'Até 20h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB',
            'Cor': 'Roxo, Azul, Meia-noite, Estelar, Vermelho',
            'Preço': 'R$ 5.999'
        }
    },
    'iPhone 14 Plus': {
        descricao: 'Tela grande com chip A15 Bionic e bateria de longa duração.',
        especificacoes: {
            'Tela': '6.7" Super Retina XDR OLED',
            'Chip': 'A15 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP',
            'Bateria': 'Até 26h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB',
            'Cor': 'Roxo, Azul, Meia-noite, Estelar, Vermelho',
            'Preço': 'R$ 6.999'
        }
    },
    'iPhone 13 Pro Max': {
        descricao: 'Pro Max com chip A15 Bionic e câmera profissional.',
        especificacoes: {
            'Tela': '6.7" Super Retina XDR OLED',
            'Chip': 'A15 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP + 12MP',
            'Bateria': 'Até 28h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB, 1TB',
            'Cor': 'Azul Sierra, Prateado, Dourado, Verde Alpino',
            'Preço': 'R$ 7.999'
        }
    },
    'iPhone 13 Pro': {
        descricao: 'Pro compacto com chip A15 Bionic e câmera tripla.',
        especificacoes: {
            'Tela': '6.1" Super Retina XDR OLED',
            'Chip': 'A15 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP + 12MP',
            'Bateria': 'Até 22h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB, 1TB',
            'Cor': 'Azul Sierra, Prateado, Dourado, Verde Alpino',
            'Preço': 'R$ 6.999'
        }
    },
    'iPhone 13': {
        descricao: 'iPhone 13 com chip A15 Bionic e câmera dupla avançada.',
        especificacoes: {
            'Tela': '6.1" Super Retina XDR OLED',
            'Chip': 'A15 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP',
            'Bateria': 'Até 19h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB',
            'Cor': 'Rosa, Azul, Meia-noite, Estelar, Vermelho',
            'Preço': 'R$ 5.499'
        }
    },
    'iPhone 12 Pro Max': {
        descricao: 'Pro Max com chip A14 Bionic e design elegante.',
        especificacoes: {
            'Tela': '6.7" Super Retina XDR OLED',
            'Chip': 'A14 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP + 12MP',
            'Bateria': 'Até 20h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB',
            'Cor': 'Azul Pacífico, Prateado, Dourado, Grafite',
            'Preço': 'R$ 6.999'
        }
    },
    'iPhone 12 Pro': {
        descricao: 'Pro compacto com chip A14 Bionic e câmera tripla.',
        especificacoes: {
            'Tela': '6.1" Super Retina XDR OLED',
            'Chip': 'A14 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP + 12MP',
            'Bateria': 'Até 17h de reprodução de vídeo',
            'Armazenamento': '128GB, 256GB, 512GB',
            'Cor': 'Azul Pacífico, Prateado, Dourado, Grafite',
            'Preço': 'R$ 5.999'
        }
    },
    'iPhone 12': {
        descricao: 'iPhone 12 com chip A14 Bionic e design moderno.',
        especificacoes: {
            'Tela': '6.1" Super Retina XDR OLED',
            'Chip': 'A14 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP',
            'Bateria': 'Até 17h de reprodução de vídeo',
            'Armazenamento': '64GB, 128GB, 256GB',
            'Cor': 'Azul, Verde, Preto, Branco, Vermelho',
            'Preço': 'R$ 4.999'
        }
    },
    'iPhone 11 Pro Max': {
        descricao: 'Pro Max com chip A13 Bionic e câmera tripla.',
        especificacoes: {
            'Tela': '6.5" Super Retina XDR OLED',
            'Chip': 'A13 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP + 12MP',
            'Bateria': 'Até 20h de reprodução de vídeo',
            'Armazenamento': '64GB, 256GB, 512GB',
            'Cor': 'Verde Meia-noite, Prateado, Dourado, Cinza Espacial',
            'Preço': 'R$ 5.999'
        }
    },
    'iPhone 11 Pro': {
        descricao: 'Pro compacto com chip A13 Bionic e câmera tripla.',
        especificacoes: {
            'Tela': '5.8" Super Retina XDR OLED',
            'Chip': 'A13 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP + 12MP',
            'Bateria': 'Até 18h de reprodução de vídeo',
            'Armazenamento': '64GB, 256GB, 512GB',
            'Cor': 'Verde Meia-noite, Prateado, Dourado, Cinza Espacial',
            'Preço': 'R$ 4.999'
        }
    },
    'iPhone 11': {
        descricao: 'iPhone 11 com chip A13 Bionic e câmera dupla.',
        especificacoes: {
            'Tela': '6.1" Liquid Retina HD',
            'Chip': 'A13 Bionic com Neural Engine',
            'Câmera': '12MP + 12MP',
            'Bateria': 'Até 17h de reprodução de vídeo',
            'Armazenamento': '64GB, 128GB, 256GB',
            'Cor': 'Roxo, Amarelo, Verde, Preto, Branco, Vermelho',
            'Preço': 'R$ 3.999'
        }
    }
};

// Função para abrir o modal com detalhes do iPhone
function openProductModal(productName) {
    const modal = document.getElementById('modal-detalhes');
    const modalImg = document.getElementById('modal-img');
    const modalTitulo = document.getElementById('modal-titulo');
    const modalDescricao = document.getElementById('modal-descricao');
    const modalEspecs = document.getElementById('modal-especs');
    const modalPreco = document.getElementById('modal-preco');
    
    // Buscar dados do produto
    const productData = iphoneData[productName];
    
    if (productData) {
        // Buscar a imagem do produto
        const productCard = document.querySelector(`[data-product="${productName}"]`);
        const productImg = productCard ? productCard.querySelector('img').src : '';
        
        // Preencher o modal
        modalImg.src = productImg;
        modalImg.alt = productName;
        modalTitulo.textContent = productName;
        modalDescricao.textContent = productData.descricao;
        
        // Criar especificações
        let specsHTML = '<ul>';
        for (const [label, value] of Object.entries(productData.especificacoes)) {
            if (label !== 'Preço') {
                specsHTML += `<li><span class="label">${label}:</span> <span class="value">${value}</span></li>`;
            }
        }
        specsHTML += '</ul>';
        modalEspecs.innerHTML = specsHTML;
        
        // Preço
        modalPreco.textContent = productData.especificacoes.Preço;
        
        // Armazenar dados do produto atual
        currentProduct = {
            nome: productName,
            preco: productData.especificacoes.Preço,
            imagem: productImg
        };
        
        // Resetar quantidade
        document.getElementById('quantidade').value = 1;
        
        // Mostrar modal
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

// Função para fechar o modal
function closeProductModal() {
    const modal = document.getElementById('modal-detalhes');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Função para mostrar alerta ao clicar nos botões de produto
function showProductAlert(productName) {
    const productCard = document.querySelector(`[data-product="${productName}"]`);
    const productImg = productCard ? productCard.querySelector('img').src : '';
    const productPrice = productCard ? productCard.querySelector('.preco').textContent.trim() : '';
    
    if (productPrice) {
        adicionarAoCarrinho(productName, productPrice, productImg, 1);
    } else {
        console.error('Preço não encontrado para:', productName);
    }
}

// Adicionar event listeners para os botões de produto
document.addEventListener('DOMContentLoaded', function() {
    const productButtons = document.querySelectorAll('.btn-comprar');
    const verDetalhesButtons = document.querySelectorAll('.btn-ver-detalhes');
    const modal = document.getElementById('modal-detalhes');
    const closeBtn = document.querySelector('.close');
    
    // Botões de compra
    productButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productCard = this.closest('.produto-card');
            const productName = productCard.querySelector('h3').textContent;
            showProductAlert(productName);
        });
    });
    
    // Botões de ver detalhes
    verDetalhesButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productCard = this.closest('.produto-card');
            const productName = productCard.querySelector('h3').textContent;
            openProductModal(productName);
        });
    });
    
    // Fechar modal com X
    closeBtn.addEventListener('click', function() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });
    
    // Fechar modal clicando fora
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
    
    // Fechar modal com ESC
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            if (modal.style.display === 'block') {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
            if (document.getElementById('modal-carrinho').style.display === 'block') {
                fecharCarrinho();
            }
        }
    });
    
    // Event listener para o carrinho
    document.getElementById('cart-icon').addEventListener('click', abrirCarrinho);
    
    // Fechar carrinho com X
    document.querySelectorAll('.modal .close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal.id === 'modal-carrinho') {
                fecharCarrinho();
            } else {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    });
    
    // Fechar modais clicando fora
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            if (event.target.id === 'modal-carrinho') {
                fecharCarrinho();
            } else {
                event.target.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        }
    });
    
    // Botões do modal
    const btnComprarModal = document.querySelector('.btn-comprar-modal');
    const btnFavorito = document.querySelector('.btn-favorito');
    
    btnComprarModal.addEventListener('click', function() {
        if (currentProduct) {
            const quantidade = parseInt(document.getElementById('quantidade').value);
            adicionarAoCarrinho(currentProduct.nome, currentProduct.preco, currentProduct.imagem, quantidade);
            closeProductModal();
        }
    });
    
    btnFavorito.addEventListener('click', function() {
        this.style.background = '#FF6B6B';
        this.textContent = '❤️ Favoritado!';
        setTimeout(() => {
            this.style.background = '#FFD700';
            this.textContent = '❤️ Favorito';
        }, 2000);
    });
});

// Efeito parallax sutil no hero
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const heroImage = document.querySelector('.hero-image img');
    
    if (heroImage) {
        const rate = scrolled * -0.5;
        heroImage.style.transform = `translateY(${rate}px)`;
    }
});

// Adicionar classe ativa ao menu baseado na seção visível
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Lazy loading para imagens
document.addEventListener('DOMContentLoaded', () => {
    const images = document.querySelectorAll('img[src^="https://images.unsplash.com"]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => {
        imageObserver.observe(img);
    });
});

// Adicionar estilos CSS para elementos ativos
const style = document.createElement('style');
style.textContent = `
    .nav-menu a.active {
        color: #007AFF !important;
        font-weight: 600;
    }
    
    .produto-card:hover .btn-comprar {
        background: #0056CC;
    }
    
    .cta-button:hover {
        transform: translateY(-3px);
    }
    
    .social-links a:hover {
        transform: scale(1.1);
    }
    
    .form-group input:focus,
    .form-group textarea:focus {
        box-shadow: 0 0 0 3px rgba(0, 122, 255, 0.1);
    }
`;
document.head.appendChild(style);
