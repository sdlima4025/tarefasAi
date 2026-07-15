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

function gerarId() {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizarTag(tag) {
    return tag === '' || tag == null ? 'sem-categoria' : tag;
}

function normalizarTarefa(tarefa) {
    return {
        ...tarefa,
        id: tarefa.id || gerarId(),
        texto: typeof tarefa.texto === 'string' ? tarefa.texto : '',
        completa: Boolean(tarefa.completa),
        tag: normalizarTag(tarefa.tag)
    };
}

// ============ PERSISTÊNCIA ============
function obterTarefas() {
    const tarefasSalvas = JSON.parse(localStorage.getItem('tarefas')) || [];
    return tarefasSalvas.map(normalizarTarefa);
}

function salvarTarefas(tarefas) {
    const tarefasNormalizadas = tarefas.map(normalizarTarefa);
    localStorage.setItem('tarefas', JSON.stringify(tarefasNormalizadas));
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
        resultado = resultado.filter(t => normalizarTag(t.tag) === filtroTagAtual);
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
function criarItemTarefa(tarefa) {
    const li = document.createElement('li');
    li.dataset.id = tarefa.id;
    li.draggable = true;
    li.classList.add('entrando');
    if (tarefa.completa) li.classList.add('completa');

    const spanTexto = document.createElement('span');
    spanTexto.textContent = tarefa.texto;
    spanTexto.classList.add('texto-tarefa');
    li.appendChild(spanTexto);

    const btnEditar = document.createElement('button');
    btnEditar.textContent = '✎';
    btnEditar.classList.add('editar');
    btnEditar.title = 'Editar tarefa';
    li.appendChild(btnEditar);

    const tagDaTarefa = normalizarTag(tarefa.tag);
    const spanTag = document.createElement('span');
    spanTag.textContent = NOMES_CATEGORIAS[tagDaTarefa];
    spanTag.classList.add('tag', `tag-${tagDaTarefa}`);
    li.appendChild(spanTag);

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
        const li = criarItemTarefa(tarefa);
        lista.appendChild(li);
        requestAnimationFrame(() => li.classList.remove('entrando'));
    });

    atualizarContador(tarefasFiltradas);
}

// ============ RENDERIZAR AGRUPADO ============
function renderizarAgrupado() {
    listaAgrupada.innerHTML = '';
    const tarefas = obterTarefas();
    const tarefasFiltradas = filtrarTarefas(tarefas);

    CATEGORIAS.forEach((categoria) => {
        const tarefasDaCategoria = tarefasFiltradas.filter(t => normalizarTag(t.tag) === categoria);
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
            const li = criarItemTarefa(tarefa);
            ul.appendChild(li);
            requestAnimationFrame(() => li.classList.remove('entrando'));
        });

        divGrupo.appendChild(ul);
        listaAgrupada.appendChild(divGrupo);
    });

    if (listaAgrupada.children.length === 0) {
        listaAgrupada.innerHTML = '<p>Nenhuma tarefa encontrada.</p>';
    }

    atualizarContador(tarefasFiltradas);
}

// ============ ADICIONAR TAREFA ============
form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const texto = input.value.trim();
    const tag = normalizarTag(selectTag.value);
    if (texto === '') return;

    const tarefas = obterTarefas();
    tarefas.push({ id: gerarId(), texto, completa: false, tag });
    salvarTarefas(tarefas);

    input.value = '';
    selectTag.value = '';
    atualizarVisualizacao();
});

// ============ AÇÕES: TOGGLE E REMOVER (evento delegado, funciona nas duas listas) ============
function encontrarIndicePorId(tarefas, id) {
    return tarefas.findIndex((tarefa) => tarefa.id === id);
}

