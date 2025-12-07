/* app.js - Versão Final Consolidada: PWA, Busca, Supabase e WhatsApp Seguro */

// --- ATIVAÇÃO DO PWA (INSTALAÇÃO) ---
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(reg => console.log('Service Worker registrado:', reg.scope))
            .catch(err => console.log('Falha no Service Worker:', err));
    });
}

// --- CONFIGURAÇÃO SUPABASE ---
// ⚠️ COLE SUAS CHAVES AQUI
const SUPABASE_URL = 'https://xsjwfbircwncntidfftr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_VhgleRjOUwOmcZhaIH69SQ_hniJlx8n';

if (SUPABASE_URL.includes('SUA_URL')) alert("⚠️ Configure as chaves do Supabase no app.js!");

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let bancoPropostas = [];
let bancoImoveis = [];

// --- INICIALIZAÇÃO INTELIGENTE ---
document.addEventListener('DOMContentLoaded', async () => {
    // Feedback visual
    const inputBusca = document.getElementById('imovelInput');
    if(inputBusca) inputBusca.placeholder = "⏳ Carregando...";

    await carregarDadosNuvem();

    if(inputBusca) inputBusca.placeholder = "Digite cód ou nome...";

    // Roteamento
    if (document.getElementById('formCadastro')) {
        // TELA CORRETOR
        carregarDadosCorretorLocal(); 
        popularDropdownImoveis(); 
        renderizarMeusProcessos();
        atualizarRegrasFormulario();
        
        // Link cadastro manual se não existir
        const cardCheck = document.querySelector('#check-imovel .card');
        if(cardCheck && !document.getElementById('btnManualLink')) {
             const divBtn = document.createElement('div');
             divBtn.id = 'btnManualLink';
             divBtn.style.marginTop = '15px';
             divBtn.style.textAlign = 'center';
             divBtn.innerHTML = `<a href="#" onclick="abrirCadastroManual(event)" style="color:#007bff; text-decoration:underline; font-size:0.9rem;">📝 Não encontrou? Cadastrar Imóvel Novo</a>`;
             cardCheck.appendChild(divBtn);
        }
    } 
    else if (document.getElementById('listaAnalises')) {
        // TELA SEGUROS
        const analista = localStorage.getItem('ribera_analista_nome');
        if(analista) document.getElementById('nomeAnalista').value = analista;
        renderizarPainelSeguros();
    } 
    else if (document.getElementById('listaDisponiveis')) { 
        // TELA ADMIN
        renderizarPainelAdmin();
    }
});

// --- CONEXÃO ---
async function carregarDadosNuvem() {
    try {
        const { data: p } = await supabase.from('propostas').select('*').order('created_at', { ascending: true }); // Fila justa
        bancoPropostas = p || [];
        const { data: i } = await supabase.from('imoveis').select('*');
        bancoImoveis = i || [];
    } catch (e) { console.error(e); }
}

function carregarDadosCorretorLocal() {
    const nome = localStorage.getItem('ribera_corretor_nome');
    const zap = localStorage.getItem('ribera_corretor_zap');
    if (nome) document.getElementById('nomeCorretor').value = nome;
    if (zap) document.getElementById('zapCorretor').value = zap;
}

// --- BUSCA E CADASTRO MANUAL ---
function popularDropdownImoveis() {
    const datalist = document.getElementById('listaImoveis');
    if (!datalist) return;
    datalist.innerHTML = ''; 
    bancoImoveis.forEach(imovel => {
        const option = document.createElement('option');
        option.value = `${imovel.codigo} - ${imovel.endereco}`;
        datalist.appendChild(option);
    });
}
function extrairCodigo(textoInput) { if (!textoInput) return ""; return textoInput.split(' - ')[0].trim(); }

