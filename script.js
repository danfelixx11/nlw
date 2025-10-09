// Chave para identificar os dados salvos pela nossa aplicação no navegador.
const STORAGE_KEY = "prompts_storage"

// Estado para carregar os prompts salvos e exibir
const state = {
  prompts: [],
  selectedId: null,
}

// Seleção dos elementos editáveis e seus wrappers
const elements = {
  title: document.getElementById("prompt-title"),
  content: document.getElementById("prompt-content"),
  titleWrapper: document.getElementById("title-wrapper"),
  contentWrapper: document.getElementById("content-wrapper"),
  btnOpen: document.getElementById("btn-open"),
  btnCollapse: document.getElementById("btn-collapse"),
  sidebar: document.querySelector(".sidebar"),
  btnSave: document.getElementById("btn-save"),
  list: document.getElementById("prompt-list"),
  search: document.getElementById("search-input"),
  btnNew: document.getElementById("btn-new"),
  btnCopy: document.getElementById("btn-copy"),
}

/**
 * Verifica se o elemento editável possui conteúdo visível.
 * Se estiver vazio (após trim / remoção de quebras), adiciona a classe `is-empty` ao wrapper,
 * caso contrário remove a classe.
 *
 * @param {HTMLElement} element - elemento contenteditable (title ou content)
 * @param {HTMLElement} wrapper - wrapper que receberá a classe is-empty
 */
function updateEditableWrapperState(element, wrapper) {
  // Obtém o texto visível do elemento e remove espaços em branco e quebras
  const hasText = element.textContent.trim().length > 0
  wrapper.classList.toggle("is-empty", !hasText)
}

function openSidebar() {
  // use classes so responsive CSS can control layout
  elements.sidebar.classList.add("open")
  elements.sidebar.classList.remove("collapsed")
}

function closeSidebar() {
  elements.sidebar.classList.remove("open")
  elements.sidebar.classList.add("collapsed")
}

function updateAllEditableStates() {
  updateEditableWrapperState(elements.title, elements.titleWrapper)
  updateEditableWrapperState(elements.content, elements.contentWrapper)
}

function attachAllEditableHandlers() {
  if (elements.title) {
    elements.title.addEventListener("input", () => {
      updateEditableWrapperState(elements.title, elements.titleWrapper)
    })
  }

  if (elements.content) {
    elements.content.addEventListener("input", () => {
      updateEditableWrapperState(elements.content, elements.contentWrapper)
    })
  }
}

function save() {
  // Protege caso os elementos editáveis não estejam presentes no DOM
  if (!elements.title || !elements.content) {
    console.error("Elementos editáveis não encontrados: title/content")
    alert("Erro interno: elementos do formulário não encontrados.")
    return
  }

  const title = elements.title.textContent.trim()
  const content = elements.content.innerHTML.trim()
  const hasContent = elements.content.textContent.trim()

  if (!title || !hasContent) {
    alert("Título e conteúdo não podem estar vazios.")
    return
  }

  if (state.selectedId) {
    //Editando um prompt existente
    const existingPrompt = state.prompts.find((p) => p.id === state.selectedId)

    if (existingPrompt) {
      existingPrompt.title = title || "Sem título"
      existingPrompt.content = content || "Sem conteúdo"
    }
  } else {
    // Criando um novo prompt
    const newPrompt = {
      id: Date.now().toString(36),
      title,
      content,
    }
    state.prompts.unshift(newPrompt)
    state.selectedId = newPrompt.id
  }

  persist()
  // Atualiza a lista imediatamente para que o novo item apareça
  renderList("")
  alert("Prompt salvo com sucesso!")
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prompts))
  } catch (error) {
    console.log("Erro ao salvar no localStorage:", error)
  }
}

function load() {
  try {
    const storage = localStorage.getItem(STORAGE_KEY)
    // corrige uso de variável e protege contra valores inválidos
    state.prompts = storage ? JSON.parse(storage) : []
    state.selectedId = null
  } catch (error) {
    console.log("Erro ao carregar do localStorage:", error)
  }
}

