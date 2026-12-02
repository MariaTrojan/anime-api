const { prisma } = require('../db');

// 1. Listar apenas os acompanhamentos do usuário logado
const getAcompanhamentosDB = async (emailLogado) => {
    try {
        const dados = await prisma.acompanhamentos.findMany({
            where: { usuario_email: emailLogado },
            include: { animes: true },
            orderBy: { id: 'asc' }
        });

        return dados.map((item) => ({
            id: item.id,
            status: item.status,
            episodios_assistidos: item.episodios_assistidos,
            nota: item.nota !== null ? Number(item.nota) : null,
            anime_id: item.anime_id,
            anime_titulo: item.animes?.titulo || `Anime #${item.anime_id}`
        }));
    } catch (err) {
        throw "Erro ao consultar acompanhamentos: " + err;
    }
};

// 2. Inserir vinculando ao usuário logado
const addAcompanhamentoDB = async (body, emailLogado) => {
    try {
        const { status, episodios_assistidos, nota, anime_id } = body;

        const eps = parseInt(episodios_assistidos) || 0;
        if (eps < 0) {
            throw "A quantidade de episódios assistidos não pode ser negativa.";
        }

        const anime = await prisma.animes.findUnique({
            where: { id: parseInt(anime_id) }
        });
        if (anime && anime.total_episodios && eps > anime.total_episodios) {
            throw `Episódios assistidos (${eps}) excede o total do anime (${anime.total_episodios}).`;
        }

        return await prisma.acompanhamentos.create({
            data: {
                status,
                episodios_assistidos: eps,
                nota: nota !== undefined && nota !== null && nota !== '' ? parseFloat(nota) : null,
                anime_id: parseInt(anime_id),
                usuario_email: emailLogado
            }
        });
    } catch (err) {
        throw "Erro ao inserir o acompanhamento: " + err;
    }
};

module.exports = {
    getAcompanhamentosDB,
    getAcompanhamentoPorIdDB,
    addAcompanhamentoDB,
    updateAcompanhamentoDB,
    deleteAcompanhamentoDB
};