function abrirCadastroManual(e) {
    if(e) e.preventDefault();
    const area = document.getElementById('resultadoFila');
    if (!area) return;
    area.style.display = 'block';
    area.innerHTML = `
        <div style="padding:15px; border:1px solid #ccc; background-color:#f9f9f9; border-radius:5px; margin-top:10px;">
            <strong style="color:#333; display:block; margin-bottom:10px;">📝 Cadastro Rápido</strong>
            <div style="display:grid; gap:10px; text-align:left;">
                <input type="text" id="novoCodigo" placeholder="CÓDIGO (Ex: 9090)" style="width:100%; padding:8px;">
                <input type="text" id="novoEndereco" placeholder="Endereço" style="width:100%; padding:8px;">
                <div style="display:flex; gap:5px;">
                    <input type="text" id="novoCep" placeholder="CEP" style="width:50%; padding:8px;">
                    <select id="novoTipo" style="width:50%; padding:8px;"><option>Apartamento</option><option>Casa</option><option>Sala</option><option>Galpão</option></select>
                </div>
                <div style="display:flex; gap:5px;">
                    <input type="text" id="novoAluguel" placeholder="Aluguel (R$)" style="width:33%; padding:8px;">
                    <input type="text" id="novoIptu" placeholder="IPTU" style="width:33%; padding:8px;">
                    <input type="text" id="novoCond" placeholder="Cond." style="width:33%; padding:8px;">
                </div>
                <button onclick="cadastrarImovelManual()" style="background:#28a745; color:white; border:none; padding:10px; cursor:pointer;">💾 Salvar</button>
            </div>
        </div>`;
}

async function cadastrarImovelManual(codParam) {
    let codigo = codParam || document.getElementById('novoCodigo').value;
    const end = document.getElementById('novoEndereco').value;
    const aluguel = document.getElementById('novoAluguel').value;
    if(!codigo || !end || !aluguel) { alert("Preencha Código, Endereço e Valor."); return; }

    const { error } = await supabase.from('imoveis').insert({
        codigo: codigo, endereco: end, cep: document.getElementById('novoCep').value,
        tipo: document.getElementById('novoTipo').value, modalidade: 'Cadastro Manual',
        valor_aluguel: aluguel, valor_iptu: document.getElementById('novoIptu').value,
        valor_condominio: document.getElementById('novoCond').value, status: 'disponivel'
    });

    if(error) alert("Erro: " + error.message);
    else {
        alert("Cadastrado!");
        document.getElementById('imovelInput').value = `${codigo} - ${end}`;
        await carregarDadosNuvem();
        popularDropdownImoveis();
        verificarFila();
    }
}

// --- VERIFICAÇÃO ---
async function verificarFila() {
    const inputTexto = document.getElementById('imovelInput').value;
    const codigoReal = extrairCodigo(inputTexto); 
    const areaResultado = document.getElementById('resultadoFila');
    if (!codigoReal || !areaResultado) return; 

    await carregarDadosNuvem(); 
    const imovel = bancoImoveis.find(i => i.codigo === codigoReal);

    areaResultado.style.display = 'block';
    if (!imovel) {
        areaResultado.innerHTML = `<div style="padding:10px; border:1px solid #ffc107; background:#fffdf5; border-radius:5px;">⚠️ Não encontrado.<br><button onclick="cadastrarImovelManual('${codigoReal}')" style="margin-top:5px;">Cadastrar ${codigoReal}?</button></div>`;
        return;
    }
    
    let statusText = "✅ Disponível";
    let color = "#d4edda";
    if (imovel.status === 'reservado') { statusText = "⛔ RESERVADO"; color = "#f8d7da"; }
    if (imovel.status === 'visita_agendada') { statusText = "📅 Visita Agendada"; color = "#cce5ff"; }
    if (imovel.status === 'biometria_realizada') { statusText = "🔒 Biometria Realizada"; color = "#d1ecf1"; }
    if (imovel.status === 'alugado') { statusText = "🔑 ALUGADO"; color = "#ddd"; } 
    if (imovel.status === 'em_analise') { statusText = "⏳ Em Análise"; color = "#fff3cd"; }

    areaResultado.innerHTML = `<div style="background:${color}; padding:10px; border-radius:5px;"><strong>${statusText}</strong><br>${imovel.endereco}<br><small>💰 ${imovel.valor_aluguel}</small></div>`;
}