function createPromptItem(prompt) {
  // remove tags HTML do conteúdo para exibir uma descrição curta
  const tmp = document.createElement("div")
  tmp.innerHTML = prompt.content || ""
  const textContent = (tmp.textContent || tmp.innerText || "").trim()
  const short =
    textContent.length > 60 ? textContent.slice(0, 57) + "..." : textContent

  return `
    <li class="prompt-item" data-id="${prompt.id}" data-action="select">
      <div class="prompt-item-left">
        <span class="prompt-item-title">${prompt.title}</span>
        <span class="prompt-item-description">${prompt.content}</span>
      </div>
      <button class="btn-icon" aria-label="Remover prompt" data-action="remove">
        <img src="assets/remove.svg" alt="Remover" class="icon icon-trash" />
      </button>
    </li>`
}

function renderList(filterText = "") {
  const filteredPrompts = state.prompts
    .filter((prompt) =>
      prompt.title.toLowerCase().includes(filterText.toLowerCase().trim())
    )
    .map((p) => createPromptItem(p))
    .join("")

  elements.list.innerHTML = filteredPrompts
}

function newPrompt() {
  state.selectedId = null
  elements.title.textContent = ""
  elements.content.textContent = ""
  updateAllEditableStates()
  elements.promptTitle.focus()
}

// Função: Copia o conteúdo selecionado para a área de transferência
function copySelected() {
  try {
    const content = elements?.content // Usa optional chaining para evitar erro caso 'elements' ou 'content' não existam

    if (!content || !content.innerText) {
      throw new Error("Nenhum conteúdo encontrado para copiar.")
    }

    navigator.clipboard
      .writeText(content.innerText)
      .then(() => alert("Conteúdo copiado para a área de transferência!"))
      .catch((err) =>
        console.error("Falha ao acessar a área de transferência:", err)
      )
  } catch (error) {
    console.error("Erro ao copiar para a área de transferência:", error)
  }
}

// Eventos

elements.btnSave.addEventListener("click", save)
elements.btnNew.addEventListener("click", newPrompt)
elements.btnCopy.addEventListener("click", copySelected)

elements.search.addEventListener("input", function (event) {
  renderList(event.target.value)
})

elements.list.addEventListener("click", function (event) {
  const removeBtn = event.target.closest("[data-action='remove']")
  const item = event.target.closest("[data-id]")

  if (!item) return

  const promptId = item.getAttribute("data-id")

  // Se clicou no botão remover, apaga o prompt
  if (removeBtn) {
    // Filtra o array removendo o prompt com o id selecionado
    state.prompts = state.prompts.filter((p) => p.id !== promptId)

    // Se o item removido era o selecionado, limpa a seleção e os campos
    if (state.selectedId === promptId) {
      state.selectedId = null
      if (elements.title) elements.title.textContent = ""
      if (elements.content) elements.content.innerHTML = ""
      updateAllEditableStates()
    }

    persist()
    renderList(elements.search ? elements.search.value : "")
    return
  }

  // Ao clicar no item (não no botão remover), seleciona e carrega para edição
  const prompt = state.prompts.find((p) => p.id === promptId)
  if (prompt) {
    state.selectedId = promptId
    if (elements.title) elements.title.textContent = prompt.title
    if (elements.content) elements.content.innerHTML = prompt.content
    updateAllEditableStates()
    // on small screens, after selecting an item, hide the sidebar to show main content
    // we detect mobile by checking if the sidebar has the computed transform (closed) or window width
    if (window.innerWidth <= 949) {
      closeSidebar()
    }
  }
})

function init() {
  load()
  renderList("")
  attachAllEditableHandlers()
  updateAllEditableStates()

  // don't manipulate inline styles here — rely on CSS media queries
  elements.btnOpen.addEventListener("click", openSidebar)
  elements.btnCollapse.addEventListener("click", closeSidebar)

  elements.sidebar.classList.remove("open")
  elements.sidebar.classList.remove("collapsed")
}

// Inicializa o comportamento quando o DOM estiver pronto
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init)
} else {
  init()
}
