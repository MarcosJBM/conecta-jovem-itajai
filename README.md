# Conecta Jovem Itajaí

Plataforma que aproxima jovens de oportunidades formais de trabalho em Itajaí e região. O jovem mantém seu currículo, pesquisa vagas e acompanha candidaturas. Empresas aprovadas publicam vagas e analisam candidatos.

## Executar localmente

Você precisa de Node.js 24, pnpm 12 e Docker com Compose.

1. Na raiz do projeto, instale as dependências e crie a configuração local.

   ```sh
   pnpm install
   cp .env.example .env
   ```

2. No `.env`, escolha uma senha para `POSTGRES_PASSWORD` e use a mesma senha em `DATABASE_URL`. Se a senha contiver caracteres especiais, codifique-os na URL.

3. Suba o PostgreSQL e aplique as migrações versionadas.

   ```sh
   pnpm db:up
   pnpm --filter @conecta/database db:migrate:deploy
   ```

4. Inicie o frontend e a API.

   ```sh
   pnpm dev
   ```

Abra [http://localhost:5173](http://localhost:5173). Para parar o banco ao terminar, use `pnpm db:down`.

## Dados de demonstração

Com o banco iniciado e as migrações aplicadas, crie um administrador local caso ainda não exista um. Informe seu próprio e-mail e uma senha no ambiente do comando.

```sh
pnpm --filter @conecta/database build
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='troque-esta-senha' pnpm --filter @conecta/api admin:create
pnpm db:seed
```

O seed requer exatamente um administrador. Ele cria jovens, empresas e vagas de exemplo. Entre como `seed.jovem.1@example.com` ou `seed.empresa.1@example.com` com a senha inicial `Conecta123!`.

## Fluxo de demonstração

1. Como administrador, aprove um cadastro empresarial pendente.
2. Como empresa aprovada, abra **Minhas vagas** e publique uma vaga.
3. Como jovem, vá para **Perfil**, salve pelo menos uma habilidade e candidate-se pelo mural.
4. Como empresa, confira o currículo enviado e altere o status da candidatura.
5. Como jovem, acompanhe o histórico em **Minhas candidaturas** e consulte a decisão final no sino.

Veja a [referência técnica](docs/referencia-tecnica.md) para arquitetura, contratos de API, comandos de teste e detalhes do seed.
