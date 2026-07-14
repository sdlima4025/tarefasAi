// ============ ELEMENTOS ============
const form = document.getElementById('form-tarefa');
const input = document.getElementById('input-tarefa');
const selectTag = document.getElementById('select-tag');
const lista = document.getElementById('lista');
const listaAgrupada = document.getElementById('lista-agrupada');
const contador = document.getElementById('contador');
const btnTema = document.getElementById('btn-tema');
const btnAgrupar = document.getElementById('btn-agrupar');
const botoesFiltroStatus = document.querySelectorAll('.filtro-status');
const botoesFiltroTag = document.querySelectorAll('.filtro-tag');

// ============ ESTADO ============
let filtroAtual = 'todas';
let filtroTagAtual = 'todas';
let modoAgrupado = false;

const CATEGORIAS = ['trabalho', 'pessoal', 'urgente', 'estudo', 'sem-categoria'];
const NOMES_CATEGORIAS = {
    trabalho: 'Trabalho',
    pessoal: 'Pessoal',
    urgente: 'Urgente',
    estudo: 'Estudo',
    'sem-categoria': 'Sem categoria'
};

// ============ PERSISTÊNCIA ============
function obterTarefas() {
    return JSON.parse(localStorage.getItem('tarefas')) || [];
}

function salvarTarefas(tarefas) {
    localStorage.setItem('tarefas', JSON.stringify(tarefas));
}

// ============ FILTROS ============
function filtrarTarefas(tarefas) {
    let resultado = tarefas;

    if (filtroAtual === 'pendentes') {
        resultado = resultado.filter(t => !t.completa);
    } else if (filtroAtual === 'completas') {
        resultado = resultado.filter(t => t.completa);
    }

    if (filtroTagAtual !== 'todas') {
        resultado = resultado.filter(t => (t.tag || 'sem-categoria') === filtroTagAtual);
    }

    return resultado;
}

botoesFiltroStatus.forEach((botao) => {
    botao.addEventListener('click', () => {
        filtroAtual = botao.dataset.status;
        botoesFiltroStatus.forEach(b => b.classList.remove('ativo'));
        botao.classList.add('ativo');
        atualizarVisualizacao();
    });
});

botoesFiltroTag.forEach((botao) => {
    botao.addEventListener('click', () => {
        filtroTagAtual = botao.dataset.tag;
        botoesFiltroTag.forEach(b => b.classList.remove('ativo'));
        botao.classList.add('ativo');
        atualizarVisualizacao();
    });
});

// ============ CONTADOR ============
function atualizarContador(tarefas) {
    const pendentes = tarefas.filter(t => !t.completa).length;
    contador.textContent = `${pendentes} pendente(s) de ${tarefas.length} tarefa(s)`;
}

// ============ TEMA (MODO ESCURO) ============
function aplicarTemaSalvo() {
    const temaSalvo = localStorage.getItem('tema') || 'claro';
    document.documentElement.dataset.tema = temaSalvo;
    btnTema.textContent = temaSalvo === 'escuro' ? '☀️ Modo Claro' : '🌙 Modo Escuro';
}

btnTema.addEventListener('click', () => {
    const temaAtual = document.documentElement.dataset.tema;
    const novoTema = temaAtual === 'escuro' ? 'claro' : 'escuro';
    document.documentElement.dataset.tema = novoTema;
    localStorage.setItem('tema', novoTema);
    btnTema.textContent = novoTema === 'escuro' ? '☀️ Modo Claro' : '🌙 Modo Escuro';
});

// ============ ALTERNAR VISUALIZAÇÃO ============
btnAgrupar.addEventListener('click', () => {
    modoAgrupado = !modoAgrupado;
    lista.style.display = modoAgrupado ? 'none' : 'block';
    listaAgrupada.style.display = modoAgrupado ? 'block' : 'none';
    btnAgrupar.textContent = modoAgrupado ? '📋 Lista Normal' : '📁 Agrupar por Categoria';
    atualizarVisualizacao();
});

// Função central: sempre chame esta ao invés de renderizarLista/renderizarAgrupado diretamente
function atualizarVisualizacao() {
    if (modoAgrupado) {
        renderizarAgrupado();
    } else {
        renderizarLista();
    }
}

// ============ CRIAR ITEM (função compartilhada) ============
function criarItemTarefa(tarefa, indiceReal) {
    const li = document.createElement('li');
    li.dataset.indice = indiceReal;
    li.draggable = true;
    li.classList.add('entrando');
    if (tarefa.completa) li.classList.add('completa');

    const spanTexto = document.createElement('span');
    spanTexto.textContent = tarefa.texto;
    spanTexto.classList.add('texto-tarefa');
    li.appendChild(spanTexto);

    if (tarefa.tag) {
        const spanTag = document.createElement('span');
        spanTag.textContent = tarefa.tag;
        spanTag.classList.add('tag', `tag-${tarefa.tag}`);
        li.appendChild(spanTag);
    }

    const btnRemover = document.createElement('button');
    btnRemover.textContent = 'Remover';
    btnRemover.classList.add('remover');
    li.appendChild(btnRemover);

    return li;
}

// ============ RENDERIZAR LISTA NORMAL ============
function renderizarLista() {
    lista.innerHTML = '';
    const tarefas = obterTarefas();
    const tarefasFiltradas = filtrarTarefas(tarefas);

    tarefasFiltradas.forEach((tarefa) => {
        const indiceReal = tarefas.indexOf(tarefa);
        const li = criarItemTarefa(tarefa, indiceReal);
        lista.appendChild(li);
        requestAnimationFrame(() => li.classList.remove('entrando'));
    });

    atualizarContador(tarefas);
}

