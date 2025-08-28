# **App Name**: Estoque-MD Web App

## Core Features:

- Autenticação de Usuário: Autenticação por e-mail/senha com funcionalidade de 'Esqueci a senha'.
- Painel de Estoque: Exibição de itens em formato de tabela responsiva, incluindo imagem, nome, categoria, quantidade, unidade, local e ações. Permitir filtragem por nome, categoria e local.
- Cadastro de Estoque: Criação/edição de novo estoque com upload obrigatório de imagem para o Firebase Storage. Exibir barra de progresso e pré-visualização da imagem carregada.
- Gerenciamento de Cadastro Base: Permite o gerenciamento de Categorias, Locais e Unidades. Restringir a exclusão de valores usados em itens de estoque existentes, empregando uma tool que usa IA.
- Registro de Movimentações: Registrar entrada e saída de itens de estoque, incluindo quantidade, observação e informações do usuário. Exibir com filtro por tipo, usuário, item e período.
- Geração de Relatórios: Geração de relatórios resumidos e detalhados. Permite a exportação para formatos CSV e PDF.
- Administração de Usuários: Interface de administração onde apenas administradores podem criar usuários, definir funções e atualizar as reivindicações de administrador armazenadas em '/users/{uid}'. Os administradores podem bloquear/reativar usuários.

## Style Guidelines:

- Cor de fundo: #46141f
- Cor da fonte: #ffedbc
- Fonte do texto do corpo: 'Inter', sans-serif, conhecida por ser muito legível.
- Fonte do título: 'Space Grotesk', sans-serif, para combinar com Inter, mas permitir maior destaque dos títulos.
- Use ícones de linha consistentes de um conjunto como Material Icons ou FontAwesome.
- Empregue uma escala consistente de preenchimento e margem (por exemplo, um múltiplo de 8px).