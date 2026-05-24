const campoSenha = document.getElementById("senha-numerica");
const botaoInsereSenha = document.getElementById("btn-insere-senha");
const canalSenha = "BroadcastChannel" in window ? new BroadcastChannel("chamador-senhas") : null;

function validarSenha(senha) {
    return /^\d{1,4}$/.test(senha) && Number(senha) > 0;
}

function carregarHistoricoSenhas() {
    try {
        const historicoSalvo = JSON.parse(localStorage.getItem("historicoSenhas") || "[]");

        if (Array.isArray(historicoSalvo)) {
            const historicoValido = historicoSalvo.filter(validarSenha);

            if (historicoValido.length > 0) {
                return historicoValido;
            }
        }
    } catch {}

    const senhaAtualSalva = localStorage.getItem("senhaAtual");
    return validarSenha(senhaAtualSalva) ? [senhaAtualSalva] : [];
}

function salvarSenha(senha) {
    const historicoSenhas = carregarHistoricoSenhas();
    const historicoAtualizado = [...historicoSenhas, senha].slice(-4);

    localStorage.setItem("senhaAtual", senha);
    localStorage.setItem("historicoSenhas", JSON.stringify(historicoAtualizado));
    canalSenha?.postMessage({
        senhaAtual: senha,
        historicoSenhas: historicoAtualizado
    });
}

function obterUltimasSenhasAnteriores() {
    const historicoSenhas = carregarHistoricoSenhas();

    return historicoSenhas.slice(-3);
}

function enviarSenha() {
    if (!validarSenha(campoSenha.value)) {
        alert("Digite uma senha numerica maior que 0 e com no maximo 4 digitos.");
        campoSenha.focus();
        return;
    }

    const senhaDigitada = campoSenha.value;
    const ultimasSenhasAnteriores = obterUltimasSenhasAnteriores();

    if (ultimasSenhasAnteriores.includes(senhaDigitada)) {
        alert("A senha atual nao pode ser igual a uma das 3 ultimas senhas anteriores.");
        campoSenha.focus();
        return;
    }

    salvarSenha(senhaDigitada);
    campoSenha.value = "";
    campoSenha.focus();

    console.log("Senha valida:", senhaDigitada);
}

if (campoSenha) {
    campoSenha.focus();

    campoSenha.addEventListener("input", () => {
        campoSenha.value = campoSenha.value.replace(/\D/g, "").slice(0, 4);
    });

    campoSenha.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            enviarSenha();
        }
    });
}

if (botaoInsereSenha && campoSenha) {
    botaoInsereSenha.addEventListener("click", enviarSenha);
}
