/* dados.js - Estrutura Completa com Valores e Detalhes */

// --- 1. CONFIGURAÇÃO DOS IMÓVEIS (NOVA ESTRUTURA) ---
const imoveisIniciais = [
    {
        codigo: "502", // REF
        cep: "18000-000",
        endereco: "Apto 502 - Ed. Flores",
        tipo: "Apartamento",       // Casa ou Apartamento
        modalidade: "Residencial", // Residencial ou Comercial
        valorAluguel: "R$ 2.500,00",
        valorIptu: "R$ 150,00",
        valorCondominio: "R$ 400,00",
        status: "em_negociacao", 
        fila: [
            { nome: "Roberto", corretor: "Ana", status: "Em Análise" }
        ]
    },
    {
        codigo: "101",
        cep: "18000-111",
        endereco: "Casa 101 - Cond. Parque",
        tipo: "Casa",
        modalidade: "Residencial",
        valorAluguel: "R$ 4.000,00",
        valorIptu: "R$ 300,00",
        valorCondominio: "R$ 600,00",
        status: "disponivel",
        fila: []
    },
    {
        codigo: "305",
        cep: "18000-222",
        endereco: "Sala Comercial 305 - Centro",
        tipo: "Sala",
        modalidade: "Comercial",
        valorAluguel: "R$ 1.800,00",
        valorIptu: "R$ 100,00",
        valorCondominio: "R$ 250,00",
        status: "disponivel",
        fila: []
    }
];

// Carrega da memória ou usa inicial
let bancoImoveis = JSON.parse(localStorage.getItem('ribera_imoveis'));
if (!bancoImoveis) {
    bancoImoveis = imoveisIniciais;
    localStorage.setItem('ribera_imoveis', JSON.stringify(bancoImoveis));
}

// --- 2. CONFIGURAÇÃO DAS PROPOSTAS ---
const propostasIniciais = [
    {
        id: 1,
        cliente: "Mariana Silva",
        tipoPessoa: "Física",
        cpf_cnpj: "123.456.789-00",
        imovel: "502", 
        tipoImovel: "Residencial",
        corretor: "Você",
        status: "aprovado_locacao", 
        seguradora: "Porto",
        valorSeguro: "R$ 250,00"
    }
];

let bancoPropostas = JSON.parse(localStorage.getItem('ribera_propostas'));
if (!bancoPropostas) {
    bancoPropostas = propostasIniciais;
    localStorage.setItem('ribera_propostas', JSON.stringify(bancoPropostas));
}

// --- 3. FUNÇÃO DE SALVAMENTO ---
function salvarTudo() {
    localStorage.setItem('ribera_imoveis', JSON.stringify(bancoImoveis));
    localStorage.setItem('ribera_propostas', JSON.stringify(bancoPropostas));
}