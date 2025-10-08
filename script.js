// Seleção dos elementos editáveis e seus wrappers
const elements = {
  title: document.getElementById("prompt-title"),
  content: document.getElementById("prompt-content"),
  titleWrapper: document.getElementById("title-wrapper"),
  contentWrapper: document.getElementById("content-wrapper"),
  btnOpen: document.getElementById("btn-open"),
  btnCollapse: document.getElementById("btn-collapse"),
  sidebar: document.querySelector(".sidebar"),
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
  elements.sidebar.style.display = "flex"
  elements.btnOpen.style.display = "none"
}

function closeSidebar() {
  elements.sidebar.style.display = "none"
  elements.btnOpen.style.display = "block"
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

function init() {
  attachAllEditableHandlers()
  updateAllEditableStates()

  elements.sidebar.style.display = ""
  elements.btnOpen.style.display = "none"

  elements.btnOpen.addEventListener("click", openSidebar)
  elements.btnCollapse.addEventListener("click", closeSidebar)
}

// Inicializa o comportamento quando o DOM estiver pronto
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init)
} else {
  init()
}
