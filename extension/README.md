# DevStreak - Extensão Chrome 🚀

Extensão Chrome para capturar vagas de emprego diretamente do LinkedIn, Gupy, Indeed e outros portais, salvando-as automaticamente no seu [DevStreak](http://localhost:3000).

## 📋 Funcionalidades

- ✅ **Detecção automática** de vagas no LinkedIn, Gupy, Indeed, Catho, InfoJobs e Vagas.com.br
- ✅ **Captura com 1 clique** - salva título, empresa e link automaticamente
- ✅ **Adição manual** de vagas de qualquer site
- ✅ **Vagas recentes** visíveis direto no popup
- ✅ **Notificações** quando uma vaga é detectada
- ✅ **Integração total** com o sistema DevStreak (Kanban, Currículo, etc.)

## 🛠️ Como Instalar (Modo Desenvolvedor)

1. Abra o Chrome e acesse `chrome://extensions/`
2. Ative o **Modo do desenvolvedor** (canto superior direito)
3. Clique em **"Carregar sem compactação"**
4. Selecione a pasta `extension/` deste projeto
5. A extensão aparecerá na barra de ferramentas

## ⚙️ Configuração

### Pré-requisitos

- O servidor DevStreak deve estar rodando em `http://localhost:3000`
- Você deve estar logado no DevStreak no Chrome

### Variáveis de Ambiente

A URL da API está configurada em `background.js`:

```js
const API_BASE_URL = "http://localhost:3000";
```

Para produção, altere para a URL do seu servidor.

## 🔌 Endpoints da API

A extensão se comunica com os seguintes endpoints do DevStreak:

| Método | Endpoint              | Descrição              |
| ------ | --------------------- | ---------------------- |
| `GET`  | `/api/extension/auth` | Verifica autenticação  |
| `GET`  | `/api/extension/jobs` | Lista vagas do usuário |
| `POST` | `/api/extension/jobs` | Cria nova vaga         |

### Payload para criar vaga (POST):

```json
{
  "titulo": "Desenvolvedor Frontend",
  "empresa": "Google",
  "link": "https://linkedin.com/jobs/...",
  "descricao": "Descrição da vaga...",
  "fonte": "linkedin"
}
```

## 🌐 Plataformas Suportadas

| Plataforma    | Detecção Automática | Status    |
| ------------- | ------------------- | --------- |
| LinkedIn      | ✅                  | Funcional |
| Gupy          | ✅                  | Funcional |
| Indeed        | ✅                  | Funcional |
| Catho         | ✅                  | Beta      |
| InfoJobs      | ✅                  | Beta      |
| Vagas.com.br  | ✅                  | Beta      |
| Qualquer site | ➕ Manual           | Funcional |

## 📁 Estrutura de Arquivos

```
extension/
├── manifest.json      # Configuração da extensão (Manifest V3)
├── background.js      # Service Worker - comunicação com API
├── content.js         # Injetado nas páginas - extrai dados das vagas
├── popup.html         # Interface do popup
├── popup.css          # Estilos premium do popup
├── popup.js           # Lógica do popup
└── icons/
    ├── icon16.svg
    ├── icon32.svg
    ├── icon48.svg
    └── icon128.svg
```

## 🔒 Permissões Utilizadas

- `storage` - Armazena dados da vaga detectada temporariamente
- `activeTab` - Acessa a aba atual para detectar vagas
- `notifications` - Notificações quando uma vaga é detectada/salva
- `scripting` - Injeta o content script nas páginas de vagas

## 🚀 Próximas Funcionalidades (Roadmap)

- [ ] Análise de perfil com IA (usando API key do próprio usuário)
- [ ] Carta de apresentação automática
- [ ] Otimização de currículo para ATS
- [ ] Simulação de comportamento humano (delays, timers)
- [ ] Posts automáticos no LinkedIn
- [ ] Personalização de perfil LinkedIn para ATS
- [ ] Notificações push de novas vagas

## 📝 Notas de Desenvolvimento

- A extensão usa **Manifest V3** (padrão atual do Chrome)
- A autenticação é feita via **cookies de sessão** do Better Auth
- O content script usa **MutationObserver** para detectar navegação em SPAs (LinkedIn)
- Todos os dados são armazenados no banco de dados do DevStreak (PostgreSQL via Drizzle ORM)
