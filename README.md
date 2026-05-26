# CN02 — Migração Google Drive → Azure Blob Storage

Aplicação TypeScript para copiar arquivos de uma pasta do Google Drive para um container no Azure Blob Storage, com interface web responsiva e log de transferências no console e na UI.

## Aplicação em execução

<p align="center">
  <img src="./assets/app-screenshot.png" alt="Interface CN02 - Migracao de Arquivos" width="900" />
</p>

*Aplicação publicada no Azure App Service: [app-cn02-migracao-nathalia.azurewebsites.net](https://app-cn02-migracao-nathalia.azurewebsites.net)*

## Funcionalidades

- Autenticação segura via **Service Account** (Google) e **Connection String/SAS** (Azure)
- Listagem de arquivos da origem (Google Drive)
- Listagem de arquivos do destino (Azure Blob Storage)
- Migração com status individual por arquivo (sucesso/erro)
- Interface moderna (preto, roxo e azul)

## Pré-requisitos

- Node.js 18+
- Conta Google Cloud com Drive API habilitada
- Service Account com acesso à pasta do Drive
- Container Azure Blob Storage configurado

## Configuração

### 1. Instalar dependências

```bash
npm install
```

### 2. Azure Blob Storage

As credenciais já estão em `.env.local`:

- **Container:** `Aluno_Nathalia_Soares` (normalizado para `aluno-nathalia-soares`)
- **Storage Account:** `stodsm6p2`
- **SAS:** deve incluir permissões de leitura (`r`), escrita (`w`) e listagem (`l`)

Para aplicar permissões públicas de leitura no container (acesso anônimo para todos):

```bash
npm run setup:blob
```

Ou via API: `POST /api/blob/setup`

- **Leitura pública:** nível `container` (qualquer pessoa pode listar e ler blobs)
- **Escrita:** via SAS/Connection String (a aplicação faz upload autenticado)

### 3. Google Drive (Service Account)

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um projeto e ative a **Google Drive API**
3. Crie uma **Service Account** e baixe o JSON de credenciais
4. Salve o arquivo em `credentials/service-account.json`
5. Compartilhe a [pasta do Drive](https://drive.google.com/drive/folders/1W7oSporu8PpOYG0T6hdPhb8ijFSu-vmg) com o e-mail da Service Account (permissão **Leitor**)

Use `credentials/service-account.example.json` como referência.

## Executar

### Interface Web

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

### Deploy no Azure

Consulte [DEPLOY-AZURE.md](DEPLOY-AZURE.md) para publicar com Docker e App Service.

### Linha de Comando (console)

```bash
npm run migrate
```

Exibe no terminal:
- Listagem da origem e destino
- Status de cada transferência (`✓` sucesso / `✗` erro)
- Resumo final

## Estrutura do Projeto

```
src/
├── app/
│   ├── api/
│   │   ├── drive/list/    # GET — listar arquivos do Drive
│   │   ├── blob/list/     # GET — listar blobs
│   │   ├── migrate/       # POST — executar migração
│   │   └── status/        # GET — status das credenciais
│   └── page.tsx           # Interface principal
├── components/            # UI (Header, painéis, log)
└── lib/
    ├── google-drive.ts    # Integração Google Drive
    ├── azure-blob.ts      # Integração Azure Blob
    └── migration.ts       # Lógica de migração
```

## API Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/drive/list` | Lista arquivos da pasta do Google Drive |
| GET | `/api/blob/list` | Lista blobs no container Azure |
| POST | `/api/migrate` | Executa a migração completa |
| GET | `/api/status` | Verifica configuração das credenciais |

## Pasta de Origem

[CN02 - A1 - Imagens](https://drive.google.com/drive/folders/1W7oSporu8PpOYG0T6hdPhb8ijFSu-vmg)

## Segurança

- Credenciais armazenadas em `.env.local` (não versionado)
- Service Account com escopo `drive.readonly`
- Arquivos JSON de credenciais excluídos do Git