// --- ENVIO CORRETOR ---
async function enviarProposta() {
    const nomeCorretor = document.getElementById('nomeCorretor').value;
    const zapCorretor = document.getElementById('zapCorretor').value;
    const inputTexto = document.getElementById('imovelInput').value;
    const imovelCod = extrairCodigo(inputTexto);
    const tipoImovel = document.getElementById('tipoImovel').value;
    const tipoPessoa = document.getElementById('tipoPessoa').value;

    if(!nomeCorretor || !zapCorretor || !imovelCod) { alert("Preencha todos os dados."); return; }

    const cards = document.querySelectorAll('.proponente-card');
    let listaPessoas = [];
    cards.forEach((card, index) => {
        const nome = card.querySelector('.inputNome').value;
        const doc = card.querySelector('.inputDoc').value;
        const cel = card.querySelector('.inputCel').value;
        const email = card.querySelector('.inputEmail').value;
        if(nome && doc) listaPessoas.push({ nome, doc, cel, email, papel: index === 0 ? "Titular" : "Componente" });
    });

    if(listaPessoas.length === 0) { alert("Preencha os dados."); return; }

    const conflito = bancoPropostas.find(p => p.imovel === imovelCod && !['cancelado', 'reprovado', 'concluido_alugado', 'cancelado_alugado'].includes(p.status));
    if (conflito) { if (!confirm(`⚠️ IMÓVEL EM TRATATIVA!\nO corretor ${conflito.nome_corretor} já iniciou um processo.\nDeseja cadastrar como RESERVA?`)) return; }

    localStorage.setItem('ribera_corretor_nome', nomeCorretor);
    localStorage.setItem('ribera_corretor_zap', zapCorretor);

    const btn = document.querySelector('button.btn-primary');
    btn.innerText = "⏳ Enviando..."; btn.disabled = true;

    const imovelDados = bancoImoveis.find(i => i.codigo === imovelCod) || {};
    const dadosImovelSnapshot = {
        ref: imovelCod,
        endereco: imovelDados.endereco || "Não inf.",
        cep: imovelDados.cep || "Não inf.",
        tipo: imovelDados.tipo || tipoImovel,
        modalidade: imovelDados.modalidade || tipoImovel,
        aluguel: imovelDados.valor_aluguel || "Não inf.",
        iptu: imovelDados.valor_iptu || "-",
        condominio: imovelDados.valor_condominio || "-"
    };

    const titular = listaPessoas[0];
    const outrosNomes = listaPessoas.length > 1 ? ` + ${listaPessoas.length - 1}` : "";

    const { error } = await supabase.from('propostas').insert({
        cliente: titular.nome + outrosNomes,
        whatsapp_corretor: zapCorretor,
        nome_corretor: nomeCorretor,
        tipo_pessoa: tipoPessoa,
        cpf_cnpj: titular.doc,
        imovel: imovelCod,
        tipo_imovel: tipoImovel,
        corretor_id: zapCorretor,
        status: 'aguardando_analise',
        dados_detalhados: listaPessoas,
        dados_imovel_snapshot: dadosImovelSnapshot
    });

    if (error) { alert("Erro: " + error.message); btn.disabled = false; return; }

    if (imovelDados.status === 'disponivel') {
        await supabase.from('imoveis').update({ status: 'em_analise' }).eq('codigo', imovelCod);
    }

    let textoPessoas = "";
    listaPessoas.forEach(p => { textoPessoas += `\n👤 *${p.papel}:* ${p.nome}\n📄 ${p.doc}\n📱 ${p.cel}\n📧 ${p.email}`; });
    const textoZap = `*NOVA ANÁLISE (${tipoImovel})* 🚀\n👤 Solicitante: ${nomeCorretor}\n🏠 Imóvel: ${imovelCod}\n💰 Aluguel: ${dadosImovelSnapshot.aluguel}\n----------------${textoPessoas}`;
    const linkZap = `https://api.whatsapp.com/send?phone=5515996367478&text=${encodeURIComponent(textoZap)}`;

    // Abertura Segura do WhatsApp
    const janela = window.open(linkZap, '_blank');
    if (!janela || janela.closed || typeof janela.closed == 'undefined') window.location.href = linkZap;

    document.getElementById('formCadastro').parentElement.innerHTML = `
        <div style="text-align:center; padding:30px;"><h3 style="color:#28a745;">✅ Enviado!</h3><a href="${linkZap}" target="_blank" style="display:block; background:#25D366; color:white; padding:15px; margin:20px 0; border-radius:8px; text-decoration:none; font-weight:bold;">👉 ABRIR WHATSAPP</a><button onclick="location.reload()" style="background:none; border:none; text-decoration:underline;">Novo Cadastro</button></div>`;
    carregarDadosNuvem();
}

