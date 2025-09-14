# TCC: Sistema de Gestão de Notas

**Autor:** Gustavo da Silva Bezerra  
**Curso:** Engenharia de Software
**Data:** Setembro/2025  
**Cidade:** Cianorte, Paraná, Brasil  

---

## 1. Visão Geral

Este projeto é uma aplicação web para **gestão de notas pessoais**, desenvolvida como Trabalho de Conclusão de Curso (TCC). A aplicação permite aos usuários criar, editar, organizar e buscar notas de forma eficiente com full-text de alta performance.

### Objetivo
O sistema foi projetado para oferecer uma interface intuitiva e moderna, com foco em usabilidade e segurança. Ele é voltado para usuários que desejam organizar suas anotações pessoais de maneira prática, com funcionalidades como edição rica de texto e busca rápida por conteúdo.

### Funcionalidades Principais
- **Autenticação Segura**: Cadastro e login de usuários com autenticação baseada em JWT (JSON Web Token).
- **Gestão de Notas**: Criação, edição, exclusão e organização de notas em pastas e subpastas.
- **Editor de Texto Rico**: Integração com **Tiptap** para formatação avançada de texto.
- **Busca Full-Text**: Pesquisa rápida por título ou conteúdo das notas.
- **Organização Hierárquica**: Suporte a pastas aninhadas para categorização de notas.
- **Persistência de Dados**: Banco de dados MongoDB com armazenamento persistente via Docker.

### Tecnologias Utilizadas
- **Frontend**: Nuxt.js, Vue.js, TypeScript, Tailwind CSS
- **Backend**: Nuxt Server, MongoDB, Mongoose
- **Editor de Texto**: Tiptap
- **Autenticação**: JWT (JSON Web Token)
- **Containerização**: Docker, Docker Compose
- **Outras Ferramentas**: Node.js, Vite, Pinia (gerenciamento de estado)

Este README fornece instruções detalhadas para configurar, executar e testar a aplicação, garantindo que a banca possa avaliá-la com facilidade.

---

## 2. Requisitos

Para executar a aplicação, você precisará dos seguintes requisitos:

- **Docker** e **Docker Compose**: Necessários para rodar a aplicação em containers. Instale o Docker e verifique a instalação com `docker --version` e `docker-compose --version`.
- **Node.js** (opcional): Versão 18.x ou superior, apenas se optar por executar localmente. Instale o Node.js.
- **Navegador Moderno**: Google Chrome, Mozilla Firefox, Microsoft Edge ou Safari (versões recentes).
- **Git**: Para clonar o repositório. Instale o Git.
- **Conexão com a Internet**: Necessária para baixar dependências do Docker ou Node.js.

---

## 3. Configuração e Execução

### 3.1. Clonando o Repositório

1. Clone o repositório para sua máquina local:

   ```bash
   git clone https://github.com/TCC-GustavoBezerra/TCC.git
   cd TCC
   ```

2. Certifique-se de estar na branch principal:

   ```bash
   git checkout main
   ```

### 3.2. Desenvolvimento Local (Sem Docker)

Para executar a aplicação localmente em modo de desenvolvimento:

1. **Instalar dependências**:

   ```bash
   npm install
   ```

2. **Configurar variáveis de ambiente** (opcional):

   - Para desenvolvimento crie um arquivo `.env` na raiz do projeto com:
     ```env
      NODE_ENV=development
      MONGODB_URI_DEV=mongodb://localhost:27017/my-notes-app-vue
      MONGODB_URI_PROD=mongodb://localhost:27017/my-notes-app-vue

      JWT_SECRET=SUA_CHAVE_SECRETA_ALEATORIA_PARA_JWT
     ```

   - Certifique-se de que o MongoDB está rodando localmente na porta 27017.
   - Caso precisar iniciar um banco mongo, pode tentar:
   ```
   docker run -d -p 27017:27017 --name mongo_dev mongo:latest
   ```

3. **Iniciar o servidor de desenvolvimento**:

   ```bash
   npm run dev
   ```

4. **Acessar a aplicação**:

   - Abra o navegador em: [http://localhost:3000](http://localhost:3000).
   - A aplicação estará disponível para testes em modo de desenvolvimento.

### 3.3. Produção com Docker

Para executar a aplicação em um ambiente de produção usando Docker:

1. **Configurar variáveis de ambiente**:

   - Para produção crie um arquivo `.env` na raiz do projeto com:
   ```env
      NODE_ENV=production
      MONGODB_URI_PROD=mongodb://mongo:27017/my-notes-app-vue

      JWT_SECRET=SUA_CHAVE_SECRETA_ALEATORIA_PARA_JWT
   ```
   - O container Nuxt usará automaticamente a variável `MONGODB_URI_PROD` do `.env`.

2. **Construir e subir os containers**:

   ```bash
   docker-compose -f docker-compose.prod.yml up --build
   ```

   - A opção `--build` recompila as imagens Docker se houver alterações.
   - Isso inicia dois serviços: o container do Nuxt (`sistema-gestao-notas-app`) e o container do MongoDB (`mongo_prod`).

3. **Verificar os containers**:

   ```bash
   docker ps
   ```

   - Confirme que os containers `sistema-gestao-notas-app` e `mongo_prod` estão rodando.

4. **Acessar a aplicação**:

   - Abra o navegador em: [http://localhost:3000](http://localhost:3000).
   - A aplicação estará disponível em modo de produção.

5. **Acessar o MongoDB**:

   - O container `mongo_prod` estará disponível na porta 27017 dentro da rede Docker.
   - Para conectar-se ao MongoDB (ex.: com `mongo` ou uma GUI como MongoDB Compass), use a URL `mongodb://localhost:27017` (ou tente por `mongodb://mongo:27017`) ou configure a rede Docker adequadamente.

6. **Parar os containers**:

   ```bash
   docker-compose -f docker-compose.prod.yml down
   ```

   - Para remover os volumes e resetar o banco de dados, use:

     ```bash
     docker-compose -f docker-compose.prod.yml down -v
     ```

#### Observação:
- Os dados do MongoDB são persistentes, armazenados em um volume Docker. Para resetar o banco de dados, remova o volume manualmente:
  ```bash
  docker volume rm sistema-gestao-notas_mongo-data
  ```
  - Após isso, reinicie os containers com `docker-compose -f docker-compose.prod.yml up --build`.

---

## 4. Como Usar a Aplicação

1. **Cadastro**:

   - Acesse [http://localhost:3000/register](http://localhost:3000/register).
   - Preencha o formulário com nome, e-mail, senha e, opcionalmente, uma imagem de perfil.
   - Clique em "Registrar" para criar a conta.

2. **Login**:

   - Acesse [http://localhost:3000/login](http://localhost:3000/login).
   - Insira o e-mail e a senha cadastrados.
   - Após o login, você será redirecionado para o dashboard.

## 5. Contato

Em caso de dúvidas ou problemas durante a execução ou teste da aplicação, entre em contato:

- **Autor**: Gustavo da Silva Bezerra
- **E-mail**: [gustavobezerrase@gmail.com]