// ============ RENDERIZAR AGRUPADO ============
function renderizarAgrupado() {
    listaAgrupada.innerHTML = '';
    const tarefas = obterTarefas();
    const tarefasFiltradas = filtrarTarefas(tarefas);

    CATEGORIAS.forEach((categoria) => {
        const tarefasDaCategoria = tarefasFiltradas.filter(t => (t.tag || 'sem-categoria') === categoria);
        if (tarefasDaCategoria.length === 0) return;

        const divGrupo = document.createElement('div');
        divGrupo.classList.add('grupo-categoria');

        const titulo = document.createElement('h3');
        titulo.textContent = NOMES_CATEGORIAS[categoria];

        const spanContador = document.createElement('span');
        spanContador.classList.add('contador-grupo');
        spanContador.textContent = `(${tarefasDaCategoria.length})`;
        titulo.appendChild(spanContador);
        divGrupo.appendChild(titulo);

        const ul = document.createElement('ul');
        tarefasDaCategoria.forEach((tarefa) => {
            const indiceReal = tarefas.indexOf(tarefa);
            const li = criarItemTarefa(tarefa, indiceReal);
            ul.appendChild(li);
            requestAnimationFrame(() => li.classList.remove('entrando')); // ✅ correção aqui
        });

        divGrupo.appendChild(ul);
        listaAgrupada.appendChild(divGrupo);
    });

    if (listaAgrupada.children.length === 0) {
        listaAgrupada.innerHTML = '<p>Nenhuma tarefa encontrada.</p>';
    }

    atualizarContador(tarefas);
}


// ============ ADICIONAR TAREFA ============
form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const texto = input.value.trim();
    const tag = selectTag.value;
    if (texto === '') return;

    const tarefas = obterTarefas();
    tarefas.push({ texto, completa: false, tag });
    salvarTarefas(tarefas);

    input.value = '';
    selectTag.value = '';
    atualizarVisualizacao();
});

// ============ AÇÕES: TOGGLE E REMOVER (evento delegado, funciona nas duas listas) ============
function configurarEventosLista(container) {
    let timeoutClique = null;

    container.addEventListener('click', (evento) => {
        const li = evento.target.closest('li');
        if (!li) return;

        const indice = Number(li.dataset.indice);

        if (evento.target.classList.contains('remover')) {
            const tarefas = obterTarefas();
            tarefas.splice(indice, 1);
            salvarTarefas(tarefas);
            atualizarVisualizacao();
            return;
        }

        // Adia o toggle para dar chance ao dblclick de cancelar
        clearTimeout(timeoutClique);
        timeoutClique = setTimeout(() => {
            const tarefas = obterTarefas();
            tarefas[indice].completa = !tarefas[indice].completa;
            salvarTarefas(tarefas);
            atualizarVisualizacao();
        }, 250);
    });

    container.addEventListener('dblclick', (evento) => {
        clearTimeout(timeoutClique); // cancela o toggle pendente

        const spanTexto = evento.target.closest('.texto-tarefa');
        if (!spanTexto) return;

        const li = spanTexto.closest('li');
        const indice = Number(li.dataset.indice);
        const tarefas = obterTarefas();
        const tarefaAtual = tarefas[indice];

        const inputEdicao = document.createElement('input');
        inputEdicao.type = 'text';
        inputEdicao.value = tarefaAtual.texto;
        inputEdicao.classList.add('input-edicao');

        spanTexto.replaceWith(inputEdicao);
        inputEdicao.focus();

        function salvarEdicao() {
            const novoTexto = inputEdicao.value.trim();
            const tarefasAtualizadas = obterTarefas();
            if (novoTexto !== '') {
                tarefasAtualizadas[indice].texto = novoTexto;
                salvarTarefas(tarefasAtualizadas);
            }
            atualizarVisualizacao();
        }

        inputEdicao.addEventListener('blur', salvarEdicao, { once: true });
        inputEdicao.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') inputEdicao.blur();
            if (e.key === 'Escape') {
                inputEdicao.removeEventListener('blur', salvarEdicao);
                atualizarVisualizacao();
            }
        });
    });
}


configurarEventosLista(lista);
configurarEventosLista(listaAgrupada);

// ============ DRAG & DROP (apenas lista normal) ============
lista.addEventListener('dragstart', (evento) => {
    const li = evento.target.closest('li');
    if (li) evento.dataTransfer.setData('text/plain', li.dataset.indice);
});

lista.addEventListener('dragover', (evento) => evento.preventDefault());

lista.addEventListener('drop', (evento) => {
    evento.preventDefault();
    const liDestino = evento.target.closest('li');
    if (!liDestino) return;

    const indiceOrigem = Number(evento.dataTransfer.getData('text/plain'));
    const indiceDestino = Number(liDestino.dataset.indice);

    const tarefas = obterTarefas();
    const [itemMovido] = tarefas.splice(indiceOrigem, 1);
    tarefas.splice(indiceDestino, 0, itemMovido);

    salvarTarefas(tarefas);
    atualizarVisualizacao();
});

// ============ INICIALIZAÇÃO ============
aplicarTemaSalvo();
atualizarVisualizacao();