// --- 🖨️ GERADOR DE PDF PROFISSIONAL ---
function gerarFichaPDF(idProposta) {
    const proposta = bancoPropostas.find(p => p.id === idProposta);
    if (!proposta) return;

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const imovel = proposta.dados_imovel_snapshot || {};
    const pessoas = proposta.dados_detalhados || [];

    const logoImg = document.getElementById('logoParaPdf');
    if (logoImg) {
        try { doc.addImage(logoImg, 'PNG', 15, 10, 40, 20); } catch(e) {}
    } else {
        doc.setFontSize(22); doc.text("RIBERA", 15, 25);
    }
    
    doc.setFontSize(8); doc.setTextColor(80);
    doc.text("RIBERA NEGÓCIOS IMOBILIÁRIOS LTDA", 120, 15);
    doc.text("Coronel Nogueira Padilha, 839", 120, 19);
    doc.text("CRECI 22720-J | Tel: (15) 3232-1545", 120, 23);
    doc.text("site: www.riberaimoveis.com.br", 120, 27);

    doc.setFontSize(18); doc.setTextColor(0); doc.setFont("helvetica", "bold");
    doc.text("FICHA DO IMÓVEL / ANÁLISE", 15, 45);

    doc.setFontSize(10); doc.setFont("helvetica", "normal");
    const dataHoje = new Date().toLocaleDateString('pt-BR');
    doc.text(`Emissão: ${dataHoje}`, 160, 45);
    doc.setLineWidth(0.5); doc.line(15, 50, 195, 50);

    let y = 60;
    doc.setFontSize(14); doc.setTextColor(200, 0, 0); 
    doc.text(`Ref. ${proposta.imovel}`, 15, y);
    doc.setTextColor(0); 
    y += 10;
    doc.setFontSize(12); doc.setFont("helvetica", "bold");
    doc.text(`${imovel.tipo} - ${imovel.modalidade}`, 15, y);
    y += 7;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10);
    doc.text(`Endereço: ${imovel.endereco}`, 15, y);
    y += 5;
    doc.text(`CEP: ${imovel.cep}`, 15, y);

    y += 10;
    doc.setFillColor(245, 245, 245); doc.rect(15, y, 180, 20, 'F'); 
    doc.setFont("helvetica", "bold");
    doc.text(`Locação:`, 20, y+8);       doc.text(`${imovel.aluguel}`, 20, y+15);
    doc.text(`IPTU:`, 70, y+8);          doc.text(`${imovel.iptu}`, 70, y+15);
    doc.text(`Condomínio:`, 120, y+8);   doc.text(`${imovel.condominio}`, 120, y+15);
    doc.text("Total:", 160, y+8);        doc.text("(A calcular)", 160, y+15);

    y += 35;

    doc.setFontSize(14); doc.setTextColor(200, 0, 0);
    doc.text("DADOS DOS PROPONENTES", 15, y);
    doc.setTextColor(0);
    y += 10;

    pessoas.forEach((p, idx) => {
        if(y > 260) { doc.addPage(); y = 20; } 
        doc.setDrawColor(200); doc.line(15, y, 195, y); y += 5;
        doc.setFont("helvetica", "bold"); doc.setFontSize(11);
        doc.text(`${idx+1}. ${p.nome} (${p.papel})`, 15, y); y += 6;
        doc.setFont("helvetica", "normal"); doc.setFontSize(10);
        doc.text(`CPF/CNPJ: ${p.doc}`, 15, y); 
        doc.text(`Celular: ${p.cel}`, 80, y);
        y += 5;
        doc.text(`E-mail: ${p.email}`, 15, y);
        y += 10;
    });

    doc.setFontSize(8); doc.setTextColor(150);
    doc.text("Documento gerado eletronicamente - Ribera Hub.", 15, 285);
    doc.save(`Ficha_${proposta.imovel}_${proposta.cliente}.pdf`);
}

