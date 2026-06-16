# ⚽ Gestão Esportiva Juvenil – Ninguém Sabe

Sistema web de apoio à organização de atletas e partidas do **Projeto de Inclusão Esportiva Juvenil Ninguém Sabe – Parque Marabá**.

Desenvolvido como projeto acadêmico utilizando apenas HTML, CSS e JavaScript puro — sem backend, sem banco de dados.

---

## 🔗 Acesse o sistema

👉 **[ninguem-sabe-esporte.github.io](https://Douglas20033.github.io/ninguem-sabe-esporte)**

---

## 📋 Funcionalidades

### 👤 Cadastro de Atletas
- Cadastro com nome, data de nascimento e posição
- Cálculo automático de idade
- Badges coloridos por posição (Goleiro, Zagueiro, Lateral, Volante, Meio-campo, Atacante)
- Busca por nome em tempo real
- Estatísticas: total de atletas, goleiros, jogadores de campo e média de idade

### 📅 Calendário de Partidas
- Agendamento de múltiplas partidas
- Campos: data, horário, adversário, local e status
- Status com badge visual: Agendado · Realizado · Cancelado
- Partidas ordenadas automaticamente por data
- Estatísticas por status

### ✅ Participação
- Registro de presença por atleta e por partida
- Campos: confirmado, compareceu e observação
- Filtro por partida
- Estatísticas: confirmados, compareceram e faltaram

### 📤 Exportação Excel
- Gera arquivo `.xlsx` real com **4 abas**:
  - 📊 Resumo geral
  - 👤 Atletas cadastrados
  - 📅 Calendário de partidas
  - ⚽ Uma aba por jogo com a lista de participantes
- Cabeçalhos formatados, linhas alternadas e colunas ajustadas

---

## 🛠 Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5 | Estrutura da página |
| CSS3 | Estilização e responsividade |
| JavaScript puro | Lógica, localStorage e exportação |
| [SheetJS](https://sheetjs.com/) | Geração do arquivo `.xlsx` (via CDN) |

---

## 📁 Estrutura do projeto

```
📦 ninguem-sabe-esporte
 ┣ 📄 index.html    → estrutura da interface
 ┣ 📄 style.css     → visual e responsividade
 ┣ 📄 script.js     → lógica e exportação
 ┗ 📄 README.md     → documentação
```

---

## 🚀 Como usar localmente

1. Baixe ou clone o repositório
2. Abra o arquivo `index.html` diretamente no navegador
3. Nenhuma instalação necessária

```bash
git clone https://github.com/Douglas20033/ninguem-sabe-esporte.git
```

---

## 💾 Armazenamento de dados

Os dados são salvos no **localStorage** do navegador de cada dispositivo. Isso significa:
- Os dados persistem mesmo fechando o navegador
- Cada dispositivo tem seus próprios dados (não sincroniza entre celulares)
- Há botão para limpar todos os dados quando necessário

---

## 📱 Responsividade

O sistema foi desenvolvido com foco em dispositivos móveis:
- Barra de navegação inferior no celular (estilo app nativo)
- Tabelas transformadas em cards no mobile
- Formulários em coluna única no celular
- Botões com área de toque mínima de 44px

---

## 🎓 Projeto acadêmico

Desenvolvido para o **Projeto de Inclusão Esportiva Juvenil Ninguém Sabe**  
📍 Parque Marabá  
👤 Douglas — [github.com/Douglas20033](https://github.com/Douglas20033)
