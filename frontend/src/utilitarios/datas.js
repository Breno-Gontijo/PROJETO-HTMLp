// Funções de data usadas pelas telas. As datas trafegam como texto AAAA-MM-DD,
// o mesmo formato da API, para evitar problemas de fuso horário.
export const MESES = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];
export const DIAS_SEMANA_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DIAS_SEMANA_LONGO = [
    'domingo', 'segunda-feira', 'terça-feira', 'quarta-feira',
    'quinta-feira', 'sexta-feira', 'sábado'
];

const dois = n => String(n).padStart(2, '0');

export function paraISO(data) {
    return `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`;
}

export function deISO(iso) {
    const [ano, mes, dia] = iso.split('-').map(Number);
    return new Date(ano, mes - 1, dia);
}

export function montarISO(ano, mes, dia) {
    return `${ano}-${dois(mes + 1)}-${dois(dia)}`;
}

export function hojeISO() {
    return paraISO(new Date());
}

export function somarDias(iso, quantidade) {
    const data = deISO(iso);
    data.setDate(data.getDate() + quantidade);
    return paraISO(data);
}

export function dataValida(iso) {
    if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
    return paraISO(deISO(iso)) === iso;
}

export function dataBR(iso) {
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano}`;
}

export function diaMesBR(iso) {
    const [, mes, dia] = iso.split('-');
    return `${dia}/${mes}`;
}

export function diaDaSemana(iso) {
    return DIAS_SEMANA_LONGO[deISO(iso).getDay()];
}

export function dataExtenso(iso) {
    const data = deISO(iso);
    const semana = DIAS_SEMANA_LONGO[data.getDay()];
    return `${semana[0].toUpperCase()}${semana.slice(1)}, ${data.getDate()} de ${MESES[data.getMonth()].toLowerCase()} de ${data.getFullYear()}`;
}

export function rotuloRelativo(iso) {
    const hoje = hojeISO();
    if (iso === hoje) return 'Hoje';
    if (iso === somarDias(hoje, 1)) return 'Amanhã';
    if (iso === somarDias(hoje, -1)) return 'Ontem';
    return null;
}

// O SQLite grava CURRENT_TIMESTAMP em UTC ("AAAA-MM-DD HH:MM:SS").
export function dataHoraLocal(timestamp) {
    if (!timestamp) return '';
    const data = new Date(`${timestamp.replace(' ', 'T')}Z`);
    if (Number.isNaN(data.getTime())) return '';
    return data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}