// --- RENDERIZAÇÃO ADMIN ---
function renderizarPainelAdmin() {
    const cols = {
        disponivel: document.getElementById('listaDisponiveis'),
        visita: document.getElementById('listaVisita'),
        analise: document.getElementById('listaAnalise'),
        aprovado: document.getElementById('listaAprovados'),
        alugado: document.getElementById('listaAlugados')
    };
    for(let k in cols) if(cols[k]) cols[k].innerHTML = '';

    bancoImoveis.forEach(imovel => {
        if(imovel.status === 'disponivel' || !imovel.status) { 
            if(cols.disponivel) cols.disponivel.innerHTML += criarCardImovel(imovel, 'alugar'); 
        } else if (imovel.status === 'alugado') { 
            if(cols.alugado) cols.alugado.innerHTML += criarCardImovel(imovel, 'regressar'); 
        }
    });

    bancoPropostas.forEach(p => {
        if(p.status === 'visita_agendada') {
            if(cols.visita) cols.visita.innerHTML += criarCardProposta(p);
        }
        else if (p.status === 'aguardando_analise' || p.status === 'em_analise' || p.status === 'biometria_enviada') {
            if(cols.analise) cols.analise.innerHTML += criarCardProposta(p);
        }
        else if (p.status === 'aprovado_locacao' || p.status === 'biometria_realizada' || p.status === 'em_contrato' || p.status === 'RESERVADO') {
            if(cols.aprovado) cols.aprovado.innerHTML += criarCardProposta(p, true);
        }
    });

    for(let k in cols) if(cols[k]) document.getElementById(`count-${k}`).innerText = cols[k].children.length;
}

function criarCardImovel(imovel, tipoAcao) {
    let btn = '';
    if (tipoAcao === 'alugar') {
        btn = `<button class="btn-mini btn-green" onclick="adminMarcarAlugadoDireto('${imovel.codigo}')">🔑 Marcar Alugado</button>`;
    } else if (tipoAcao === 'regressar') {
        btn = `<button class="btn-mini btn-yellow" onclick="adminRegressarDisponivel('${imovel.codigo}')" style="background-color:#ffc107; color:black;">↩️ Tornar Disponível</button>`;
    }
    return `<div class="card-mini"><strong>${imovel.codigo}</strong><span class="tag-tipo">${imovel.tipo}</span><br>${imovel.endereco}<br>${btn}</div>`;
}

function criarCardProposta(p, podeAlugar = false) {
    const zap = `https://api.whatsapp.com/send?phone=55${p.whatsapp_corretor.replace(/\D/g, '')}`;
    let btn = podeAlugar ? `<button class="btn-mini btn-green" onclick="marcarAlugado('${p.imovel}', ${p.id})">🔑 Finalizar / Alugado</button>` : '';
    let btnPdf = `<button class="btn-mini btn-pdf" onclick="gerarFichaPDF(${p.id})">🖨️ Imprimir Ficha / PDF</button>`;
    let extra = p.status === 'biometria_realizada' ? '<br><span style="color:green; font-weight:bold;">✅ Biometria OK</span>' : '';
    return `<div class="card-mini"><strong>${p.cliente}</strong>Imóvel: ${p.imovel}<br>Corretor: <a href="${zap}" target="_blank">${p.nome_corretor}</a><br><small>${formataStatus(p.status)}</small>${extra}${btnPdf}${btn}</div>`;
}

// --- AÇÕES ADMIN ---
async function adminRegressarDisponivel(codImovel) {
    if(confirm(`Tem certeza? O imóvel ${codImovel} voltará para DISPONÍVEIS.`)) {
        await supabase.from('imoveis').update({ status: 'disponivel' }).eq('codigo', codImovel);
        alert("Imóvel agora está DISPONÍVEL novamente!");
        await carregarDadosNuvem();
        renderizarPainelAdmin();
    }
}

