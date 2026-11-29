const { prisma } = require('../db');
const Usuario = require('../entities/usuario');

const cadastraUsuarioDB = async (body) => {
    try {
        const { email, senha, nome, telefone = "" } = body;

        if (!email || !senha || !nome) {
            throw new Error("Email, senha e nome são obrigatórios.");
        }

        const existente = await prisma.usuarios.findUnique({
            where: { email: email }
        });

        if (existente) {
            throw new Error("Já existe um usuário cadastrado com este email.");
        }

        const criado = await prisma.usuarios.create({
            data: {
                email: email,
                senha: senha,
                tipo: 'U',
                telefone: telefone,
                nome: nome
            }
        });

        return new Usuario(criado.email, criado.tipo, criado.telefone, criado.nome);
    } catch (err) {
        throw err.message || err;
    }
};

const getProprioUsuarioDB = async (emailLogado) => {
    try {
        const usuario = await prisma.usuarios.findUnique({
            where: { email: emailLogado }
        });

        if (!usuario) {
            throw new Error("Usuário não encontrado.");
        }

        return new Usuario(usuario.email, usuario.tipo, usuario.telefone, usuario.nome);
    } catch (err) {
        throw err.message || err;
    }
};

const atualizaProprioUsuarioDB = async (emailLogado, body) => {
    try {
        const { nome, telefone, senha } = body;

        if (!nome) {
            throw new Error("Nome é obrigatório.");
        }

        const dadosAtualizacao = {
            nome: nome
        };

        if (telefone !== undefined) {
            dadosAtualizacao.telefone = telefone;
        }

        if (senha && senha.trim() !== "") {
            dadosAtualizacao.senha = senha;
        }

        const atualizado = await prisma.usuarios.update({
            where: { email: emailLogado },
            data: dadosAtualizacao
        });

        return new Usuario(atualizado.email, atualizado.tipo, atualizado.telefone, atualizado.nome);
    } catch (err) {
        if (err.code === 'P2025') {
            throw new Error("Usuário não encontrado para atualização.");
        }
        throw err.message || err;
    }
};

module.exports = {
    cadastraUsuarioDB,
    getProprioUsuarioDB,
    atualizaProprioUsuarioDB
};