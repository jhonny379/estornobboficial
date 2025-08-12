document.addEventListener('DOMContentLoaded', function() {
    // Elementos do formulário
    const form = document.getElementById('extornoForm');
    const cpfInput = document.getElementById('cpf');
    const telefoneInput = document.getElementById('telefone');
    const agenciaInput = document.getElementById('agencia');
    const contaInput = document.getElementById('conta');
    const submitBtn = form.querySelector('.btn-primary');

    // Máscaras de entrada
    function aplicarMascaraCPF(value) {
        return value
            .replace(/\D/g, '')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d{1,2})/, '$1-$2')
            .replace(/(-\d{2})\d+?$/, '$1');
    }

    function aplicarMascaraTelefone(value) {
        return value
            .replace(/\D/g, '')
            .replace(/(\d{2})(\d)/, '($1) $2')
            .replace(/(\d{4,5})(\d{4})/, '$1-$2')
            .replace(/(-\d{4})\d+?$/, '$1');
    }

    function aplicarMascaraAgencia(value) {
        return value
            .replace(/\D/g, '')
            .replace(/(\d{4})\d+?$/, '$1');
    }

    function aplicarMascaraConta(value) {
        return value
            .replace(/\D/g, '')
            .replace(/(\d+)(\d{1})$/, '$1-$2');
    }

    // Aplicar máscaras aos campos
    cpfInput.addEventListener('input', function(e) {
        e.target.value = aplicarMascaraCPF(e.target.value);
    });

    telefoneInput.addEventListener('input', function(e) {
        e.target.value = aplicarMascaraTelefone(e.target.value);
    });

    agenciaInput.addEventListener('input', function(e) {
        e.target.value = aplicarMascaraAgencia(e.target.value);
    });

    contaInput.addEventListener('input', function(e) {
        e.target.value = aplicarMascaraConta(e.target.value);
    });

    // Validação de CPF
    function validarCPF(cpf) {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf.length !== 11 || !!cpf.match(/^(\d)\1{10}$/)) return false;
        
        let soma = 0;
        let resto;
        
        for (let i = 1; i <= 9; i++) {
            soma = soma + parseInt(cpf.substring(i-1, i)) * (11 - i);
        }
        
        resto = (soma * 10) % 11;
        if ((resto === 10) || (resto === 11)) resto = 0;
        if (resto !== parseInt(cpf.substring(9, 10))) return false;
        
        soma = 0;
        for (let i = 1; i <= 10; i++) {
            soma = soma + parseInt(cpf.substring(i-1, i)) * (12 - i);
        }
        
        resto = (soma * 10) % 11;
        if ((resto === 10) || (resto === 11)) resto = 0;
        if (resto !== parseInt(cpf.substring(10, 11))) return false;
        
        return true;
    }

    // Validação de email
    function validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    // Função para mostrar mensagem de erro
    function mostrarErro(campo, mensagem) {
        // Remove erro anterior
        const erroAnterior = campo.parentNode.querySelector('.erro-msg');
        if (erroAnterior) {
            erroAnterior.remove();
        }
        
        // Adiciona novo erro
        const erroDiv = document.createElement('div');
        erroDiv.className = 'erro-msg';
        erroDiv.style.color = '#e53e3e';
        erroDiv.style.fontSize = '0.85rem';
        erroDiv.style.marginTop = '5px';
        erroDiv.textContent = mensagem;
        
        campo.parentNode.appendChild(erroDiv);
        campo.style.borderColor = '#e53e3e';
    }

    // Função para remover erro
    function removerErro(campo) {
        const erro = campo.parentNode.querySelector('.erro-msg');
        if (erro) {
            erro.remove();
        }
        campo.style.borderColor = '#e2e8f0';
    }

    // Validação em tempo real
    cpfInput.addEventListener('blur', function() {
        if (this.value && !validarCPF(this.value)) {
            mostrarErro(this, 'CPF inválido');
        } else {
            removerErro(this);
        }
    });

    document.getElementById('email').addEventListener('blur', function() {
        if (this.value && !validarEmail(this.value)) {
            mostrarErro(this, 'E-mail inválido');
        } else {
            removerErro(this);
        }
    });

    // Função para salvar dados no localStorage
    function salvarDados(dados) {
        const dadosExistentes = JSON.parse(localStorage.getItem('estornos') || '[]');
        dados.id = Date.now();
        dados.dataSubmissao = new Date().toLocaleString('pt-BR');
        dadosExistentes.push(dados);
        localStorage.setItem('estornos', JSON.stringify(dadosExistentes));
        return dados;
    }

    // Função para mostrar página de confirmação
    function mostrarConfirmacao(dados) {
        const container = document.querySelector('.container');
        
        // Criar página de confirmação
        const confirmacaoHTML = `
            <div class="confirmacao-page">
                <header class="header">
                    <div class="logo">
                        <img src="banco-do-brasil-logo-0.webp" alt="Banco do Brasil" class="logo-img">
                        <h1>Estorno Solicitado</h1>
                    </div>
                </header>

                <main class="main-content">
                    <div class="confirmacao-container">
                        <div class="success-header">
                            <i class="fas fa-check-circle"></i>
                            <h2>Solicitação Enviada com Sucesso!</h2>
                            <p>Aguarde! Em breve você receberá seu valor na conta selecionada.</p>
                        </div>

                        <div class="dados-confirmacao">
                            <h3><i class="fas fa-user"></i> Dados Pessoais Cadastrados</h3>
                            <div class="dados-grid">
                                <div class="dado-item">
                                    <span class="label">Nome:</span>
                                    <span class="valor">${dados.nome}</span>
                                </div>
                                <div class="dado-item">
                                    <span class="label">CPF:</span>
                                    <span class="valor">${dados.cpf}</span>
                                </div>
                                <div class="dado-item">
                                    <span class="label">E-mail:</span>
                                    <span class="valor">${dados.email}</span>
                                </div>
                                <div class="dado-item">
                                    <span class="label">Telefone:</span>
                                    <span class="valor">${dados.telefone}</span>
                                </div>
                            </div>

                            <h3><i class="fas fa-university"></i> Dados Bancários Cadastrados</h3>
                            <div class="dados-grid">
                                <div class="dado-item">
                                    <span class="label">Instituição:</span>
                                    <span class="valor">${dados.instituicaoNome}</span>
                                </div>
                                <div class="dado-item">
                                    <span class="label">Agência:</span>
                                    <span class="valor">${dados.agencia}</span>
                                </div>
                                <div class="dado-item">
                                    <span class="label">Conta:</span>
                                    <span class="valor">${dados.conta}</span>
                                </div>
                                <div class="dado-item">
                                    <span class="label">Chave PIX:</span>
                                    <span class="valor">${dados.chavePix}</span>
                                </div>
                            </div>

                            <div class="info-adicional">
                                <div class="dado-item">
                                    <span class="label">Protocolo:</span>
                                    <span class="valor">#${dados.id}</span>
                                </div>
                                <div class="dado-item">
                                    <span class="label">Data da Solicitação:</span>
                                    <span class="valor">${dados.dataSubmissao}</span>
                                </div>
                            </div>
                        </div>

                        <div class="acoes-confirmacao">
                            <button type="button" class="btn-secondary" onclick="voltarFormulario()">
                                <i class="fas fa-arrow-left"></i>
                                Nova Solicitação
                            </button>
                            <button type="button" class="btn-primary" onclick="imprimirComprovante()">
                                <i class="fas fa-print"></i>
                                Imprimir Comprovante
                            </button>
                        </div>
                    </div>
                </main>

                <footer class="footer">
                    <p>&copy; 2024 Banco do Brasil. Todos os direitos reservados.</p>
                </footer>
            </div>
        `;
        
        container.innerHTML = confirmacaoHTML;
        
        // Scroll para o topo
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Submissão do formulário
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Limpar erros anteriores
        document.querySelectorAll('.erro-msg').forEach(erro => erro.remove());
        document.querySelectorAll('input, select').forEach(campo => {
            campo.style.borderColor = '#e2e8f0';
        });
        
        let temErro = false;
        
        // Validar campos obrigatórios
        const camposObrigatorios = [
            { campo: document.getElementById('nome'), nome: 'Nome completo' },
            { campo: cpfInput, nome: 'CPF' },
            { campo: document.getElementById('email'), nome: 'E-mail' },
            { campo: telefoneInput, nome: 'Telefone' },
            { campo: document.getElementById('instituicao'), nome: 'Instituição bancária' },
            { campo: agenciaInput, nome: 'Agência' },
            { campo: contaInput, nome: 'Conta' },
            { campo: document.getElementById('chavePix'), nome: 'Chave PIX' }
        ];
        
        camposObrigatorios.forEach(item => {
            if (!item.campo.value.trim()) {
                mostrarErro(item.campo, `${item.nome} é obrigatório`);
                temErro = true;
            }
        });
        
        // Validações específicas
        if (cpfInput.value && !validarCPF(cpfInput.value)) {
            mostrarErro(cpfInput, 'CPF inválido');
            temErro = true;
        }
        
        if (document.getElementById('email').value && !validarEmail(document.getElementById('email').value)) {
            mostrarErro(document.getElementById('email'), 'E-mail inválido');
            temErro = true;
        }
        
        if (temErro) {
            // Scroll para o primeiro erro
            const primeiroErro = document.querySelector('.erro-msg');
            if (primeiroErro) {
                primeiroErro.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }
        
        // Simular envio
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        const textoOriginal = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processando...';
        
        setTimeout(() => {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            submitBtn.innerHTML = textoOriginal;
            
            // Coletar dados do formulário
            const instituicaoSelect = document.getElementById('instituicao');
            const dadosFormulario = {
                nome: document.getElementById('nome').value,
                cpf: cpfInput.value,
                email: document.getElementById('email').value,
                telefone: telefoneInput.value,
                instituicao: instituicaoSelect.value,
                instituicaoNome: instituicaoSelect.options[instituicaoSelect.selectedIndex].text,
                agencia: agenciaInput.value,
                conta: contaInput.value,
                chavePix: document.getElementById('chavePix').value
            };
            
            // Salvar dados e mostrar confirmação
            const dadosSalvos = salvarDados(dadosFormulario);
            mostrarConfirmacao(dadosSalvos);
        }, 2000);
    });

    // Animações de entrada
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    });

    // Aplicar animação aos elementos
    document.querySelectorAll('.section').forEach((section, index) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        observer.observe(section);
    });

    // Efeito de digitação no título
    const titulo = document.querySelector('.header h1');
    const textoOriginal = titulo.textContent;
    titulo.textContent = '';
    
    let i = 0;
    const digitarTitulo = () => {
        if (i < textoOriginal.length) {
            titulo.textContent += textoOriginal.charAt(i);
            i++;
            setTimeout(digitarTitulo, 100);
        }
    };
    
    setTimeout(digitarTitulo, 500);
});

// Função para formatar valores monetários (caso seja necessário no futuro)
function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}

// Função para copiar chave PIX (caso seja necessário)
function copiarChavePix(chave) {
    navigator.clipboard.writeText(chave).then(() => {
        console.log('Chave PIX copiada!');
    });
}

// Funções globais para a página de confirmação
function voltarFormulario() {
    location.reload();
}

function imprimirComprovante() {
    window.print();
}