async function adminMarcarAlugadoDireto(codImovel) {
    if(confirm(`Marcar imóvel ${codImovel} como ALUGADO?`)) {
        await supabase.from('imoveis').update({ status: 'alugado' }).eq('codigo', codImovel);
        await gerenciarConflitoAluguel(codImovel, -1);
        alert("Imóvel atualizado para ALUGADO!");
        await carregarDadosNuvem();
        renderizarPainelAdmin();
    }
}

async function marcarAlugado(codImovel, idProposta) {
    if(confirm("Confirmar locação e finalizar contrato?")) {
        await supabase.from('imoveis').update({ status: 'alugado' }).eq('codigo', codImovel);
        await supabase.from('propostas').update({ status: 'concluido_alugado' }).eq('id', idProposta);
        await gerenciarConflitoAluguel(codImovel, idProposta);
        alert("🎉 Processo finalizado com sucesso!");
        await carregarDadosNuvem();
        renderizarPainelAdmin();
    }
}

async function gerenciarConflitoAluguel(codImovel, idVencedor) {
    await carregarDadosNuvem();
    const concorrentes = bancoPropostas.filter(p => p.imovel === codImovel && p.id !== idVencedor && !['cancelado', 'reprovado', 'concluido_alugado', 'cancelado_alugado'].includes(p.status));
    if (concorrentes.length > 0) {
        let htmlAvisos = `<div style="position:fixed; top:20%; left:50%; transform:translate(-50%, -50%); background:white; padding:20px; border:3px solid #ff9800; box-shadow:0 0 50px rgba(0,0,0,0.5); z-index:9999; text-align:center; border-radius:8px; min-width:300px;"><h3 style="color:#e65100;">⚠️ Reservas Canceladas!</h3><p>Avise os corretores:</p>`;
        for (let p of concorrentes) {
            await supabase.from('propostas').update({ status: 'cancelado_alugado' }).eq('id', p.id);
            const msg = `Olá ${p.nome_corretor}, o imóvel REF ${p.imovel} foi alugado.`;
            const link = `https://api.whatsapp.com/send?phone=55${p.whatsapp_corretor.replace(/\D/g, '')}&text=${encodeURIComponent(msg)}`;
            htmlAvisos += `<a href="${link}" target="_blank" style="display:block; background:#25D366; color:white; padding:10px; margin-bottom:5px; border-radius:4px; text-decoration:none;">📢 Avisar ${p.nome_corretor}</a>`;
        }
        htmlAvisos += `<button onclick="this.parentElement.remove()" style="margin-top:15px; padding:8px 20px;">Fechar</button></div>`;
        document.body.insertAdjacentHTML('beforeend', htmlAvisos);
    }
}