function iniciarEdicaoTarefa(li) {
    const id = li.dataset.id;
    const tarefas = obterTarefas();
    const indice = encontrarIndicePorId(tarefas, id);

    if (indice < 0) return;

    const tarefaAtual = tarefas[indice];
    const spanTexto = li.querySelector('.texto-tarefa');
    if (!spanTexto) return;

    const inputEdicao = document.createElement('input');
    inputEdicao.type = 'text';
    inputEdicao.value = tarefaAtual.texto;
    inputEdicao.classList.add('input-edicao');
    inputEdicao.setAttribute('aria-label', 'Editar tarefa');

    spanTexto.replaceWith(inputEdicao);
    inputEdicao.focus();
    inputEdicao.select();

    function salvarEdicao() {
        const novoTexto = inputEdicao.value.trim();
        const tarefasAtualizadas = obterTarefas();
        const indiceAtual = encontrarIndicePorId(tarefasAtualizadas, id);

        if (indiceAtual >= 0 && novoTexto !== '') {
            tarefasAtualizadas[indiceAtual].texto = novoTexto;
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
}

function configurarEventosLista(container) {
    let timeoutClique = null;

    container.addEventListener('click', (evento) => {
        const li = evento.target.closest('li');
        if (!li) return;

        if (evento.target.closest('.editar')) {
            clearTimeout(timeoutClique);
            iniciarEdicaoTarefa(li);
            return;
        }

        if (evento.target.closest('.remover')) {
            const id = li.dataset.id;
            const tarefas = obterTarefas();
            const indice = encontrarIndicePorId(tarefas, id);

            if (indice >= 0) {
                tarefas.splice(indice, 1);
                salvarTarefas(tarefas);
                atualizarVisualizacao();
            }
            return;
        }

        clearTimeout(timeoutClique);
        timeoutClique = setTimeout(() => {
            const id = li.dataset.id;
            const tarefas = obterTarefas();
            const indice = encontrarIndicePorId(tarefas, id);

            if (indice >= 0) {
                tarefas[indice].completa = !tarefas[indice].completa;
                salvarTarefas(tarefas);
                atualizarVisualizacao();
            }
        }, 250);
    });

    container.addEventListener('dblclick', (evento) => {
        clearTimeout(timeoutClique);

        const spanTexto = evento.target.closest('.texto-tarefa');
        if (!spanTexto) return;

        iniciarEdicaoTarefa(spanTexto.closest('li'));
    });
}

function configurarDragAndDrop(container) {
    container.addEventListener('dragstart', (evento) => {
        const li = evento.target.closest('li');
        if (li) {
            evento.dataTransfer.effectAllowed = 'move';
            evento.dataTransfer.setData('text/plain', li.dataset.id);
            li.classList.add('dragging');
        }
    });

    container.addEventListener('dragover', (evento) => {
        evento.preventDefault();
        const liDestino = evento.target.closest('li');
        if (!liDestino) return;

        container.querySelectorAll('li.drag-over').forEach((item) => item.classList.remove('drag-over'));
        liDestino.classList.add('drag-over');
    });

    container.addEventListener('drop', (evento) => {
        evento.preventDefault();
        const liDestino = evento.target.closest('li');
        if (!liDestino) return;

        const idOrigem = evento.dataTransfer.getData('text/plain');
        const idDestino = liDestino.dataset.id;

        if (!idOrigem || !idDestino || idOrigem === idDestino) {
            container.querySelectorAll('li.drag-over').forEach((item) => item.classList.remove('drag-over'));
            return;
        }

        const tarefas = obterTarefas();
        const indiceOrigem = encontrarIndicePorId(tarefas, idOrigem);
        const indiceDestino = encontrarIndicePorId(tarefas, idDestino);

        if (indiceOrigem < 0 || indiceDestino < 0) return;

        const [itemMovido] = tarefas.splice(indiceOrigem, 1);
        const insertIndex = indiceOrigem < indiceDestino ? indiceDestino - 1 : indiceDestino;
        tarefas.splice(insertIndex, 0, itemMovido);

        salvarTarefas(tarefas);
        atualizarVisualizacao();

        container.querySelectorAll('li.drag-over').forEach((item) => item.classList.remove('drag-over'));
    });

    container.addEventListener('dragend', () => {
        container.querySelectorAll('li.drag-over, li.dragging').forEach((item) => item.classList.remove('drag-over', 'dragging'));
    });
}

configurarEventosLista(lista);
configurarEventosLista(listaAgrupada);
configurarDragAndDrop(lista);
configurarDragAndDrop(listaAgrupada);

// ============ INICIALIZAÇÃO ============
aplicarTemaSalvo();
atualizarVisualizacao();
