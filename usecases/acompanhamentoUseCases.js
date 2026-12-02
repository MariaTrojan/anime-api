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

// 2. Buscar acompanhamento por ID
const getAcompanhamentoPorIdDB = async (id) => {
    try {
        const item = await prisma.acompanhamentos.findUnique({
            where: { id: parseInt(id) },
            include: { animes: true }
        });

        if (!item) {
            throw "Nenhum registro encontrado com o id: " + id;
        }

        return {
            id: item.id,
            status: item.status,
            episodios_assistidos: item.episodios_assistidos,
            nota: item.nota !== null ? Number(item.nota) : null,
            anime_id: item.anime_id,
            anime_titulo: item.animes?.titulo || `Anime #${item.anime_id}`
        };
    } catch (err) {
        throw "Erro ao recuperar o acompanhamento: " + err;
    }
};

// 3. Inserir vinculando ao usuário logado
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

        const notaNumerica = nota !== undefined && nota !== null && nota !== '' ? parseFloat(nota) : null;
        if (notaNumerica !== null && (notaNumerica < 0 || notaNumerica > 10)) {
            throw "A nota deve estar entre 0 e 10.";
        }

        return await prisma.acompanhamentos.create({
            data: {
                status,
                episodios_assistidos: eps,
                nota: notaNumerica,
                anime_id: parseInt(anime_id),
                usuario_email: emailLogado
            }
        });
    } catch (err) {
        throw "Erro ao inserir o acompanhamento: " + err;
    }
};

// 4. Atualizar acompanhamento
const updateAcompanhamentoDB = async (body, emailLogado = null) => {
    try {
        const { id, status, episodios_assistidos, nota, anime_id } = body;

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

        const notaNumerica = nota !== undefined && nota !== null && nota !== '' ? parseFloat(nota) : null;
        if (notaNumerica !== null && (notaNumerica < 0 || notaNumerica > 10)) {
            throw "A nota deve estar entre 0 e 10.";
        }

        const existente = await prisma.acompanhamentos.findUnique({
            where: { id: parseInt(id) }
        });

        if (!existente) {
            throw `Nenhum registro encontrado com o id ${id} para ser alterado`;
        }

        if (emailLogado && existente.usuario_email && existente.usuario_email !== emailLogado) {
            throw "Você não tem permissão para alterar este acompanhamento.";
        }

        return await prisma.acompanhamentos.update({
            where: { id: parseInt(id) },
            data: {
                status,
                episodios_assistidos: eps,
                nota: notaNumerica,
                anime_id: parseInt(anime_id)
            }
        });
    } catch (err) {
        throw "Erro ao alterar o acompanhamento: " + err;
    }
};

// 5. Excluir acompanhamento
const deleteAcompanhamentoDB = async (id, emailLogado = null) => {
    try {
        const existente = await prisma.acompanhamentos.findUnique({
            where: { id: parseInt(id) }
        });

        if (!existente) {
            throw `Nenhum registro encontrado com o id ${id} para ser removido`;
        }

        if (emailLogado && existente.usuario_email && existente.usuario_email !== emailLogado) {
            throw "Você não tem permissão para remover este acompanhamento.";
        }

        await prisma.acompanhamentos.delete({
            where: { id: parseInt(id) }
        });

        return "Acompanhamento removido com sucesso";
    } catch (err) {
        if (err.code === 'P2025') {
            throw `Nenhum registro encontrado com o id ${id} para ser removido`;
        }
        throw "Erro ao remover o acompanhamento: " + err;
    }
};

module.exports = {
    getAcompanhamentosDB,
    getAcompanhamentoPorIdDB,
    addAcompanhamentoDB,
    updateAcompanhamentoDB,
    deleteAcompanhamentoDB
};