// --- OUTRAS AÇÕES ---
function renderizarMeusProcessos() { /* Mantido */
    const container = document.getElementById('listaProcessos'); if(!container) return;
    const zapMeu = document.getElementById('zapCorretor') ? document.getElementById('zapCorretor').value : '';
    const meus = bancoPropostas.filter(p => p.whatsapp_corretor === zapMeu);
    container.innerHTML = meus.length ? '' : '<p style="text-align:center; color:#999;">Nenhum processo.</p>';
    meus.forEach(p => {
        let html = `<div style="border:1px solid #ddd; padding:10px; border-radius:8px; margin-bottom:10px; background-color:white;"><div style="font-weight:bold;">${p.cliente}</div><div style="font-size:0.8rem; color:#666;">REF: ${p.imovel} | ${formataStatus(p.status)}</div>`;
        if(p.status === 'aprovado_locacao') {
            html += `<div style="background:#e8f5e9; padding:8px; margin:8px 0; border-radius:4px; border-left:4px solid green; font-size:0.9rem;">✅ <strong>Aprovado!</strong><br>${p.seguradora} - ${p.valor_seguro}</div><div style="display:flex; flex-direction:column; gap:5px; margin-top:10px;"><button onclick="acaoCorretor(${p.id}, 'visita', '${p.imovel}')" style="background:#17a2b8; color:white; border:none; padding:10px; border-radius:4px;">📅 Agendar Visita</button><button onclick="acaoCorretor(${p.id}, 'biometria', '${p.imovel}')" style="background:#007bff; color:white; border:none; padding:10px; border-radius:4px;">👆 Enviar Biometria</button><button onclick="acaoCorretor(${p.id}, 'descartar', '${p.imovel}')" style="background:#dc3545; color:white; border:none; padding:10px; border-radius:4px;">❌ Descartar</button></div>`;
        } else if (p.status === 'biometria_enviada') { html += `<div style="background:#fff3cd; color:#856404; padding:5px; border-radius:4px; margin-top:5px;">⏳ Biometria enviada.</div>`;
        } else if (p.status === 'biometria_realizada') { html += `<div style="background:#d4edda; color:#155724; padding:5px; border-radius:4px; margin-top:5px;">✅ <strong>Biometria Realizada!</strong></div>`; }
        html += `</div>`; container.innerHTML += html;
    });
}
function renderizarPainelSeguros() { /* Mantido */
    const container = document.getElementById('listaAnalises'); if (!container) return; 
    const pendentes = bancoPropostas.filter(p => p.status === 'aguardando_analise' || p.status === 'biometria_enviada');
    container.innerHTML = pendentes.length ? '' : '<p style="text-align:center; color:#999;">Tudo limpo!</p>';
    pendentes.forEach(item => {
        let listaNomes = item.cliente;
        if (item.dados_detalhados) { listaNomes = ""; item.dados_detalhados.forEach(d => { listaNomes += `<div style="font-size:0.8rem; border-bottom:1px solid #eee; padding:2px;">👤 ${d.nome} (${d.doc})</div>`; }); }
        const iData = item.dados_imovel_snapshot || { aluguel: '-', iptu: '-', condominio: '-', cep: '-' };
        let header = item.status === 'biometria_enviada' ? `<div style="background:#fff3cd; color:#856404; padding:5px; border-radius:4px; margin-bottom:10px; font-weight:bold;">👆 BIOMETRIA ENVIADA</div>` : "";
        container.innerHTML += `<div class="card-analise" id="card-${item.id}">${header}<h3>${item.tipo_imovel} - REF: ${item.imovel}</h3><div style="background:#e3f2fd; padding:8px; border-radius:5px; margin-bottom:10px; font-size:0.85rem;">💰 Aluguel: ${iData.aluguel} | IPTU: ${iData.iptu}</div><div style="margin-bottom:10px;">${listaNomes}</div><p style="font-size:0.8rem;">Corretor: ${item.nome_corretor}</p><div id="acoes-${item.id}" class="btn-group">${item.status === 'biometria_enviada' ? `<button onclick="finalizarAnalise(${item.id}, '${item.imovel}')" style="background:#28a745; color:white; border:none; padding:10px; width:100%; border-radius:4px;">✅ Validar</button>` : `<button class="btn-reprovar" onclick="processarAnalise(${item.id}, 'reprovado')">🔴 Inviável</button><button class="btn-aprovar" onclick="processarAnalise(${item.id}, 'aprovado')">🟢 Viável</button>`}</div></div>`;
    });
}
async function processarAnalise(id, decisao) { /* Mantido */
    const proposta = bancoPropostas.find(p => p.id === id);
    const nomeAnalista = document.getElementById('nomeAnalista') ? document.getElementById('nomeAnalista').value : 'Analista';
    const zapLimpo = proposta.whatsapp_corretor.replace(/\D/g, '');
    if (decisao === 'reprovado') {
        const motivo = prompt("Motivo:"); if(!motivo) return;
        await supabase.from('propostas').update({ status: 'reprovado', analista_seguros: nomeAnalista }).eq('id', id);
        await supabase.from('imoveis').update({ status: 'disponivel' }).eq('codigo', proposta.imovel);
        window.open(`https://api.whatsapp.com/send?phone=55${zapLimpo}&text=🔴 Reprovado: ${motivo}`, '_blank');
    } else {
        const seg = prompt("Seguradora:"); if(!seg) return;
        const val = prompt("Valor:"); if(!val) return;
        await supabase.from('propostas').update({ seguradora: seg, valor_seguro: val, analista_seguros: nomeAnalista, status: 'aprovado_locacao' }).eq('id', id);
        const link = `https://api.whatsapp.com/send?phone=55${zapLimpo}&text=✅ Aprovado! ${seg} - ${val}`;
        window.open(link, '_blank');
    }
    await carregarDadosNuvem(); renderizarPainelSeguros();
}
async function finalizarAnalise(id, imovelCod) { if(confirm("Confirmar Biometria?")) { await supabase.from('propostas').update({ status: 'biometria_realizada' }).eq('id', id); if(imovelCod) await supabase.from('imoveis').update({ status: 'biometria_realizada' }).eq('codigo', imovelCod); alert("✅ Confirmado!"); await carregarDadosNuvem(); renderizarPainelSeguros(); } }
async function acaoCorretor(id, acao, imovelCod) { if (acao === 'descartar') { if(!confirm("Cancelar?")) return; await supabase.from('propostas').update({ status: 'cancelado' }).eq('id', id); await supabase.from('imoveis').update({ status: 'disponivel' }).eq('codigo', imovelCod); } else if (acao === 'visita') { alert("Visita registrada!"); await supabase.from('propostas').update({ status: 'visita_agendada' }).eq('id', id); await supabase.from('imoveis').update({ status: 'visita_agendada' }).eq('codigo', imovelCod); } else if (acao === 'biometria') { if(!confirm("Enviar?")) return; await supabase.from('propostas').update({ status: 'biometria_enviada' }).eq('id', id); await supabase.from('imoveis').update({ status: 'reservado' }).eq('codigo', imovelCod); alert("✅ Enviado!"); } carregarDadosNuvem().then(renderizarMeusProcessos); }
async function emitirContrato(id) { if(confirm("Finalizar?")) { await supabase.from('propostas').delete().eq('id', id); carregarDadosNuvem().then(renderizarPainelAdmin); } }
async function importarCSV(input) { 
    const arquivo = input.files[0]; if (!arquivo) return;
    const msgDiv = document.getElementById('msgImportacao'); msgDiv.innerText = '⏳ Processando...';
    const leitor = new FileReader();
    leitor.onload = async function(e) {
        const linhas = e.target.result.split('\n'); let contador = 0;
        for (let linha of linhas) {
            const colunas = linha.trim().split(',');
            if (colunas.length < 8) continue;
            const [codigo, cep, endereco, tipo, modalidade, aluguel, iptu, condominio] = colunas.map(c => c.trim());
            const { error } = await supabase.from('imoveis').upsert({ codigo, cep, endereco, tipo, modalidade, valor_aluguel: aluguel, valor_iptu: iptu, valor_condominio: condominio, status: 'disponivel' }, { onConflict: 'codigo' });
            if(!error) contador++;
        }
        msgDiv.innerText = `✅ ${contador} carregados!`; input.value = ''; await carregarDadosNuvem(); renderizarPainelAdmin();
    };
    leitor.readAsText(arquivo); 
}
function atualizarRegrasFormulario() { const tipo = document.getElementById('tipoImovel').value; const btn = document.getElementById('btnAddPessoa'); if(btn) btn.style.display = (tipo === 'Comercial') ? 'none' : 'flex'; }
function adicionarProponente() { const lista = document.getElementById('listaProponentes'); const div = document.createElement('div'); div.className='proponente-card'; div.innerHTML=`<div class="proponente-header">Participante <span class="btn-remove" onclick="this.parentElement.parentElement.remove()">X</span></div><div class="form-group"><input type="text" class="inputNome" placeholder="Nome"></div><div class="form-group"><input type="tel" class="inputDoc" placeholder="CPF"></div><div class="form-group"><input type="tel" class="inputCel" placeholder="Cel"></div><div class="form-group"><input type="email" class="inputEmail" placeholder="Email"></div>`; lista.appendChild(div); }
function formataStatus(s) { return (s||'').toUpperCase().replace('_', ' '); }