const senhaAtual = document.getElementById("senha-atual");
const camposSenhasAnteriores = document.querySelectorAll(".senhas-anteriores .card p");
const canalSenha = "BroadcastChannel" in window ? new BroadcastChannel("chamador-senhas") : null;

function validarSenha(senha) {
    return /^\d{1,4}$/.test(senha) && Number(senha) > 0;
}

function carregarHistoricoSenhas() {
    try {
        const historicoSalvo = JSON.parse(localStorage.getItem("historicoSenhas") || "[]");

        if (Array.isArray(historicoSalvo)) {
            const historicoValido = historicoSalvo.filter(validarSenha).slice(-4);

            if (historicoValido.length > 0) {
                return historicoValido;
            }
        }
    } catch {}

    const senhaAtualSalva = localStorage.getItem("senhaAtual");
    return validarSenha(senhaAtualSalva) ? [senhaAtualSalva] : [];
}

function exibirSenha(senha) {
    if (!senhaAtual || !validarSenha(senha)) {
        return;
    }

    senhaAtual.textContent = senha;
}

function exibirSenhasAnteriores(historicoSenhas) {
    const senhasAnteriores = historicoSenhas.slice(0, -1).slice(-3);

    camposSenhasAnteriores.forEach((campoSenha, index) => {
        const senha = senhasAnteriores[index];
        const card = campoSenha.closest(".card");

        campoSenha.textContent = senha || "";

        if (card) {
            card.style.display = senha ? "" : "none";
        }
    });
}

function atualizarTela(historicoSenhas) {
    const historicoValido = Array.isArray(historicoSenhas)
        ? historicoSenhas.filter(validarSenha).slice(-4)
        : carregarHistoricoSenhas();
    const senhaMaisRecente = historicoValido[historicoValido.length - 1];

    exibirSenha(senhaMaisRecente);
    exibirSenhasAnteriores(historicoValido);
}

atualizarTela(carregarHistoricoSenhas());

window.addEventListener("storage", (event) => {
    if (event.key === "historicoSenhas") {
        atualizarTela(carregarHistoricoSenhas());
    }

    if (event.key === "senhaAtual") {
        exibirSenha(event.newValue);
    }
});

canalSenha?.addEventListener("message", (event) => {
    if (Array.isArray(event.data?.historicoSenhas)) {
        atualizarTela(event.data.historicoSenhas);
        return;
    }

    exibirSenha(event.data);
});
