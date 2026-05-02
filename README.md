
# Estoque -MD-

Sistema de gerenciamento de estoque desenvolvido para o Ministério Deuteronômion.

## Como exportar para o GitHub

Para subir este projeto para o seu próprio repositório no GitHub, siga estes passos:

1.  **Crie um repositório no GitHub:**
    *   Vá em [github.com/new](https://github.com/new).
    *   Dê um nome ao repositório (ex: `estoque-md`).
    *   Não inicialize com README ou licença.
    *   Clique em "Create repository".

2.  **No seu terminal local (dentro da pasta do projeto):**
    ```bash
    # Inicialize o git
    git init

    # Adicione os arquivos
    git add .

    # Faça o primeiro commit
    git commit -m "Initial commit"

    # Conecte ao seu repositório remoto (substitua pelo seu link)
    git remote add origin https://github.com/SEU_USUARIO/NOME_DO_REPO.git

    # Renomeie a branch principal para main
    git branch -M main

    # Envie o código
    git push -u origin main
    ```

## Funcionalidades
- Controle de Entrada/Saída de Materiais.
- Identificação de itens por IA (Foto).
- Leitura de Código de Barras por IA.
- Relatórios em PDF e CSV.
- Trilha de Auditoria para Administradores.
- Gestão de Usuários com aprovação pendente.
